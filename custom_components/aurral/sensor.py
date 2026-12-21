"""Aurral sensors: active downloads and queue length."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import AurralConfigEntry, AurralCoordinator, AurralData
from .entity import device_info


async def async_setup_entry(
    hass: HomeAssistant, entry: AurralConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    data = entry.runtime_data
    async_add_entities([ActiveDownloadsSensor(entry, data), QueueLengthSensor(entry, data)])


class _AurralSensor(CoordinatorEntity[AurralCoordinator], SensorEntity):
    _attr_has_entity_name = True
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, entry: AurralConfigEntry, data: AurralData, key: str) -> None:
        super().__init__(data.coordinator)
        self._data = data
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = device_info(entry)


class ActiveDownloadsSensor(_AurralSensor):
    """Tracks Aurral is downloading or has queued."""

    def __init__(self, entry: AurralConfigEntry, data: AurralData) -> None:
        super().__init__(entry, data, "active_downloads")

    @property
    def native_value(self) -> int:
        return self.coordinator.data.active_downloads


class QueueLengthSensor(_AurralSensor):
    """Tracks in the play queue: the live player's, else the saved one."""

    def __init__(self, entry: AurralConfigEntry, data: AurralData) -> None:
        super().__init__(entry, data, "queue_length")

    @property
    def native_value(self) -> int:
        if self._data.speakers.target is not None:
            return len(self._data.speakers.queue)
        player = self._data.player
        if player is not None and player.state is not None:
            return len(player.state.queue)
        queue = self.coordinator.data.queue or {}
        tracks = queue.get("tracks")
        return len(tracks) if isinstance(tracks, list) else 0
