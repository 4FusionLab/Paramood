"""Fusion entry point. All model changes run on Fusion's main thread."""

import json
import os
from pathlib import Path
import traceback
import uuid

import adsk.core
import adsk.fusion

from .bridge.protocol import dispatch
from .core.native_strings import NATIVE_LANGUAGES, native_text
from .fusion.adapter import FusionAdapter
from .fusion.selection import SelectionSnapshot, SelectionUnavailable
from .fusion.system_language import system_language

_app = None
_ui = None
_adapter = None
_palettes = {}
_palette_html_handlers = {}
_handlers = []
_controls = []
_definitions = []
_pending = None
_result = None
_pending_prefill = None
_pending_palette = None
_pending_selection = None
_pending_preview = None
_pending_validation = None
_applying = False
_apply_destroyed = False
_selection_restores = []
_SELECTION_EVENT = 'ParamoodRestoreSelection'
_SELECTION_STATUS_EVENT = 'ParamoodRefreshSelectionStatus'
_ready_modes = set()
_desired_visibility = {'parameters': True, 'cleanup': False}
_language = 'en'
_palette_appearance = None
_APPLY_NAME = 'Apply Paramood Parameter'
_SHOW_TOOLTIP = 'Open the Paramood parameter palette'


def _initial_language():
    preferred = system_language()
    if preferred:
        return preferred
    languages = adsk.core.UserLanguages
    language = _app.preferences.generalPreferences.userLanguage
    return {
        languages.RussianLanguage: 'ru',
        languages.GermanLanguage: 'de',
        languages.FrenchLanguage: 'fr',
        languages.ChinesePRCLanguage: 'zh',
        languages.ChineseTaiwanLanguage: 'zh',
    }.get(language, 'en')


def _listen(event, handler):
    event.add(handler)
    _handlers.append((event, handler))


def _send(mode, action, data):
    palette = _palettes.get(mode)
    if palette and palette.isValid:
        palette.sendInfoToHTML(action, json.dumps(data))


def _broadcast(action, data):
    for mode in list(_palettes):
        _send(mode, action, data)


def _respond(mode, message):
    response = dispatch(_adapter, message)
    if message.get('action') == 'state.get' and response['ok']:
        data = response['data']
        language = system_language()
        if language:
            data = {**data, 'systemLanguage': language}
        if mode == 'parameters':
            transparent = getattr(_palettes.get(mode), 'isTransparent', False)
            data = {**data, 'paletteTransparent': transparent}
        elif mode == 'cleanup' and _palette_appearance:
            data = {**data, 'paletteAppearance': _palette_appearance}
        response['data'] = data
    _send(mode, 'response', response)


def _respond_appearance(mode, message):
    global _language, _palette_appearance
    request_id = message.get('requestId')
    payload = message.get('payload')
    language = payload.get('language') if isinstance(payload, dict) else None
    color_scheme = payload.get('colorScheme') if isinstance(payload, dict) else None
    error = None
    if not isinstance(request_id, str) or not request_id:
        error = 'A request ID is required.'
    elif mode != 'parameters':
        error = 'Change the appearance from the parameter palette.'
    elif not isinstance(language, str) or (
        language != 'system' and language not in NATIVE_LANGUAGES
    ):
        error = 'Unknown interface language.'
    elif color_scheme not in ('system', 'light', 'dark'):
        error = 'Unknown color scheme.'

    response = {'requestId': request_id, 'documentId': _adapter.document_id}
    if error:
        response.update(ok=False, error={'code': 'BAD_REQUEST', 'message': error})
    else:
        try:
            resolved_language = _initial_language() if language == 'system' else language
            if resolved_language != _language:
                for definition in _definitions:
                    if definition.id == 'ParamoodApply':
                        label = native_text(resolved_language, _APPLY_NAME)
                        definition.name = label
                        definition.tooltip = label
                    elif definition.id == 'ParamoodShow':
                        definition.tooltip = native_text(resolved_language, _SHOW_TOOLTIP)
                palette = _palettes.get('cleanup')
                if palette and palette.isValid:
                    palette.name = native_text(resolved_language, _TITLES['cleanup'])
                _language = resolved_language
            appearance = {'language': language, 'colorScheme': color_scheme}
            if appearance != _palette_appearance:
                # Each Fusion palette has its own WebView storage profile.
                _palette_appearance = appearance
                if 'cleanup' in _ready_modes:
                    _send('cleanup', 'appearance.changed', appearance)
            response.update(ok=True, data=appearance)
        except Exception:
            _app.log(traceback.format_exc())
            response.update(
                ok=False,
                error={'code': 'OPERATION_FAILED', 'message': 'Could not change the appearance.'},
            )
    _send(mode, 'response', response)


