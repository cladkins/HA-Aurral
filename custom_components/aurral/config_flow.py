"""Config flow for Aurral."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    EntitySelector,
    EntitySelectorConfig,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .api import (
    AurralAuthError,
    AurralClient,
    AurralError,
    AurralVersionError,
    InvalidInput,
)
from .api import STREAM_FORMATS
from .const import (
    CONF_ADMIN_API_KEY,
    CONF_API_KEY,
    CONF_PASSWORD,
    CONF_PLAYLIST_USERS,
    CONF_SPEAKERS,
    CONF_STREAM_FORMAT,
    CONF_URL,
    CONF_USERNAME,
    DEFAULT_STREAM_FORMAT,
    DOMAIN,
)

SECTION_SPEAKERS = "speakers_section"
SECTION_PLAYLISTS = "playlists_section"


def parse_usernames(value: Any) -> list[str]:
    """Usernames from a list, or from text split on commas. Lowercase, no repeats."""
    if isinstance(value, str):
        parts = value.split(",")
    elif isinstance(value, (list, tuple)):
        parts = [piece for item in value for piece in str(item).split(",")]
    else:
        parts = []
    return list(dict.fromkeys(name.strip().lower() for name in parts if name.strip()))


_URL = TextSelector(TextSelectorConfig(type=TextSelectorType.URL))
_SECRET = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
_PASSWORD = TextSelector(
    TextSelectorConfig(type=TextSelectorType.PASSWORD, autocomplete="current-password")
)
_USERNAME = TextSelector(TextSelectorConfig(type=TextSelectorType.TEXT, autocomplete="username"))


def _account_fields(defaults: Mapping[str, Any] | None = None) -> dict[Any, Any]:
    """API key, plus the optional sign-in for live playback control."""
    username = (defaults or {}).get(CONF_USERNAME)
    return {
        vol.Required(CONF_API_KEY): _SECRET,
        vol.Optional(
            CONF_USERNAME, **({"description": {"suggested_value": username}} if username else {})
        ): _USERNAME,
        vol.Optional(CONF_PASSWORD): _PASSWORD,
    }


def _schema(defaults: Mapping[str, Any] | None = None) -> vol.Schema:
    url = (defaults or {}).get(CONF_URL)
    return vol.Schema(
        {
            vol.Required(CONF_URL, **({"default": url} if url else {})): _URL,
            **_account_fields(defaults),
        }
    )


class AurralConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up Aurral with a URL, a personal API key, and an optional password."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> AurralOptionsFlow:
        return AurralOptionsFlow()

    async def _validate(self, user_input: Mapping[str, Any]) -> tuple[dict[str, Any], dict[str, str]]:
        """Test the connection. Return (entry data, errors)."""
        errors: dict[str, str] = {}
        api_key = str(user_input.get(CONF_API_KEY, "")).strip()
        password = str(user_input.get(CONF_PASSWORD) or "")
        entered_username = str(user_input.get(CONF_USERNAME) or "").strip()
        try:
            client = AurralClient(
                async_get_clientsession(self.hass), str(user_input.get(CONF_URL, "")), api_key
            )
        except InvalidInput:
            return {}, {CONF_URL: "invalid_url"}
        username = ""
        try:
            await client.bootstrap()
            user = await client.me()
            username = user["username"]
            user_id = user.get("id")
            if isinstance(user_id, bool) or not isinstance(user_id, int) or user_id < 1:
                errors[CONF_API_KEY] = "admin_key"
            elif entered_username and entered_username.lower() != username.lower():
                # Aurral ties the play queue and the live player to one account,
                # so the sign-in must be for the account the API key belongs to.
                errors[CONF_USERNAME] = "username_mismatch"
            elif password and not entered_username:
                errors[CONF_USERNAME] = "username_required"
            elif entered_username and not password:
                errors[CONF_PASSWORD] = "password_required"
        except AurralVersionError:
            errors["base"] = "unsupported_version"
        except AurralAuthError:
            errors[CONF_API_KEY] = "invalid_auth"
        except AurralError:
            errors["base"] = "cannot_connect"
        if not errors and password:
            try:
                token = await client.login(username, password)
            except AurralAuthError:
                errors[CONF_PASSWORD] = "invalid_password"
            except AurralError:
                errors["base"] = "cannot_connect"
            else:
                try:
                    await client.logout(token)
                except AurralError:
                    pass
        data = {CONF_URL: client.base_url, CONF_API_KEY: api_key, CONF_USERNAME: username}
        if password:
            data[CONF_PASSWORD] = password
        return data, errors

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            data, errors = await self._validate(user_input)
            if not errors:
                # Aurral exposes no server ID, so one entry per address and account.
                self._async_abort_entries_match(
                    {CONF_URL: data[CONF_URL], CONF_USERNAME: data[CONF_USERNAME]}
                )
                return self.async_create_entry(title=f"Aurral ({data[CONF_USERNAME]})", data=data)
        return self.async_show_form(
            step_id="user", data_schema=_schema(user_input), errors=errors
        )

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            data, errors = await self._validate({**user_input, CONF_URL: entry.data[CONF_URL]})
            if not errors and data[CONF_USERNAME].lower() != str(entry.data.get(CONF_USERNAME, "")).lower():
                errors["base"] = "wrong_account"
            if not errors:
                return self.async_update_reload_and_abort(entry, data=data)
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema(_account_fields(user_input or entry.data)),
            errors=errors,
            description_placeholders={"username": entry.data.get(CONF_USERNAME, "")},
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Change the server address or the account."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            data, errors = await self._validate(user_input)
            if not errors:
                for other in self._async_current_entries(include_ignore=False):
                    if other.entry_id != entry.entry_id and (
                        other.data.get(CONF_URL),
                        other.data.get(CONF_USERNAME),
                    ) == (data[CONF_URL], data[CONF_USERNAME]):
                        return self.async_abort(reason="already_configured")
                return self.async_update_reload_and_abort(
                    entry,
                    title=f"Aurral ({data[CONF_USERNAME]})",
                    data=data,
                )
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=_schema(user_input or entry.data),
            errors=errors,
        )


class AurralOptionsFlow(OptionsFlowWithReload):
    """Choose the Home Assistant speakers Aurral can play on."""

    async def _check_admin_key(self, key: str) -> str | None:
        """Return an error key, or None when the key is an admin key Aurral accepts."""
        try:
            client = AurralClient(
                async_get_clientsession(self.hass), self.config_entry.data[CONF_URL], key, read_only=True
            )
            user = await client.me()
        except AurralAuthError:
            return "invalid_admin_key"
        except (AurralError, InvalidInput):
            return "cannot_connect"
        return None if user.get("role") == "admin" else "not_admin_key"

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        current = self.config_entry.options
        suggested: dict[str, Any] = {
            SECTION_SPEAKERS: {
                CONF_SPEAKERS: current.get(CONF_SPEAKERS, []),
                CONF_STREAM_FORMAT: current.get(CONF_STREAM_FORMAT, DEFAULT_STREAM_FORMAT),
            },
            SECTION_PLAYLISTS: {
                CONF_PLAYLIST_USERS: parse_usernames(current.get(CONF_PLAYLIST_USERS)),
                CONF_ADMIN_API_KEY: current.get(CONF_ADMIN_API_KEY, ""),
            },
        }
        if user_input is not None:
            suggested = user_input
            speakers = user_input.get(SECTION_SPEAKERS, {})
            playlists = user_input.get(SECTION_PLAYLISTS, {})
            admin_key = str(playlists.get(CONF_ADMIN_API_KEY) or "").strip()
            names = parse_usernames(playlists.get(CONF_PLAYLIST_USERS))
            if any(len(name) > 64 or not name.isprintable() for name in names) or len(names) > 50:
                errors[CONF_PLAYLIST_USERS] = "invalid_usernames"
            elif names and not admin_key:
                errors[CONF_ADMIN_API_KEY] = "admin_key_required"
            elif admin_key and (error := await self._check_admin_key(admin_key)):
                errors[CONF_ADMIN_API_KEY if error != "cannot_connect" else "base"] = error
            if not errors:
                data: dict[str, Any] = {
                    CONF_SPEAKERS: list(speakers.get(CONF_SPEAKERS, [])),
                    CONF_STREAM_FORMAT: speakers.get(CONF_STREAM_FORMAT, DEFAULT_STREAM_FORMAT),
                }
                if admin_key:
                    data[CONF_ADMIN_API_KEY] = admin_key
                    data[CONF_PLAYLIST_USERS] = names
                return self.async_create_entry(data=data)
        schema = vol.Schema(
            {
                vol.Required(SECTION_SPEAKERS): section(
                    vol.Schema(
                        {
                            vol.Optional(CONF_SPEAKERS, default=[]): EntitySelector(
                                EntitySelectorConfig(domain="media_player", multiple=True)
                            ),
                            vol.Required(
                                CONF_STREAM_FORMAT, default=DEFAULT_STREAM_FORMAT
                            ): SelectSelector(
                                SelectSelectorConfig(
                                    options=list(STREAM_FORMATS),
                                    mode=SelectSelectorMode.DROPDOWN,
                                    translation_key=CONF_STREAM_FORMAT,
                                )
                            ),
                        }
                    ),
                    {"collapsed": False},
                ),
                vol.Required(SECTION_PLAYLISTS): section(
                    vol.Schema(
                        {
                            vol.Optional(CONF_PLAYLIST_USERS, default=[]): TextSelector(
                                TextSelectorConfig(type=TextSelectorType.TEXT, multiple=True)
                            ),
                            vol.Optional(CONF_ADMIN_API_KEY): _SECRET,
                        }
                    ),
                    {"collapsed": False},
                ),
            }
        )
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(schema, suggested),
            errors=errors,
        )
