"""Validation and REST client tests."""

from __future__ import annotations

import aiohttp
import pytest

from custom_components.aurral.api import (
    AurralAuthError,
    AurralClient,
    AurralConnectionError,
    AurralVersionError,
    InvalidInput,
    normalize_base_url,
    redact,
    validate_image_path,
    validate_library_id,
    validate_mbid,
)

from .conftest import API_KEY, PASSWORD, PNG, USERNAME, FakeAurral


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("http://192.0.2.10:8080/", "http://192.0.2.10:8080"),
        (" https://Aurral.Example.com ", "https://aurral.example.com"),
        ("http://host/music/", "http://host/music"),
        ("http://[::1]:8080", "http://[::1]:8080"),
    ],
)
def test_base_url_accepts(raw: str, expected: str) -> None:
    assert normalize_base_url(raw) == expected


@pytest.mark.parametrize(
    "raw",
    ["", "aurral.local", "ftp://host", "file:///etc/passwd", "http://user:pw@host", "http://host?x=1",
     "http://host#frag", "http://host:99999", "http://host/a b", "http://host/../x", "javascript:alert(1)"],
)
def test_base_url_rejects(raw: str) -> None:
    with pytest.raises(InvalidInput):
        normalize_base_url(raw)


@pytest.mark.parametrize("value", [1, "57", 119])
def test_library_id_accepts(value: object) -> None:
    assert validate_library_id(value) == int(value)  # type: ignore[call-overload]


@pytest.mark.parametrize("value", [0, -1, "1.5", "1 OR 1=1", "../x", "", None, True, "01", 2**60])
def test_library_id_rejects(value: object) -> None:
    with pytest.raises(InvalidInput):
        validate_library_id(value)


def test_mbid() -> None:
    assert validate_mbid("056E4F3E-d505-4dad-8ec1-d04f521cbb56") == "056e4f3e-d505-4dad-8ec1-d04f521cbb56"
    assert validate_mbid("") is None
    with pytest.raises(InvalidInput):
        validate_mbid("not-a-uuid")


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("/library/albums/57/cover?v=ae87a3ceb429", "/api/library/albums/57/cover?v=ae87a3ceb429"),
        ("/api/library/artwork/album/57", "/api/library/artwork/album/57"),
        ("/image-proxy/abc123.jpg", "/api/image-proxy/abc123.jpg"),
    ],
)
def test_image_path_accepts(raw: str, expected: str) -> None:
    assert validate_image_path(raw) == expected


@pytest.mark.parametrize(
    "raw",
    ["http://169.254.169.254/latest", "//evil.example/x", "/api/settings", "/library/albums/57/cover/../../settings",
     "/library/albums/57/cover?x=http://evil", "/api/backup", "/library/stream/57/119", None, 5, "/library/albums/x/cover"],
)
def test_image_path_rejects(raw: object) -> None:
    with pytest.raises(InvalidInput):
        validate_image_path(raw)


def test_redact() -> None:
    text = redact(f"ws://h/ws?token=abc123&x=1 key {API_KEY} /s?st=zzz&api_key=qq", API_KEY)
    assert "abc123" not in text and API_KEY not in text and "zzz" not in text and "qq" not in text


async def test_client_happy_path(aurral: FakeAurral) -> None:
    async with aiohttp.ClientSession() as session:
        client = AurralClient(session, aurral.url, API_KEY)
        assert (await client.bootstrap())["api"]["version"] == 2
        assert (await client.me())["username"] == USERNAME
        assert await client.active_downloads() == 3
        assert len((await client.play_queue())["tracks"]) == 2
        assert len(await client.album_tracks(57)) == 3
        token = await client.login(USERNAME, PASSWORD)
        await client.logout(token)
        assert await client.fetch_image("/library/albums/57/cover?v=1") == (PNG, "image/png")
        result = await client.request_track(artist="Daft Punk", title="One More Time")
        assert result["queued"] is True
    assert aurral.keys_in_urls == 0, "the API key must never travel in a URL"


@pytest.mark.parametrize("version", [1, 3, None, "2", True])
async def test_untested_api_version_fails(aurral: FakeAurral, version: object) -> None:
    aurral.api_version = version
    async with aiohttp.ClientSession() as session:
        with pytest.raises(AurralVersionError):
            await AurralClient(session, aurral.url, API_KEY).bootstrap()


async def test_bad_key_and_dead_server(aurral: FakeAurral) -> None:
    async with aiohttp.ClientSession() as session:
        with pytest.raises(AurralAuthError):
            await AurralClient(session, aurral.url, "wrong").me()
        with pytest.raises(AurralConnectionError):
            await AurralClient(session, "http://127.0.0.1:9", API_KEY).bootstrap()
        client = AurralClient(session, aurral.url, API_KEY)
        with pytest.raises(InvalidInput):
            await client.album("57/../../settings")
        with pytest.raises(InvalidInput):
            await client.request_track(artist="A", title="B", track_mbid="'; drop")
