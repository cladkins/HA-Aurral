"""Aurral music server integration."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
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
    CONF_PASSWORD,
    CONF_URL,
    DOMAIN,
)
from .coordinator import AurralConfigEntry, AurralCoordinator, AurralData
from .image_view import AurralImageView
from .player import PlayerConnection
from .services import async_register_services

PLATFORMS = [Platform.MEDIA_PLAYER, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register services, the artwork view, and the dashboard card."""
    async_register_services(hass)
    hass.http.register_view(AurralImageView())
    card = Path(__file__).parent / "frontend" / CARD_FILENAME
    if card.is_file():
        integration = await async_get_integration(hass, DOMAIN)
        url = f"{CARD_URL_BASE}/{CARD_FILENAME}"
        await hass.http.async_register_static_paths(
            [StaticPathConfig(url, str(card), cache_headers=False)]
        )
        add_extra_js_url(hass, f"{url}?v={integration.version}")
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
    data = AurralData(client=client, coordinator=coordinator, username=user["username"])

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
        entry.async_create_background_task(hass, data.player.run(), "aurral_player_channel")

    entry.runtime_data = data
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: AurralConfigEntry) -> bool:
    """Unload a config entry. The background task is cancelled by Home Assistant."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
