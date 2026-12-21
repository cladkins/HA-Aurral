"""Polled data from the Aurral REST API."""

from __future__ import annotations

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

    async def _async_update_data(self) -> AurralSnapshot:
        try:
            queue = await self.client.play_queue()
            downloads = await self.client.active_downloads()
        except AurralAuthError as err:
            raise ConfigEntryAuthFailed from err
        except AurralError as err:
            raise UpdateFailed(str(err)) from err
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