def _selection_status_visible():
    palette = _palettes.get('parameters')
    return 'parameters' in _ready_modes and palette and palette.isValid and palette.isVisible


def _queue_selection_status():
    if _selection_status_visible():
        # Read Fusion's status after it finishes processing the selection change.
        _app.fireCustomEvent(_SELECTION_STATUS_EVENT)


class _MutationValidator:
    """Use bridge envelope validation without exposing a write-capable adapter."""

    def __init__(self, adapter):
        self.adapter = adapter

    @property
    def document_id(self):
        return self.adapter.document_id

    def request(self, action, payload):
        return self.adapter.validate_mutation(action, payload)


class HtmlHandler(adsk.core.HTMLEventHandler):
    def __init__(self, mode):
        super().__init__()
        self.mode = mode
        self.initial_height = None
        self.fitted_height = None
        self.fitted_viewport_height = None
        self.was_auto_fitted = False
        self.refit_on_state = False

    def _docked_palette(self):
        palette = _palettes.get(self.mode)
        if (
            palette
            and palette.isValid
            and palette.isVisible
            and palette.dockingState == adsk.core.PaletteDockingStates.PaletteDockStateRight
            and getattr(palette, 'isDockedInCanvas', True)
        ):
            return palette
        return None

    def remember_height_before_switch(self):
        palette = self._docked_palette() if self.fitted_height is not None else None
        self.was_auto_fitted = bool(palette and palette.height == self.fitted_height)

    def refit_after_switch(self):
        # Fusion can restore a different dock height for the next document.
        self.refit_on_state = self.refit_on_state or self.was_auto_fitted
        self.was_auto_fitted = False

    def _fit_initial_height(self):
        if self.initial_height is None and not self.refit_on_state:
            return
        viewport = _app.activeViewport
        if not viewport or not viewport.height:
            # Activation can arrive before Fusion has laid out the viewport.
            return
        initial_height, self.initial_height = self.initial_height, None
        refit, self.refit_on_state = self.refit_on_state, False
        palette = self._docked_palette()
        if not palette or (not refit and palette.height != initial_height):
            return
        self._fit_height(palette, viewport.height)

    def _fit_height(self, palette, viewport_height):
        if viewport_height > palette.height:
            # Fusion caps the height to the space available under the ViewCube.
            palette.setSize(palette.width, viewport_height)
        self.fitted_height = palette.height
        self.fitted_viewport_height = viewport_height

    def fit_after_viewport_resize(self):
        if self.fitted_viewport_height is None or self.refit_on_state:
            return
        viewport = _app.activeViewport
        palette = self._docked_palette()
        if not viewport or not viewport.height or not palette:
            return
        delta = viewport.height - self.fitted_viewport_height
        if delta == 0 and palette.height == self.fitted_height:
            return
        # Fusion can cap the current height before the WebView sees the window resize.
        capped = self.fitted_height + min(0, delta)
        if delta and palette.height in (self.fitted_height, capped):
            if palette.height != capped or delta > 0:
                previous = self.fitted_height
                palette.setSize(palette.width, viewport.height)
                if palette.height == previous:
                    # The native dock may still be processing the window geometry.
                    return
            self.fitted_height = palette.height
            self.fitted_viewport_height = viewport.height
        else:
            # A change that is independent of the viewport belongs to the user.
            self.fitted_height = None
            self.fitted_viewport_height = None

    def notify(self, args):
        global _pending, _pending_palette, _pending_prefill, _pending_selection
        try:
            if args.action != 'request':
                return
            message = json.loads(args.data)
            if not isinstance(message, dict):
                return
            action = message.get('action')
            if action == 'appearance.set':
                _respond_appearance(self.mode, message)
            elif action in (
                'cleanup.open',
                'cleanup.close',
                'parameters.open',
                'parameters.prefill.ack',
                'palette.layout',
            ):
                request_id = message.get('requestId')
                if not isinstance(request_id, str) or not request_id:
                    raise ValueError('Missing request ID')
                document_id = _adapter.document_id
                requested_document = message.get('documentId')
                closing_without_document = action == 'cleanup.close' and requested_document is None
                if not closing_without_document and (
                    not document_id or requested_document != document_id
                ):
                    _send(
                        self.mode,
                        'response',
                        {
                            'requestId': request_id,
                            'ok': False,
                            'error': {
                                'code': 'STALE_DOCUMENT',
                                'message': 'The active document changed.',
                            },
                            'documentId': document_id,
                        },
                    )
                else:
                    if action == 'cleanup.close':
                        if self.mode != 'cleanup':
                            raise ValueError('Only the cleanup palette can close itself.')
                        _desired_visibility['cleanup'] = False
                        _palettes['cleanup'].isVisible = False
                    elif action == 'cleanup.open':
                        _show_palette('cleanup')
                    elif action == 'palette.layout':
                        if self.mode == 'parameters':
                            self.fit_after_viewport_resize()
                    elif action == 'parameters.prefill.ack':
                        ack = message.get('payload', {}).get('prefillId')
                        if (
                            self.mode != 'parameters'
                            or not _pending_prefill
                            or ack != _pending_prefill['prefillId']
                        ):
                            raise ValueError('Unexpected prefill acknowledgement')
                        _pending_prefill = None
                    else:
                        text = message.get('payload', {}).get('text')
                        if not isinstance(text, str) or len(text) > 10000:
                            raise ValueError('Invalid prefill text')
                        _pending_prefill = {
                            'text': text,
                            'documentId': _adapter.document_id,
                            'prefillId': uuid.uuid4().hex,
                        }
                        _show_palette('parameters')
                        if 'parameters' in _ready_modes:
                            _send('parameters', 'parameters.prefill', _pending_prefill)
                    _send(
                        self.mode,
                        'response',
                        {
                            'requestId': request_id,
                            'ok': True,
                            'data': {},
                            'documentId': _adapter.document_id,
                        },
                    )
            elif action in (
                'parameters.apply',
                'parameters.delete',
                'parameters.deleteNested',
                'parameters.rename',
                'parameters.renameGroup',
                'parameters.favorite',
                'variants.table.save',
                'variants.apply',
                'variants.delete',
                'variants.free',
                'document.units',
                'document.switchToParametric',
                'cleanup.delete',
            ):
                active_command = _ui.activeCommand
                if _pending is not None:
                    _send(
                        self.mode,
                        'response',
                        {
                            'requestId': message.get('requestId'),
                            'ok': False,
                            'error': {
                                'code': 'BUSY',
                                'message': 'Wait for the previous parameter operation to finish.',
                            },
                            'documentId': _adapter.document_id,
                        },
                    )
                else:
                    try:
                        selection = SelectionSnapshot(_app, _ui)
                    except SelectionUnavailable:
                        # A preview can hide the selected entities from the API.
                        # End it explicitly before starting an independent transaction;
                        # accessible selection never authorizes a direct preview write.
                        selection = None
                    self._apply(message, active_command, selection)
            else:
                _respond(self.mode, message)
                if action == 'state.get':
                    _ready_modes.add(self.mode)
                    try:
                        self._fit_initial_height()
                    except Exception:
                        _app.log(traceback.format_exc())
                if action == 'state.get' and self.mode == 'parameters' and _pending_prefill:
                    if _pending_prefill['documentId'] == _adapter.document_id:
                        _send('parameters', 'parameters.prefill', _pending_prefill)
                    else:
                        _pending_prefill = None
            args.returnData = 'OK'
        except Exception:
            args.returnData = 'ERROR'
            if _app:
                _app.log(traceback.format_exc())

    def _apply(self, message, active_command, selection):
        global _pending, _pending_palette, _pending_selection, _pending_preview
        global _pending_validation
        if active_command != 'SelectCommand':
            # Native commands can roll palette writes back with their preview.
            # End that transaction and revalidate before our own execute event.
            selection = None
        _pending_preview = None
        _pending_validation = None
        if not isinstance(message.get('payload', {}), dict):
            _send(self.mode, 'response', dispatch(_MutationValidator(_adapter), message))
            return
        if message.get('action') != 'parameters.apply':
            validation = dispatch(_MutationValidator(_adapter), message)
            if not validation['ok']:
                _send(self.mode, 'response', validation)
                return
            _pending_validation = validation['data']
        if selection is None and message.get('action') == 'parameters.apply':
            preview = dispatch(
                _adapter,
                {
                    **message,
                    'action': 'parameters.preview',
                    'payload': {'text': message.get('payload', {}).get('text')},
                },
            )
            if not preview['ok']:
                _send(self.mode, 'response', preview)
                return
            if preview['data']['snapshotToken'] != message.get('payload', {}).get('snapshotToken'):
                _send(
                    self.mode,
                    'response',
                    {
                        'requestId': message.get('requestId'),
                        'ok': False,
                        'error': {
                            'code': 'STALE_PREVIEW',
                            'message': 'Refresh the parameter preview and try again.',
                        },
                        'documentId': _adapter.document_id,
                    },
                )
                return
            _pending_preview = preview['data']
        if selection is None and active_command != 'SelectCommand':
            try:
                terminated = _ui.terminateActiveCommand() and _ui.activeCommand == 'SelectCommand'
            except Exception:
                terminated = False
                if _app:
                    _app.log(traceback.format_exc())
            if not terminated:
                _pending_preview = None
                _pending_validation = None
                _send(
                    self.mode,
                    'response',
                    {
                        'requestId': message.get('requestId'),
                        'ok': False,
                        'error': {
                            'code': 'COMMAND_FAILED',
                            'message': 'Fusion could not end the active command.',
                        },
                        'documentId': _adapter.document_id,
                    },
                )
                return
        if (
            message.get('action') == 'parameters.apply'
            and selection is not None
            and active_command == 'SelectCommand'
            and _adapter.is_sketch_edit()
        ):
            _pending = message
            _adapter.in_direct_apply = True
            try:
                result = dispatch(_adapter, message)
            finally:
                if selection is not None:
                    selection.restore()
                _adapter.in_direct_apply = False
                _pending = None
            _send(self.mode, 'response', result)
            _broadcast('state.changed', {})
        else:
            _pending = message
            _pending_palette = self.mode
            _pending_selection = selection
            try:
                definition = _ui.commandDefinitions.itemById('ParamoodApply')
                started = definition is not None and definition.execute()
            except Exception:
                started = False
                if _app:
                    _app.log(traceback.format_exc())
            if not started and _pending is message:
                _pending = None
                _pending_palette = None
                _pending_selection = None
                _pending_preview = None
                _pending_validation = None
                if selection is not None:
                    selection.restore()
                _send(
                    self.mode,
                    'response',
                    {
                        'requestId': message.get('requestId'),
                        'ok': False,
                        'error': {
                            'code': 'COMMAND_FAILED',
                            'message': 'Fusion could not start the command.',
                        },
                        'documentId': _adapter.document_id,
                    },
                )


