"""Fusion entry point. All model changes run on Fusion's main thread."""

import json
import os
from pathlib import Path
import traceback
import uuid

import adsk.core
import adsk.fusion

from .bridge.protocol import dispatch
from .fusion.adapter import FusionAdapter
from .fusion.selection import SelectionSnapshot, SelectionUnavailable

_app = None
_ui = None
_adapter = None
_palettes = {}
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
_selection_restores = []
_SELECTION_EVENT = 'ParamoodRestoreSelection'
_ready_modes = set()
_desired_visibility = {'parameters': True, 'cleanup': False}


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
    _send(mode, 'response', dispatch(_adapter, message))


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

    def notify(self, args):
        global _pending, _pending_palette, _pending_prefill, _pending_selection
        try:
            if args.action != 'request':
                return
            message = json.loads(args.data)
            if not isinstance(message, dict):
                return
            action = message.get('action')
            if action in ('cleanup.open', 'parameters.open', 'parameters.prefill.ack'):
                request_id = message.get('requestId')
                if not isinstance(request_id, str) or not request_id:
                    raise ValueError('Missing request ID')
                if not _adapter.document_id or message.get('documentId') != _adapter.document_id:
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
                            'documentId': _adapter.document_id,
                        },
                    )
                else:
                    if action == 'cleanup.open':
                        _show_palette('cleanup')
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
            if not started:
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
    def notify(self, args):
        global _result, _pending
        _result = None
        _adapter.in_command = True
        try:
            if _pending_validation is not None:
                validation = dispatch(_MutationValidator(_adapter), _pending)
                if not validation['ok']:
                    _result = validation
                elif validation['data'] != _pending_validation:
                    _result = {
                        'requestId': _pending['requestId'],
                        'ok': False,
                        'error': {
                            'code': 'CONFLICT',
                            'message': 'The parameter or variants changed. Refresh and try again.',
                        },
                        'documentId': _adapter.document_id,
                    }
                if _result is not None:
                    args.executeFailed = True
                    args.executeFailedMessage = _result['error']['message']
                    return
            if _pending_preview is not None:
                preview = dispatch(
                    _adapter,
                    {
                        **_pending,
                        'action': 'parameters.preview',
                        'payload': {'text': _pending['payload']['text']},
                    },
                )
                if not preview['ok']:
                    _result = preview
                elif _preview_items(preview['data']) != _preview_items(_pending_preview):
                    _result = {
                        'requestId': _pending['requestId'],
                        'ok': False,
                        'error': {
                            'code': 'STALE_PREVIEW',
                            'message': 'The command ended and the parameter preview changed. Refresh and try again.',
                        },
                        'documentId': _adapter.document_id,
                    }
                else:
                    _pending = {
                        **_pending,
                        'payload': {
                            **_pending['payload'],
                            'snapshotToken': preview['data']['snapshotToken'],
                        },
                    }
                if _result is not None:
                    args.executeFailed = True
                    args.executeFailedMessage = _result['error']['message']
                    return
            _result = dispatch(_adapter, _pending)
            if not _result['ok']:
                args.executeFailed = True
                args.executeFailedMessage = _result['error']['message']
        except Exception:
            args.executeFailed = True
            args.executeFailedMessage = (
                'Unexpected error during parameter creation. The transaction was aborted.'
            )
            _result = {
                'requestId': _pending.get('requestId') if _pending else None,
                'ok': False,
                'error': {'code': 'OPERATION_FAILED', 'message': args.executeFailedMessage},
                'documentId': _pending.get('documentId') if _pending else None,
            }
            _app.log(traceback.format_exc())
        finally:
            _adapter.in_command = False


