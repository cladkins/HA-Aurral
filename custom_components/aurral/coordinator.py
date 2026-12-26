"""Polled data from the Aurral REST API."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import AurralAuthError, AurralClient, AurralError
from .const import DOMAIN, POLL_INTERVAL_SECONDS

if TYPE_CHECKING:
    from .player import PlayerConnection
    from .speakers import SpeakerSession

_LOGGER = logging.getLogger(__name__)

# Playlists change rarely. Reload them every tenth poll, about five minutes.
PLAYLIST_REFRESH_POLLS = 10


@dataclass(frozen=True)
class AurralSnapshot:
    """What one poll returns."""

    queue: dict[str, Any] | None
    active_downloads: int


class AurralCoordinator(DataUpdateCoordinator[AurralSnapshot]):
    """Polls the saved play queue and the download count."""

    config_entry: ConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, client: AurralClient) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=timedelta(seconds=POLL_INTERVAL_SECONDS),
        )
        self.client = client
        self.playlists: list[dict[str, Any]] | None = None
        self.playlist_loader: Callable[[], Awaitable[list[dict[str, Any]]]] | None = None
        self._polls_since_playlists = 0

    async def async_refresh_playlists(self) -> None:
        """Reload the playlist list. A failure keeps the last list and is not fatal."""
        if self.playlist_loader is None:
            return
        self._polls_since_playlists = 0
        try:
            self.playlists = await self.playlist_loader()
        except Exception as err:  # noqa: BLE001 - playlists must not break the other sensors
            _LOGGER.debug("Aurral playlist refresh failed: %s", type(err).__name__)

    async def _async_update_data(self) -> AurralSnapshot:
        try:
            queue = await self.client.play_queue()
            downloads = await self.client.active_downloads()
        except AurralAuthError as err:
            raise ConfigEntryAuthFailed from err
        except AurralError as err:
            raise UpdateFailed(str(err)) from err
        self._polls_since_playlists += 1
        if self._polls_since_playlists >= PLAYLIST_REFRESH_POLLS:
            await self.async_refresh_playlists()
        return AurralSnapshot(queue=queue, active_downloads=downloads)


@dataclass
class AurralData:
    """Runtime objects for one config entry."""

    client: AurralClient
    coordinator: AurralCoordinator
    username: str
    speakers: SpeakerSession
    speaker_entities: tuple[str, ...] = ()
    # A read-only client on the admin API key. It reads other users' playlists.
    admin_client: AurralClient | None = None
    playlist_users: tuple[str, ...] = ()
    # Playlists and playlist tracks the admin key may serve, filled as they are listed.
    admin_playlists: set[str] = field(default_factory=set)
    job_access: dict[str, bool] = field(default_factory=dict)
    player: PlayerConnection | None = None
    store: Store[dict[str, Any]] | None = None
    # The ticket of the newest play request. See playback.claim_playback.
    play_ticket: int = 0

    async def async_save_choices(self) -> None:
        """Remember the playback device, shuffle, and repeat across restarts."""
        if self.store is None:
            return
        await self.store.async_save(
            {
                "speaker": self.speakers.target,
                "device": self.player.preferred_device if self.player else None,
                "shuffle": self.speakers.shuffle,
                "repeat": self.speakers.repeat,
            }
        )


type AurralConfigEntry = ConfigEntry[AurralData]