class ApplyExecute(adsk.core.CommandEventHandler):
    def __init__(self):
        super().__init__()
        self.message = _pending

    def notify(self, args):
        global _result, _applying
        message = self.message
        if message is None or message is not _pending or _applying or _result is not None:
            return
        _applying = True
        _adapter.in_command = True
        try:
            if _pending_validation is not None:
                validation = dispatch(_MutationValidator(_adapter), message)
                if not validation['ok']:
                    _result = validation
                elif validation['data'] != _pending_validation:
                    _result = {
                        'requestId': message['requestId'],
                        'ok': False,
                        'error': {
                            'code': 'CONFLICT',
                            'message': 'The parameter or variants changed. Refresh and try again.',
                        },
                        'documentId': _adapter.document_id,
                    }
                if _result is not None:
                    args.executeFailed = True
                    args.executeFailedMessage = native_text(_language, _result['error']['message'])
                    return
            if _pending_preview is not None:
                preview = dispatch(
                    _adapter,
                    {
                        **message,
                        'action': 'parameters.preview',
                        'payload': {'text': message['payload']['text']},
                    },
                )
                if not preview['ok']:
                    _result = preview
                elif _preview_items(preview['data']) != _preview_items(_pending_preview):
                    _result = {
                        'requestId': message['requestId'],
                        'ok': False,
                        'error': {
                            'code': 'STALE_PREVIEW',
                            'message': 'The command ended and the parameter preview changed. Refresh and try again.',
                        },
                        'documentId': _adapter.document_id,
                    }
                else:
                    message = {
                        **message,
                        'payload': {
                            **message['payload'],
                            'snapshotToken': preview['data']['snapshotToken'],
                        },
                    }
                if _result is not None:
                    args.executeFailed = True
                    args.executeFailedMessage = native_text(_language, _result['error']['message'])
                    return
            _result = dispatch(_adapter, message)
            if not _result['ok']:
                args.executeFailed = True
                args.executeFailedMessage = native_text(_language, _result['error']['message'])
        except Exception:
            args.executeFailed = True
            error = 'Unexpected error during parameter creation. The transaction was aborted.'
            args.executeFailedMessage = native_text(_language, error)
            _result = {
                'requestId': message.get('requestId'),
                'ok': False,
                'error': {'code': 'OPERATION_FAILED', 'message': error},
                'documentId': message.get('documentId'),
            }
            _app.log(traceback.format_exc())
        finally:
            _adapter.in_command = False
            _applying = False
            if _apply_destroyed:
                _finish_apply()