class ApplyDestroy(adsk.core.CommandEventHandler):
    def notify(self, args):
        global _pending, _result, _pending_palette, _pending_selection, _pending_preview
        global _pending_validation
        if _pending is not None:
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
    palette = _ui.palettes.itemById(_PALETTE_IDS[mode])
    if not palette:
        embedded = os.path.join(os.path.dirname(__file__), 'frontend', 'dist', 'index.html')
        sibling = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist', 'index.html')
        html = os.path.abspath(embedded if os.path.isfile(embedded) else sibling)
        if not os.path.isfile(html):
            raise RuntimeError('Build frontend before starting Paramood.')
        palette = _ui.palettes.add(
            _PALETTE_IDS[mode],
            _TITLES[mode],
            Path(html).as_uri() + '#' + mode,
            False,
            mode == 'cleanup',
            True,
            359 if mode == 'cleanup' else 360,
            449 if mode == 'cleanup' else 260,
            True,
        )
        if not palette:
            raise RuntimeError('Fusion could not create palette ' + mode)
        _palettes[mode] = palette
        _ready_modes.discard(mode)
        _listen(palette.incomingFromHTML, HtmlHandler(mode))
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
    else:
        _palettes[mode] = palette
    palette.isVisible = True
    if mode == 'cleanup' and palette.width == 359 and palette.height == 449:
        # Fusion's hidden WebView may stay at its initial tiny size until resized.
        palette.setSize(360, 450)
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


class WorkspaceChanged(adsk.core.WorkspaceEventHandler):
    def notify(self, args):
        try:
            if not _adapter or not _adapter._design():
                return
            for mode in ('parameters', 'cleanup'):
                if _desired_visibility[mode]:
                    _show_palette(mode)
        except Exception:
            _app.log(traceback.format_exc())


class DocumentChanged(adsk.core.DocumentEventHandler):
    def notify(self, args):
        global _pending_prefill
        _pending_prefill = None
        _adapter.invalidate()
        _broadcast('state.changed', {})


class DocumentActivated(adsk.core.DocumentEventHandler):
    def notify(self, args):
        try:
            DocumentChanged().notify(args)
            if _adapter._design():
                for mode in ('parameters', 'cleanup'):
                    if _desired_visibility[mode] and mode not in _palettes:
                        _show_palette(mode)
        except Exception:
            if _app:
                _app.log(traceback.format_exc())


class ExternalCommandEnded(adsk.core.ApplicationCommandEventHandler):
    def notify(self, args):
        if args.commandId not in ('SelectCommand', 'ParamoodApply'):
            _broadcast('state.changed', {})


class TimelineSelectionChanged(adsk.core.ActiveSelectionEventHandler):
    def notify(self, args):
        try:
            if _adapter and 'parameters' in _ready_modes and _ui.activeCommand == 'SelectCommand':
                _send('parameters', 'variants.selection', _adapter._variant_timeline_selection())
        except Exception:
            if _app:
                _app.log(traceback.format_exc())


def _definition(identifier, name, handler, resources=''):
    existing = _ui.commandDefinitions.itemById(identifier)
    if existing:
        existing.deleteMe()
    definition = _ui.commandDefinitions.addButtonDefinition(identifier, name, name, resources)
    _definitions.append(definition)
    _listen(definition.commandCreated, handler)
    return definition


def run(context):
    global _app, _ui, _adapter
    try:
        _app = adsk.core.Application.get()
        _ui = _app.userInterface
        _adapter = FusionAdapter(_app)
        _listen(_app.registerCustomEvent(_SELECTION_EVENT), RestoreSelection())
        _definition('ParamoodApply', 'Apply Paramood Parameter', ApplyCreated())
        resources = str(Path(__file__).resolve().parent / 'resources' / 'command')
        show = _definition('ParamoodShow', 'Paramood', ShowCreated('parameters'), resources)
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
        _listen(_app.documentActivated, DocumentActivated())
        for event in (_app.documentClosed, _app.documentOpened):
            _listen(event, DocumentChanged())
        _listen(_ui.commandTerminated, ExternalCommandEnded())
        _listen(_ui.activeSelectionChanged, TimelineSelectionChanged())
        _listen(_ui.workspaceActivated, WorkspaceChanged())
        if _adapter._design():
            _show_palette('parameters')
    except Exception:
        if _app:
            _app.log(traceback.format_exc())
        stop(context)
        raise


def stop(context):
    global \
        _pending, \
        _result, \
        _pending_palette, \
        _pending_prefill, \
        _pending_selection, \
        _pending_preview
    for event, handler in reversed(_handlers):
        try:
            event.remove(handler)
        except Exception:
            pass
    _handlers.clear()
    if _app:
        _app.unregisterCustomEvent(_SELECTION_EVENT)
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
    _ready_modes.clear()
    _pending = None
    _pending_palette = None
    _pending_prefill = None
    _result = None
