"""Constants for the Aurral integration."""

from __future__ import annotations

DOMAIN = "aurral"

CONF_URL = "url"
CONF_API_KEY = "api_key"
CONF_PASSWORD = "password"
CONF_USERNAME = "username"

# Aurral app API contract versions this integration has been tested against.
# GET /api/health/bootstrap reports the server's version.
SUPPORTED_API_VERSIONS = frozenset({2})

# Version of the undocumented player channel the integration speaks.
PLAYER_CONNECT_VERSION = 1
PLAYER_CONNECT_CHANNEL = "player-connect"
DEVICE_NAME = "Home Assistant"

POLL_INTERVAL_SECONDS = 30

CARD_FILENAME = "aurral-card.js"
CARD_URL_BASE = "/aurral_static"

SERVICE_SEARCH = "search"
SERVICE_ADD_TRACK = "add_track"
SERVICE_PLAY_TRACK = "play_track"
SERVICE_PLAY_ALBUM = "play_album"
SERVICE_ADD_ALBUM = "add_album"
SERVICE_BROWSE_ALBUMS = "browse_albums"
SERVICE_GET_QUEUE = "get_queue"
SERVICE_QUEUE_JUMP = "queue_jump"
SERVICE_QUEUE_REMOVE = "queue_remove"

MEDIA_ID_PREFIX = "aurral"

CONF_SPEAKERS = "speakers"
CONF_ADMIN_API_KEY = "admin_api_key"
CONF_PLAYLIST_USERS = "playlist_users"
SERVICE_BROWSE_PLAYLISTS = "browse_playlists"
SERVICE_PLAY_PLAYLIST = "play_playlist"
SERVICE_PLAY_RADIO = "play_radio"
SERVICE_PLAY_DJ = "play_dj"
CONF_STREAM_FORMAT = "stream_format"
DEFAULT_STREAM_FORMAT = "original"