class ApplyDestroy(adsk.core.CommandEventHandler):
    def __init__(self):
        super().__init__()
        self.message = _pending

    def notify(self, args):
        global _apply_destroyed
        if self.message is None or self.message is not _pending:
            return
        if _applying:
            # A change of modeling mode can destroy the command during execute.
            _apply_destroyed = True
        else:
            _finish_apply()


def _finish_apply():
    global _pending, _result, _pending_palette, _pending_selection, _pending_preview
    global _pending_validation, _apply_destroyed
    result = _result or {
        'requestId': _pending.get('requestId'),
        'ok': False,
        'error': {'code': 'CANCELLED', 'message': 'The operation was cancelled.'},
        'documentId': _adapter.document_id,
    }
    mode = _pending_palette
    _pending = None
    _result = None
    _pending_palette = None
    _pending_preview = None
    _pending_validation = None
    _apply_destroyed = False
    if _pending_selection is not None:
        _selection_restores.append(_pending_selection)
        _pending_selection = None
        if _app:
            _app.fireCustomEvent(_SELECTION_EVENT)
    _send(mode, 'response', result)
    _broadcast('state.changed', {})


class RestoreSelection(adsk.core.CustomEventHandler):
    def notify(self, args):
        snapshots = list(_selection_restores)
        _selection_restores.clear()
        for snapshot in snapshots:
            snapshot.restore()


