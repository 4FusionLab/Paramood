"""Resolve parameter identities within the current Fusion design."""

import json

_CUSTOM_PREFIX = 'paramood:custom-parameter:v1:'
_CUSTOM_TYPE = 'adsk::fusion::CustomFeatureParameter'
_CUSTOM_OWNER_TYPE = 'adsk::fusion::CustomFeature'


def custom_parameter_owner(parameter):
    if getattr(parameter, 'objectType', None) == _CUSTOM_TYPE:
        # A Fusion build may omit or reject one of the Custom Feature API paths.
        for property_name in ('createdBy', 'parentCustomFeature'):
            try:
                owner = getattr(parameter, property_name, None)
                if getattr(owner, 'objectType', None) == _CUSTOM_OWNER_TYPE:
                    return owner
            except RuntimeError:
                continue
    return None


def parameter_token(parameter):
    try:
        native_token = getattr(parameter, 'entityToken', '')
        if native_token:
            return native_token
    except RuntimeError:
        pass
    # Fusion can reject entityToken on a valid CustomFeatureParameter.
    # Its ID is unique within the owning feature and survives parameter renames.
    try:
        owner = custom_parameter_owner(parameter)
        if owner and owner.isValid:
            owner_token, parameter_id = owner.entityToken, parameter.id
            if owner_token and parameter_id:
                return _CUSTOM_PREFIX + json.dumps(
                    [owner_token, parameter_id], separators=(',', ':')
                )
    except (AttributeError, RuntimeError):
        pass
    return ''


def resolve_parameter_token(design, token):
    if not design or not isinstance(token, str) or not token:
        return None
    try:
        if not token.startswith(_CUSTOM_PREFIX):
            matches = design.findEntityByToken(token)
            return matches[0] if len(matches) == 1 else None
        parts = json.loads(token[len(_CUSTOM_PREFIX) :])
        if (
            not isinstance(parts, list)
            or len(parts) != 2
            or not all(isinstance(part, str) and part for part in parts)
        ):
            return None
        owner_token, parameter_id = parts
        if owner_token.startswith(_CUSTOM_PREFIX):
            return None
        matches = design.findEntityByToken(owner_token)
        if len(matches) != 1:
            return None
        owner = matches[0]
        if not owner.isValid or getattr(owner, 'objectType', None) != _CUSTOM_OWNER_TYPE:
            return None
        parameter = owner.parameters.itemById(parameter_id)
        if parameter and parameter.isValid and custom_parameter_owner(parameter) == owner:
            return parameter
    except (AttributeError, RuntimeError, ValueError, RecursionError):
        pass
    return None
