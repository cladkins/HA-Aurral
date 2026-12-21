"""Diagnostics for Aurral. Secrets are redacted."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .const import CONF_ADMIN_API_KEY, CONF_API_KEY, CONF_PASSWORD, CONF_URL
from .coordinator import AurralConfigEntry

TO_REDACT = {CONF_ADMIN_API_KEY, CONF_API_KEY, CONF_PASSWORD, CONF_URL, "token", "unique_id", "title"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: AurralConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    data = entry.runtime_data
    snapshot = data.coordinator.data
    player = data.player
    state = player.state if player else None
    return {
        "entry": async_redact_data(entry.as_dict(), TO_REDACT),
        "poll": {
            "last_update_success": data.coordinator.last_update_success,
            "has_saved_queue": bool(snapshot and snapshot.queue),
            "active_downloads": snapshot.active_downloads if snapshot else None,
        },
        "playlists": {
            "admin_key_configured": data.admin_client is not None,
            "playlist_user_count": len(data.playlist_users),
        },
        "player_channel": {
            "enabled": player is not None,
            "connected": bool(player and player.connected),
            "last_error": player.last_error if player else None,
            "dropped_messages": player.dropped_messages if player else None,
            "device_count": len(player.devices) if player else None,
            "following_device": bool(player and player.target),
            "has_state": state is not None,
            "queue_length": len(state.queue) if state else None,
        },
    }