class PublishSelectionStatus(adsk.core.CustomEventHandler):
    def notify(self, args):
        try:
            if not _selection_status_visible():
                return
            document_id = _adapter.document_id
            status = _adapter.selection_status() if document_id else {'text': ''}
            _send('parameters', 'selection.status', {**status, 'documentId': document_id})
        except Exception:
            _app.log(traceback.format_exc())


def _preview_items(preview):
    # Sample values may differ for random(), but the planned operation must not.
    return [
        {key: value for key, value in item.items() if key != 'value' or not item.get('estimated')}
        for item in preview['items']
    ]


class ApplyCreated(adsk.core.CommandCreatedEventHandler):
    def notify(self, args):
        _listen(args.command.execute, ApplyExecute())
        _listen(args.command.destroy, ApplyDestroy())


_PALETTE_IDS = {'parameters': 'ParamoodParameters', 'cleanup': 'ParamoodCleanupPalette'}
_TITLES = {'parameters': 'Paramood', 'cleanup': 'Paramood-Cleanup'}


class PaletteClosed(adsk.core.UserInterfaceGeneralEventHandler):
    def __init__(self, mode):
        super().__init__()
        self.mode = mode

    def notify(self, args):
        _desired_visibility[self.mode] = False


def _show_palette(mode):
    _desired_visibility[mode] = True
    palettes = _ui.palettes
    palette = palettes.itemById(_PALETTE_IDS[mode])
    if not palette:
        embedded = os.path.join(os.path.dirname(__file__), 'frontend', 'dist', 'index.html')
        sibling = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist', 'index.html')
        html = os.path.abspath(embedded if os.path.isfile(embedded) else sibling)
        if not os.path.isfile(html):
            raise RuntimeError('Build frontend before starting Paramood.')
        palette_args = (
            _PALETTE_IDS[mode],
            native_text(_language, _TITLES[mode]),
            Path(html).as_uri() + '#' + mode,
            False,
            False,
            True,
        )
        width, height = (359, 449) if mode == 'cleanup' else (425, 260)
        if mode == 'parameters':
            viewport = getattr(_app, 'activeViewport', None)
            if viewport and viewport.height > 0:
                height = viewport.height
            add_transparent = getattr(palettes, 'addTransparent', None)
            if add_transparent:
                # Keep the web content's alpha when the user undocks the palette.
                palette = add_transparent(*palette_args, False, width, height)
        if not palette:
            palette = palettes.add(*palette_args, width, height, True)
        if not palette:
            raise RuntimeError('Fusion could not create palette ' + mode)
        _palettes[mode] = palette
        _ready_modes.discard(mode)
        html_handler = HtmlHandler(mode)
        _palette_html_handlers[mode] = html_handler
        _listen(palette.incomingFromHTML, html_handler)
        _listen(palette.closed, PaletteClosed(mode))
        if mode == 'cleanup':
            anchor = _palettes.get('parameters')
            if anchor and anchor.isValid:
                # The main palette normally sits at the right screen edge.
                # Opening to its right places cleanup outside the visible desktop.
                palette.setPosition(max(0, anchor.left - 372), max(0, anchor.top - 100))
        if mode == 'parameters':
            palette.isVisible = True
            if hasattr(palette, 'isDockedInCanvas'):
                palette.isDockedInCanvas = True
            palette.dockingState = adsk.core.PaletteDockingStates.PaletteDockStateRight
            # The first WebView request arrives after Fusion has laid out the dock.
            html_handler.initial_height = palette.height
    else:
        _palettes[mode] = palette
    palette.isVisible = True
    if mode == 'cleanup' and palette.width == 359 and palette.height == 449:
        # Fusion's hidden WebView may stay at its initial tiny size until resized.
        palette.setSize(360, 450)
    if mode == 'parameters':
        _queue_selection_status()
    return palette


