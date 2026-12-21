"""Media player for one Aurral account.

The entity plays in one of three ways, chosen with the source selector:
- on a Home Assistant speaker, where the integration owns the queue,
- on an open Aurral player, followed and controlled over the websocket,
- or, with neither, it shows Aurral's saved play queue read-only.
"""

from __future__ import annotations

import datetime as dt
import hashlib
from typing import Any

from homeassistant.components.media_player import (
    BrowseMedia,
    MediaClass,
    MediaPlayerEnqueue,
    MediaPlayerEntity,
    MediaPlayerEntityFeature,
    MediaPlayerState,
    MediaType,
    RepeatMode,
    SearchMedia,
    SearchMediaQuery,
)
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.loader import async_get_integration
from homeassistant.util import dt as dt_util

from .api import AurralError, InvalidInput, validate_image_path, validate_library_id
from .const import DOMAIN
from .coordinator import AurralConfigEntry, AurralCoordinator, AurralData
from .entity import device_info
from .playback import album_media_id, async_play, async_send, parse_media_id, track_media_id
from .player import PlayerError, PlayerState
from .queue import signature as queue_signature
from .speakers import SpeakerSession
from .services import shape_search

BASE_FEATURES = MediaPlayerEntityFeature.BROWSE_MEDIA | MediaPlayerEntityFeature.SEARCH_MEDIA
LIVE_FEATURES = (
    MediaPlayerEntityFeature.PLAY
    | MediaPlayerEntityFeature.PAUSE
    | MediaPlayerEntityFeature.NEXT_TRACK
    | MediaPlayerEntityFeature.PREVIOUS_TRACK
    | MediaPlayerEntityFeature.SEEK
    | MediaPlayerEntityFeature.SHUFFLE_SET
    | MediaPlayerEntityFeature.PLAY_MEDIA
    | MediaPlayerEntityFeature.MEDIA_ENQUEUE
    | MediaPlayerEntityFeature.SELECT_SOURCE
)
SPEAKER_FEATURES = (
    MediaPlayerEntityFeature.PLAY
    | MediaPlayerEntityFeature.PAUSE
    | MediaPlayerEntityFeature.NEXT_TRACK
    | MediaPlayerEntityFeature.PREVIOUS_TRACK
    | MediaPlayerEntityFeature.PLAY_MEDIA
    | MediaPlayerEntityFeature.MEDIA_ENQUEUE
    | MediaPlayerEntityFeature.SELECT_SOURCE
    | MediaPlayerEntityFeature.SHUFFLE_SET
    | MediaPlayerEntityFeature.REPEAT_SET
)
VOLUME_FEATURES = MediaPlayerEntityFeature.VOLUME_SET | MediaPlayerEntityFeature.VOLUME_MUTE
ROOT_ID = "aurral:albums"


