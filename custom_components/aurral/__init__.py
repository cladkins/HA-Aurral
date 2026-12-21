"""Aurral music server integration."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .api import (
    AurralAuthError,
    AurralClient,
    AurralError,
    AurralVersionError,
    InvalidInput,
)
from .const import (
    CARD_FILENAME,
    CARD_URL_BASE,
    CONF_API_KEY,
    CONF_ADMIN_API_KEY,
    CONF_PASSWORD,
    CONF_PLAYLIST_USERS,
    CONF_SPEAKERS,
    CONF_STREAM_FORMAT,
    CONF_URL,
    DEFAULT_STREAM_FORMAT,
    DOMAIN,
)
from .card_view import AurralCardView
from .config_flow import parse_usernames
from .coordinator import AurralConfigEntry, AurralCoordinator, AurralData
from .image_view import AurralImageView
from . import playlists as playlist_ops
from .player import PlayerConnection
from .services import async_register_services
from .speakers import SpeakerSession
from .stream_view import AurralJobStreamView, AurralStreamView

PLATFORMS = [Platform.MEDIA_PLAYER, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register services, the artwork view, and the dashboard card."""
    async_register_services(hass)
    hass.http.register_view(AurralImageView())
    hass.http.register_view(AurralStreamView())
    hass.http.register_view(AurralJobStreamView())
    card = Path(__file__).parent / "frontend" / CARD_FILENAME

    def read_card() -> bytes | None:
        return card.read_bytes() if card.is_file() else None

    if (content := await hass.async_add_executor_job(read_card)) is not None:
        integration = await async_get_integration(hass, DOMAIN)
        hass.http.register_view(AurralCardView(content))
        add_extra_js_url(hass, f"{CARD_URL_BASE}/{CARD_FILENAME}?v={integration.version}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: AurralConfigEntry) -> bool:
    """Set up Aurral from a config entry."""
    session = async_get_clientsession(hass)
    try:
        client = AurralClient(session, entry.data[CONF_URL], entry.data[CONF_API_KEY])
        await client.bootstrap()
        user = await client.me()
    except InvalidInput as err:
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key="invalid_url") from err
    except AurralVersionError as err:
        raise ConfigEntryError(
            translation_domain=DOMAIN,
            translation_key="unsupported_version",
            translation_placeholders={"found": str(err.found), "supported": "2"},
        ) from err
    except AurralAuthError as err:
        raise ConfigEntryAuthFailed(
            translation_domain=DOMAIN, translation_key="invalid_auth"
        ) from err
    except AurralError as err:
        raise ConfigEntryNotReady(
            translation_domain=DOMAIN, translation_key="cannot_connect"
        ) from err

    coordinator = AurralCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    speakers = SpeakerSession(
        hass,
        entry.entry_id,
        client,
        entry.options.get(CONF_STREAM_FORMAT, DEFAULT_STREAM_FORMAT),
        coordinator.async_update_listeners,
    )
    entry.async_on_unload(speakers.async_close)

    async def _save_on_stop(_: Event) -> None:
        # Entries stay loaded at shutdown, so save the position here for the next start.
        await speakers.async_save_position()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _save_on_stop))
    data = AurralData(
        client=client,
        coordinator=coordinator,
        username=user["username"],
        speakers=speakers,
        speaker_entities=tuple(
            entity_id
            for entity_id in entry.options.get(CONF_SPEAKERS, [])
            if isinstance(entity_id, str) and entity_id.startswith("media_player.")
        ),
    )

    if admin_key := entry.options.get(CONF_ADMIN_API_KEY):
        data.admin_client = AurralClient(session, entry.data[CONF_URL], admin_key, read_only=True)
        data.playlist_users = tuple(parse_usernames(entry.options.get(CONF_PLAYLIST_USERS)))

    # Bring back the playback device and modes chosen before the last restart.
    data.store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}")
    saved = await data.store.async_load() or {}
    speakers.shuffle = saved.get("shuffle") is True
    speakers.repeat = saved.get("repeat") if saved.get("repeat") in ("off", "all", "one") else "off"
    if saved.get("speaker") in data.speaker_entities:
        await speakers.async_set_target(saved["speaker"])

    if password := entry.data.get(CONF_PASSWORD):

        @callback
        def on_update() -> None:
            coordinator.async_update_listeners()

        @callback
        def on_auth_failed() -> None:
            entry.async_start_reauth(hass)

        @callback
        def on_server_event(_kind: str) -> None:
            hass.async_create_task(coordinator.async_request_refresh())

        data.player = PlayerConnection(
            client=client,
            session=session,
            username=user["username"],
            password=password,
            on_update=on_update,
            on_auth_failed=on_auth_failed,
            on_server_event=on_server_event,
        )
        if isinstance(saved.get("device"), str):
            data.player.preferred_device = saved["device"]
        entry.async_create_background_task(hass, data.player.run(), "aurral_player_channel")

    # The playlist sensor reads this. It refreshes with every few polls.
    coordinator.playlist_loader = lambda: playlist_ops.async_list(data)
    await coordinator.async_refresh_playlists()

    entry.runtime_data = data
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: AurralConfigEntry) -> bool:
    """Unload a config entry. The background task is cancelled by Home Assistant."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: AurralConfigEntry) -> None:
    """Delete the remembered playback choices with the entry."""
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}").async_remove()