class ShowExecute(adsk.core.CommandEventHandler):
    def __init__(self, mode):
        super().__init__()
        self.mode = mode

    def notify(self, args):
        try:
            _show_palette(self.mode)
        except Exception:
            _app.log(traceback.format_exc())


class ShowCreated(adsk.core.CommandCreatedEventHandler):
    def __init__(self, mode):
        super().__init__()
        self.mode = mode

    def notify(self, args):
        _listen(args.command.execute, ShowExecute(self.mode))


def _show_requested_palettes(missing_only=False):
    if not _app.isStartupComplete or not _adapter or not _adapter._design():
        return
    for mode in ('parameters', 'cleanup'):
        if _desired_visibility[mode] and (not missing_only or mode not in _palettes):
            _show_palette(mode)


class StartupCompleted(adsk.core.ApplicationEventHandler):
    def notify(self, args):
        try:
            _show_requested_palettes(missing_only=True)
        except Exception:
            _app.log(traceback.format_exc())


class WorkspaceChanged(adsk.core.WorkspaceEventHandler):
    def notify(self, args):
        try:
            _show_requested_palettes()
        except Exception:
            _app.log(traceback.format_exc())


class DocumentChanged(adsk.core.DocumentEventHandler):
    def notify(self, args):
        global _pending_prefill
        _pending_prefill = None
        _adapter.invalidate()
        _broadcast('state.changed', {})


class DocumentDeactivating(adsk.core.DocumentEventHandler):
    def notify(self, args):
        handler = _palette_html_handlers.get('parameters')
        if handler:
            handler.remember_height_before_switch()


class DocumentActivated(adsk.core.DocumentEventHandler):
    def notify(self, args):
        try:
            handler = _palette_html_handlers.get('parameters')
            if handler:
                handler.refit_after_switch()
            DocumentChanged().notify(args)
            _show_requested_palettes(missing_only=True)
        except Exception:
            if _app:
                _app.log(traceback.format_exc())


