"""Read the desktop display language without using the Fusion process locale."""

import ctypes
import sys

from ..core.native_strings import NATIVE_LANGUAGES


def _mac_languages():
    # CFLocaleCopyPreferredLanguages reads the user's actual language list.
    core = ctypes.CDLL('/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation')
    core.CFLocaleCopyPreferredLanguages.argtypes = []
    core.CFLocaleCopyPreferredLanguages.restype = ctypes.c_void_p
    core.CFArrayGetCount.argtypes = [ctypes.c_void_p]
    core.CFArrayGetCount.restype = ctypes.c_long
    core.CFArrayGetValueAtIndex.argtypes = [ctypes.c_void_p, ctypes.c_long]
    core.CFArrayGetValueAtIndex.restype = ctypes.c_void_p
    core.CFStringGetCString.argtypes = [
        ctypes.c_void_p,
        ctypes.c_char_p,
        ctypes.c_long,
        ctypes.c_uint32,
    ]
    core.CFStringGetCString.restype = ctypes.c_bool
    core.CFRelease.argtypes = [ctypes.c_void_p]
    core.CFRelease.restype = None

    preferences = core.CFLocaleCopyPreferredLanguages()
    if not preferences:
        return []
    try:
        utf8 = 0x08000100  # kCFStringEncodingUTF8
        buffer = ctypes.create_string_buffer(128)
        languages = []
        for index in range(core.CFArrayGetCount(preferences)):
            item = core.CFArrayGetValueAtIndex(preferences, index)
            if core.CFStringGetCString(item, buffer, len(buffer), utf8):
                languages.append(buffer.value.decode('utf-8'))
        return languages
    finally:
        core.CFRelease(preferences)


def _windows_languages():
    from ctypes import wintypes

    read = ctypes.WinDLL('kernel32').GetUserPreferredUILanguages
    read.argtypes = [
        wintypes.DWORD,
        ctypes.POINTER(wintypes.ULONG),
        wintypes.LPWSTR,
        ctypes.POINTER(wintypes.ULONG),
    ]
    read.restype = wintypes.BOOL
    count = wintypes.ULONG()
    length = wintypes.ULONG()
    # Zero selects the documented default MUI_LANGUAGE_NAME format.
    if not read(0, ctypes.byref(count), None, ctypes.byref(length)) or not length.value:
        return []
    buffer = ctypes.create_unicode_buffer(length.value)
    if read(0, ctypes.byref(count), buffer, ctypes.byref(length)):
        return buffer[: length.value].split('\0')[: count.value]
    return []


def system_language():
    try:
        if sys.platform == 'darwin':
            languages = _mac_languages()
        elif sys.platform == 'win32':
            languages = _windows_languages()
        else:
            return None
    except (AttributeError, OSError):
        return None
    if not languages:
        return None
    for locale in languages:
        language = locale.lower().partition('-')[0]
        if language in NATIVE_LANGUAGES:
            return language
    return 'en'
