"""Small transport-independent request validation layer."""

from ..core.expressions import (
    ExpressionError,
    LocalEvaluationUnsupported,
)


class BridgeError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code


def dispatch(adapter, message):
    request_id = message.get('requestId') if isinstance(message, dict) else None
    try:
        if not isinstance(request_id, str) or not request_id:
            raise BridgeError('BAD_REQUEST', 'A request ID is required.')
        action = message.get('action')
        payload = message.get('payload', {})
        if not isinstance(payload, dict):
            raise BridgeError('BAD_REQUEST', 'Payload must be an object.')
        if action not in {
            'state.get',
            'selection.status.get',
            'parameters.preview',
            'parameters.apply',
            'parameters.delete',
            'parameters.deleteNested',
            'parameters.rename',
            'parameters.renameGroup',
            'parameters.favorite',
            'parameters.references',
            'parameters.references.select',
            'variants.table.save',
            'variants.selection.get',
            'variants.cell.preview',
            'variants.apply',
            'variants.delete',
            'variants.free',
            'document.units',
            'document.switchToParametric',
            'calculator.evaluate',
            'cleanup.analyze',
            'cleanup.delete',
        }:
            raise BridgeError('BAD_REQUEST', 'Unknown action.')
        if action != 'state.get':
            if not adapter.document_id:
                raise BridgeError('NO_DESIGN', 'Open a Fusion design first.')
            if message.get('documentId') != adapter.document_id:
                raise BridgeError(
                    'STALE_DOCUMENT', 'The active document changed. Refresh and try again.'
                )
        data = adapter.state() if action == 'state.get' else adapter.request(action, payload)
        return {
            'requestId': request_id,
            'ok': True,
            'data': data,
            'documentId': adapter.document_id,
        }
    except BridgeError as exc:
        return {
            'requestId': request_id,
            'ok': False,
            'error': {'code': exc.code, 'message': str(exc)},
            'documentId': adapter.document_id,
        }
    except ExpressionError as exc:
        code = (
            'LOCAL_EVALUATION_UNSUPPORTED'
            if isinstance(exc, LocalEvaluationUnsupported)
            else 'INVALID_EXPRESSION'
        )
        return {
            'requestId': request_id,
            'ok': False,
            'error': {'code': code, 'message': str(exc)},
            'documentId': adapter.document_id,
        }
    except Exception as exc:
        return {
            'requestId': request_id,
            'ok': False,
            'error': {'code': 'OPERATION_FAILED', 'message': str(exc)},
            'documentId': adapter.document_id,
        }