class ExternalCommandEnded(adsk.core.ApplicationCommandEventHandler):
    def notify(self, args):
        if args.commandId not in ('SelectCommand', 'ParamoodApply'):
            _broadcast('state.changed', {})
            # A command can leave the selection intact without firing a selection event.
            _queue_selection_status()


class TimelineSelectionChanged(adsk.core.ActiveSelectionEventHandler):
    def notify(self, args):
        try:
            _queue_selection_status()
            if _adapter and 'parameters' in _ready_modes and _ui.activeCommand == 'SelectCommand':
                _send('parameters', 'variants.selection', _adapter._variant_timeline_selection())
        except Exception:
            if _app:
                _app.log(traceback.format_exc())


def _definition(identifier, name, handler, resources='', tooltip=None):
    existing = _ui.commandDefinitions.itemById(identifier)
    if existing:
        existing.deleteMe()
    definition = _ui.commandDefinitions.addButtonDefinition(
        identifier, name, tooltip or name, resources
    )
    _definitions.append(definition)
    _listen(definition.commandCreated, handler)
    return definition


def run(context):
    global _app, _ui, _adapter, _language
    try:
        _app = adsk.core.Application.get()
        _ui = _app.userInterface
        _adapter = FusionAdapter(_app)
        _language = _initial_language()
        _listen(_app.registerCustomEvent(_SELECTION_EVENT), RestoreSelection())
        _listen(_app.registerCustomEvent(_SELECTION_STATUS_EVENT), PublishSelectionStatus())
        _definition('ParamoodApply', native_text(_language, _APPLY_NAME), ApplyCreated())
        resources = str(Path(__file__).resolve().parent / 'resources' / 'command')
        show = _definition(
            'ParamoodShow',
            'Paramood',
            ShowCreated('parameters'),
            resources,
            tooltip=native_text(_language, _SHOW_TOOLTIP),
        )
        panel = _ui.allToolbarPanels.itemById('SolidScriptsAddinsPanel')
        if panel:
            control = panel.controls.itemById('ParamoodShow')
            if control:
                control.deleteMe()
            _controls.append(panel.controls.addCommand(show))
            old_calculator = panel.controls.itemById('ParamoodCalculator')
            if old_calculator:
                old_calculator.deleteMe()
            old_cleanup = panel.controls.itemById('ParamoodCleanup')
            if old_cleanup:
                old_cleanup.deleteMe()
        _listen(_app.documentDeactivating, DocumentDeactivating())
        _listen(_app.documentActivated, DocumentActivated())
        for event in (_app.documentClosed, _app.documentOpened):
            _listen(event, DocumentChanged())
        _listen(_ui.commandTerminated, ExternalCommandEnded())
        _listen(_ui.activeSelectionChanged, TimelineSelectionChanged())
        _listen(_ui.workspaceActivated, WorkspaceChanged())
        if _app.isStartupComplete:
            _show_requested_palettes(missing_only=True)
        else:
            # At add-in load time Fusion may not have laid out its viewport yet.
            _listen(_app.startupCompleted, StartupCompleted())
    except Exception:
        if _app:
            _app.log(traceback.format_exc())
        stop(context)
        raise


def stop(context):
    global \
        _applying, \
        _apply_destroyed, \
        _pending, \
        _result, \
        _pending_palette, \
        _pending_prefill, \
        _pending_selection, \
        _pending_preview, \
        _pending_validation, \
        _palette_appearance
    for event, handler in reversed(_handlers):
        try:
            event.remove(handler)
        except Exception:
            pass
    _handlers.clear()
    if _app:
        _app.unregisterCustomEvent(_SELECTION_EVENT)
        _app.unregisterCustomEvent(_SELECTION_STATUS_EVENT)
    _selection_restores.clear()
    _pending_selection = None
    _pending_preview = None
    for control in _controls:
        try:
            control.deleteMe()
        except Exception:
            pass
    _controls.clear()
    for definition in _definitions:
        try:
            definition.deleteMe()
        except Exception:
            pass
    _definitions.clear()
    for palette in _palettes.values():
        if palette and palette.isValid:
            palette.deleteMe()
    _palettes.clear()
    _palette_html_handlers.clear()
    _ready_modes.clear()
    _applying = False
    _apply_destroyed = False
    _pending_validation = None
    _pending = None
    _pending_palette = None
    _pending_prefill = None
    _result = None
    _palette_appearance = None
