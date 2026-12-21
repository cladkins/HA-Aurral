"""Config flow tests."""

from __future__ import annotations

from typing import Any

from pytest_homeassistant.common import MockConfigEntry

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from custom_components.aurral.const import DOMAIN

from .conftest import API_KEY, PASSWORD, USERNAME, FakeAurral


async def _submit(hass: HomeAssistant, data: dict[str, Any]) -> Any:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "user"
    return await hass.config_entries.flow.async_configure(result["flow_id"], data)


async def test_user_flow_with_password(hass: HomeAssistant, aurral: FakeAurral) -> None:
    result = await _submit(hass, {"url": aurral.url + "/", "api_key": API_KEY, "username": " HomeAssistant ", "password": PASSWORD})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == f"Aurral ({USERNAME})"
    assert result["data"] == {"url": aurral.url, "api_key": API_KEY, "username": USERNAME, "password": PASSWORD}
    assert aurral.logouts >= 1, "the connection test signs its session out"
    await hass.async_block_till_done()
    await hass.config_entries.async_unload(result["result"].entry_id)


async def test_user_flow_key_only(hass: HomeAssistant, aurral: FakeAurral) -> None:
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert "password" not in result["data"] and aurral.logins == 0


async def test_user_flow_errors(hass: HomeAssistant, aurral: FakeAurral) -> None:
    result = await _submit(hass, {"url": "ftp://nope", "api_key": API_KEY})
    assert result["errors"] == {"url": "invalid_url"}
    result = await _submit(hass, {"url": "http://127.0.0.1:9", "api_key": API_KEY})
    assert result["errors"] == {"base": "cannot_connect"}
    result = await _submit(hass, {"url": aurral.url, "api_key": "wrong"})
    assert result["errors"] == {"api_key": "invalid_auth"}
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY, "username": USERNAME, "password": "wrong"})
    assert result["errors"] == {"password": "invalid_password"}
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY, "username": "someone-else", "password": PASSWORD})
    assert result["errors"] == {"username": "username_mismatch"}
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY, "password": PASSWORD})
    assert result["errors"] == {"username": "username_required"}
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY, "username": USERNAME})
    assert result["errors"] == {"password": "password_required"}
    assert aurral.logins == 0, "no sign-in is attempted for a mismatched or incomplete account"
    aurral.user = {**aurral.user, "id": -1}
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY})
    assert result["errors"] == {"api_key": "admin_key"}
    aurral.api_version = 3
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY})
    assert result["errors"] == {"base": "unsupported_version"}


async def test_duplicate_aborts(hass: HomeAssistant, aurral: FakeAurral) -> None:
    MockConfigEntry(domain=DOMAIN, data={"url": aurral.url, "api_key": "old", "username": USERNAME}).add_to_hass(hass)
    result = await _submit(hass, {"url": aurral.url, "api_key": API_KEY})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "already_configured"


async def test_reauth(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={"url": aurral.url, "api_key": "old", "username": USERNAME})
    entry.add_to_hass(hass)
    result = await entry.start_reauth_flow(hass)
    assert result["step_id"] == "reauth_confirm"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": "still-wrong"})
    assert result["errors"] == {"api_key": "invalid_auth"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": API_KEY, "username": USERNAME, "password": PASSWORD})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reauth_successful"
    assert entry.data["api_key"] == API_KEY and entry.data["password"] == PASSWORD
    await hass.async_block_till_done()
    await hass.config_entries.async_unload(entry.entry_id)


async def test_reauth_rejects_other_account(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={"url": aurral.url, "api_key": "old", "username": "family"})
    entry.add_to_hass(hass)
    result = await entry.start_reauth_flow(hass)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": API_KEY})
    assert result["errors"] == {"base": "wrong_account"}


async def test_reconfigure_changes_server_and_account(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Aurral (family)",
                            data={"url": "http://old.invalid:8080", "api_key": "old", "username": "family", "password": "x"})
    entry.add_to_hass(hass)
    result = await entry.start_reconfigure_flow(hass)
    assert result["step_id"] == "reconfigure"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": aurral.url, "api_key": API_KEY})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reconfigure_successful"
    assert entry.data == {"url": aurral.url, "api_key": API_KEY, "username": USERNAME}
    assert entry.title == f"Aurral ({USERNAME})"
    await hass.async_block_till_done()
