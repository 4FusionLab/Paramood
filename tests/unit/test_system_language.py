import pytest

from Paramood.fusion import system_language


@pytest.mark.parametrize(
    ('platform', 'languages', 'expected'),
    [
        ('darwin', ['ja-JP', 'fr-CA', 'en-US'], 'fr'),
        ('win32', ['zh-Hans-CN', 'en-US'], 'zh'),
        ('win32', ['en-US', 'de-DE'], 'en'),
        ('darwin', ['ja-JP'], 'en'),
        ('darwin', [], None),
        ('linux', ['ru-RU'], None),
    ],
)
def test_system_language_uses_first_supported_desktop_locale(
    platform, languages, expected, monkeypatch
):
    monkeypatch.setattr(system_language.sys, 'platform', platform)
    monkeypatch.setattr(system_language, '_mac_languages', lambda: languages)
    monkeypatch.setattr(system_language, '_windows_languages', lambda: languages)

    assert system_language.system_language() == expected


def test_system_language_uses_browser_fallback_if_platform_api_is_unavailable(monkeypatch):
    def unavailable():
        raise OSError('Platform API unavailable')

    monkeypatch.setattr(system_language.sys, 'platform', 'darwin')
    monkeypatch.setattr(system_language, '_mac_languages', unavailable)

    assert system_language.system_language() is None