async def async_setup_entry(
    hass: HomeAssistant, entry: AurralConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([AurralMediaPlayer(entry, entry.runtime_data)])


class AurralMediaPlayer(CoordinatorEntity[AurralCoordinator], MediaPlayerEntity):
    """The account's player."""

    _attr_has_entity_name = True
    _attr_name = None
    _attr_media_content_type = MediaType.MUSIC

    def __init__(self, entry: AurralConfigEntry, data: AurralData) -> None:
        super().__init__(data.coordinator)
        self._data = data
        self._attr_unique_id = f"{entry.entry_id}_player"
        self._attr_device_info = device_info(entry)
        # The dashboard card uses this to address the right Aurral account.
        self._entry_id = entry.entry_id
        self._version: str | None = None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        integration = await async_get_integration(self.hass, DOMAIN)
        self._version = str(integration.version) if integration.version else None
        await self._track_speakers()

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Details the dashboard card uses."""
        return {
            "config_entry_id": self._entry_id,
            # The card compares this with its own version to spot a stale browser copy.
            "integration_version": self._version,
            "live_control": self._data.player is not None,
            "speakers_configured": bool(self._data.speaker_entities),
            # Changes whenever the queue changes, so the card knows to reload it.
            "queue_signature": queue_signature(self._data),
        }

    async def _track_speakers(self) -> None:
        if self._data.speaker_entities:
            # Speakers can load after this entity, be renamed, or change volume.

            @callback
            def speaker_changed(_event: Event[EventStateChangedData]) -> None:
                self.async_write_ha_state()

            self.async_on_remove(
                async_track_state_change_event(
                    self.hass,
                    [e for e in self._data.speaker_entities if e != self.entity_id],
                    speaker_changed,
                )
            )

    @property
    def _live(self) -> PlayerState | None:
        player = self._data.player
        return player.state if player is not None and player.connected else None

    @property
    def _speaker(self) -> SpeakerSession | None:
        """The speaker session, when a Home Assistant speaker is the chosen device."""
        session = self._data.speakers
        return session if session.target else None

    def _speaker_labels(self) -> dict[str, str]:
        """Map a display name to each configured speaker that exists."""
        taken = {d.name for d in self._data.player.devices} if self._data.player else set()
        labels: dict[str, str] = {}
        for entity_id in self._data.speaker_entities:
            if entity_id == self.entity_id or (state := self.hass.states.get(entity_id)) is None:
                continue
            label = state.name
            if label in taken or label in labels:
                label = f"{label} ({entity_id})"
            labels[label] = entity_id
        return labels

    @property
    def _saved_track(self) -> dict[str, Any] | None:
        queue = self.coordinator.data.queue if self.coordinator.data else None
        if not queue:
            return None
        tracks, index = queue.get("tracks"), queue.get("currentIndex")
        if isinstance(tracks, list) and isinstance(index, int) and 0 <= index < len(tracks):
            track = tracks[index]
            return track if isinstance(track, dict) else None
        return None

    @property
    def state(self) -> MediaPlayerState:
        if (speaker := self._speaker) is not None:
            target = speaker.target_state
            if not speaker.active or speaker.current is None or target is None:
                return MediaPlayerState.IDLE
            if target.state == "playing":
                return MediaPlayerState.PLAYING
            if target.state == "paused":
                return MediaPlayerState.PAUSED
            return MediaPlayerState.BUFFERING
        live = self._live
        if live is not None:
            if live.track is None:
                return MediaPlayerState.IDLE
            return MediaPlayerState.PLAYING if live.is_playing else MediaPlayerState.PAUSED
        # Without a live player the play state is unknown. "On" means a queue is saved.
        return MediaPlayerState.ON if self._saved_track else MediaPlayerState.IDLE

    @property
    def supported_features(self) -> MediaPlayerEntityFeature:
        pick = MediaPlayerEntityFeature.SELECT_SOURCE if self._data.speaker_entities else 0
        if (speaker := self._speaker) is not None:
            features = BASE_FEATURES | SPEAKER_FEATURES
            if not speaker.has_next:
                # The last track has nothing after it, so the card greys out Next.
                features &= ~MediaPlayerEntityFeature.NEXT_TRACK
            if speaker.target_supports(MediaPlayerEntityFeature.SEEK):
                features |= MediaPlayerEntityFeature.SEEK
            if speaker.target_supports(MediaPlayerEntityFeature.VOLUME_SET):
                features |= MediaPlayerEntityFeature.VOLUME_SET
            if speaker.target_supports(MediaPlayerEntityFeature.VOLUME_MUTE):
                features |= MediaPlayerEntityFeature.VOLUME_MUTE
            return features
        player = self._data.player
        if player is None or not player.connected or player.target is None:
            return BASE_FEATURES | pick
        live = self._live
        volume = VOLUME_FEATURES if live is not None and live.can_set_volume else 0
        return BASE_FEATURES | LIVE_FEATURES | volume

    def _field(self, live_name: str, saved_name: str) -> str | None:
        if (speaker := self._speaker) is not None:
            return getattr(speaker.current, live_name) if speaker.current else None
        live = self._live
        if live is not None:
            return (getattr(live.track, live_name) or None) if live.track else None
        saved = self._saved_track
        value = saved.get(saved_name) if saved else None
        return value[:300] if isinstance(value, str) and value else None

    @property
    def media_title(self) -> str | None:
        return self._field("title", "title")

    @property
    def media_artist(self) -> str | None:
        return self._field("artist", "artist")

    @property
    def media_album_name(self) -> str | None:
        return self._field("album", "album")

    @property
    def media_content_id(self) -> str | None:
        if (speaker := self._speaker) is not None:
            track = speaker.current
            if track is None or track.album_id is None or track.track_id is None:
                return None
            return track_media_id(track.album_id, track.track_id)
        live = self._live
        track = live.track if live else None
        if track and track.album_id and track.library_track_id:
            return track_media_id(track.album_id, track.library_track_id)
        return None

    @property
    def media_duration(self) -> float | None:
        if (speaker := self._speaker) is not None:
            return speaker.current.duration if speaker.current else None
        live = self._live
        if live is not None:
            return live.duration or (live.track.duration if live.track else None)
        saved = self._saved_track
        value = saved.get("durationMs") if saved else None
        return value / 1000 if isinstance(value, (int, float)) and not isinstance(value, bool) else None

    def _speaker_attr(self, name: str) -> Any:
        speaker = self._speaker
        target = speaker.target_state if speaker else None
        return target.attributes.get(name) if target else None

    @property
    def media_position(self) -> float | None:
        if (speaker := self._speaker) is not None:
            if not speaker.active or speaker.current is None:
                return None
            reported = self._speaker_attr("media_position")
            if isinstance(reported, (int, float)) and not isinstance(reported, bool):
                return float(reported)
            return round(speaker.elapsed, 1)
        live = self._live
        return live.position if live is not None and live.track else None

    @property
    def media_position_updated_at(self) -> dt.datetime | None:
        if (speaker := self._speaker) is not None:
            if not speaker.active or speaker.current is None:
                return None
            reported = self._speaker_attr("media_position_updated_at")
            if isinstance(reported, dt.datetime) and isinstance(
                self._speaker_attr("media_position"), (int, float)
            ):
                return reported
            return dt_util.utcnow()
        live = self._live
        if live is None or live.track is None:
            return None
        return dt_util.utc_from_timestamp(live.received_at)

    @property
    def volume_level(self) -> float | None:
        if self._speaker is not None:
            value = self._speaker_attr("volume_level")
            return float(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else None
        live = self._live
        return live.volume if live is not None else None

    @property
    def is_volume_muted(self) -> bool | None:
        if self._speaker is not None:
            value = self._speaker_attr("is_volume_muted")
            return value if isinstance(value, bool) else None
        live = self._live
        return live.muted if live is not None else None

    @property
    def shuffle(self) -> bool | None:
        if (speaker := self._speaker) is not None:
            return speaker.shuffle
        live = self._live
        return live.shuffle if live is not None else None

    @property
    def repeat(self) -> RepeatMode | None:
        if (speaker := self._speaker) is not None:
            return RepeatMode(speaker.repeat)
        live = self._live
        return RepeatMode(live.repeat) if live is not None else None

    @property
    def source(self) -> str | None:
        if (speaker := self._speaker) is not None:
            return next((label for label, eid in self._speaker_labels().items() if eid == speaker.target), None)
        player = self._data.player
        return player.target.name if player and player.target else None

    @property
    def source_list(self) -> list[str] | None:
        player = self._data.player
        names = {d.name for d in player.devices} if player else set()
        names.update(self._speaker_labels())
        return sorted(names) if names or player else None

    @property
    def _artwork(self) -> str | None:
        if (speaker := self._speaker) is not None:
            return speaker.current.artwork if speaker.current else None
        live = self._live
        if live is not None:
            return live.track.artwork if live.track else None
        saved = self._saved_track
        value = saved.get("artworkUrl") if saved else None
        return value if isinstance(value, str) else None

    @property
    def media_image_remotely_accessible(self) -> bool:
        return (self._artwork or "").startswith("https://")

    @property
    def media_image_url(self) -> str | None:
        artwork = self._artwork
        return artwork if artwork and artwork.startswith("https://") else None

    @property
    def media_image_hash(self) -> str | None:
        artwork = self._artwork
        if not artwork:
            return None
        return hashlib.sha256(artwork.encode()).hexdigest()[:16]

    async def async_get_media_image(self) -> tuple[bytes | None, str | None]:
        artwork = self._artwork
        if not artwork or artwork.startswith("https://"):
            return await super().async_get_media_image()
        try:
            return await self._data.client.fetch_image(artwork)
        except AurralError:
            return None, None

    async def async_media_play(self) -> None:
        if (speaker := self._speaker) is not None:
            # With nothing queued yet, pick up where Aurral's saved queue left off.
            speaker.load_saved(self.coordinator.data.queue if self.coordinator.data else None)
            await speaker.async_play()
            return
        await async_send(self._data, {"type": "play"})

    async def async_media_pause(self) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_pause()
            return
        await async_send(self._data, {"type": "pause"})

    async def async_media_next_track(self) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_next()
            return
        await async_send(self._data, {"type": "next"})

    async def async_media_previous_track(self) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_previous()
            return
        await async_send(self._data, {"type": "previous"})

    async def async_media_seek(self, position: float) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_seek(position)
            return
        await async_send(self._data, {"type": "seek", "position": max(0.0, float(position))})

    async def async_set_volume_level(self, volume: float) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_set_volume(volume)
            return
        await async_send(self._data, {"type": "set_volume", "volume": min(1.0, max(0.0, float(volume)))})

    async def async_mute_volume(self, mute: bool) -> None:
        if (speaker := self._speaker) is not None:
            await speaker.async_mute(mute)
            return
        await async_send(self._data, {"type": "set_muted", "muted": bool(mute)})

    async def async_set_repeat(self, repeat: RepeatMode) -> None:
        if (speaker := self._speaker) is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
        speaker.set_repeat(str(repeat.value if isinstance(repeat, RepeatMode) else repeat))
        await self._data.async_save_choices()

    async def async_set_shuffle(self, shuffle: bool) -> None:
        if (speaker := self._speaker) is not None:
            speaker.set_shuffle(shuffle)
            await self._data.async_save_choices()
            return
        await async_send(self._data, {"type": "set_shuffle", "enabled": bool(shuffle)})

    async def async_select_source(self, source: str) -> None:
        """Choose a Home Assistant speaker or an open Aurral player."""
        if (entity_id := self._speaker_labels().get(source)) is not None:
            await self._data.speakers.async_set_target(entity_id)
            await self._data.async_save_choices()
            return
        player = self._data.player
        if player is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_player")
        try:
            await player.select_device(source)
        except PlayerError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_player") from err
        await self._data.speakers.async_set_target(None)
        await self._data.async_save_choices()

    async def async_play_media(self, media_type: MediaType | str, media_id: str, **kwargs: Any) -> None:
        album_id, track_id = parse_media_id(media_id)
        enqueue = kwargs.get("enqueue")
        mode = enqueue.value if isinstance(enqueue, MediaPlayerEnqueue) else "replace"
        await async_play(self._data, album_id, track_id, enqueue=mode)

    async def async_browse_media(
        self, media_content_type: MediaType | str | None = None, media_content_id: str | None = None
    ) -> BrowseMedia:
        try:
            if media_content_id in (None, "", ROOT_ID):
                return await self._browse_albums()
            album_id, track_id = parse_media_id(media_content_id)
            if track_id is not None:
                raise InvalidInput("invalid_id")
            return await self._browse_album(album_id)
        except (AurralError, InvalidInput) as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err

    def _thumb(self, path: str) -> str | None:
        try:
            validate_image_path(path)
        except InvalidInput:
            return None
        return self.get_browse_image_url(MediaType.ALBUM, path)

    async def async_get_browse_image(
        self, media_content_type: str, media_content_id: str, media_image_id: str | None = None
    ) -> tuple[bytes | None, str | None]:
        try:
            return await self._data.client.fetch_image(media_content_id)
        except (AurralError, InvalidInput):
            return None, None

    async def _browse_albums(self) -> BrowseMedia:
        page = await self._data.client.library_albums()
        raw = page.get("albums")
        children = []
        for album in raw if isinstance(raw, list) else []:
            if not isinstance(album, dict):
                continue
            try:
                album_id = validate_library_id(album.get("id"))
            except InvalidInput:
                continue
            title = album.get("title")
            children.append(
                BrowseMedia(
                    title=title[:300] if isinstance(title, str) and title else "Unknown album",
                    media_class=MediaClass.ALBUM,
                    media_content_type=MediaType.ALBUM,
                    media_content_id=album_media_id(album_id),
                    can_play=True,
                    can_expand=True,
                    thumbnail=self._thumb(f"/library/albums/{album_id}/cover"),
                )
            )
        return BrowseMedia(
            title="Aurral albums",
            media_class=MediaClass.DIRECTORY,
            media_content_type=MediaType.ALBUM,
            media_content_id=ROOT_ID,
            can_play=False,
            can_expand=True,
            children=children,
            children_media_class=MediaClass.ALBUM,
        )

    async def _browse_album(self, album_id: int) -> BrowseMedia:
        album = await self._data.client.album(album_id)
        items = await self._data.client.album_tracks(album_id)
        items.sort(key=lambda t: (t.get("discNumber") or 1, t.get("trackNumber") or 0))
        children = []
        for item in items:
            try:
                track_id = validate_library_id(item.get("id"))
            except InvalidInput:
                continue
            if not item.get("streamPath"):
                continue
            title = item.get("title")
            children.append(
                BrowseMedia(
                    title=title[:300] if isinstance(title, str) and title else "Unknown track",
                    media_class=MediaClass.TRACK,
                    media_content_type=MediaType.TRACK,
                    media_content_id=track_media_id(album_id, track_id),
                    can_play=True,
                    can_expand=False,
                )
            )
        title = album.get("title")
        return BrowseMedia(
            title=title[:300] if isinstance(title, str) and title else "Album",
            media_class=MediaClass.ALBUM,
            media_content_type=MediaType.ALBUM,
            media_content_id=album_media_id(album_id),
            can_play=True,
            can_expand=True,
            children=children,
            children_media_class=MediaClass.TRACK,
            thumbnail=self._thumb(f"/library/albums/{album_id}/cover"),
        )

    async def async_search_media(self, query: SearchMediaQuery) -> SearchMedia:
        """Search the library. Only playable library items are returned."""
        try:
            raw = await self._data.client.search(query.search_query, 25)
        except (AurralError, InvalidInput) as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
        shaped = shape_search(raw, 25)
        result = [
            BrowseMedia(
                title=f"{item['title']} · {item['artist'] or ''}".rstrip(" ·"),
                media_class=MediaClass.TRACK,
                media_content_type=MediaType.TRACK,
                media_content_id=item["media_content_id"],
                can_play=True,
                can_expand=False,
            )
            for item in shaped["tracks"]
            if item["media_content_id"]
        ] + [
            BrowseMedia(
                title=f"{item['title']} · {item['artist'] or ''}".rstrip(" ·"),
                media_class=MediaClass.ALBUM,
                media_content_type=MediaType.ALBUM,
                media_content_id=item["media_content_id"],
                can_play=True,
                can_expand=True,
            )
            for item in shaped["albums"]
            if item["media_content_id"]
        ]
        return SearchMedia(result=result)
