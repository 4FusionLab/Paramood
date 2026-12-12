"""Read component and operation metadata for the palette's model-parameter tree."""

import uuid

from .parameter_identity import custom_parameter_owner


def _read(entity, property_name):
    try:
        return getattr(entity, property_name, None)
    except RuntimeError:
        # A partial timeline or an unsupported owner can expose unreadable metadata.
        return None


def _items(collection):
    for index in range(_read(collection, 'count') or 0):
        try:
            item = collection.item(index)
        except RuntimeError:
            continue
        if item:
            yield index, item


def _same_entity(left, right):
    try:
        return left == right
    except RuntimeError:
        return False


def _parameter_owner(parameter):
    try:
        owner = custom_parameter_owner(parameter)
    except (AttributeError, RuntimeError):
        owner = None
    owner = owner or _read(parameter, 'createdBy')
    return _read(owner, 'parentSketch') or owner


def _timeline_position(owner):
    entry = _read(owner, 'timelineObject')
    index = _read(entry, 'index')
    if isinstance(index, int) and index >= 0:
        return (index,)
    # Fusion hides the indexes of members of a collapsed timeline group.
    # Use the group's position and the member order without changing its state.
    group = _read(entry, 'parentGroup')
    index = _read(group, 'index')
    if isinstance(index, int) and index >= 0:
        for offset, member in _items(group):
            if _same_entity(member, entry):
                return (index, offset)
    return None


class ModelParameterTree:
    def __init__(self, design, previous_owners):
        self.components = {}
        self.used_components = set()
        self.previous_owners = previous_owners
        self.owners = {}
        self.features = []

        root = _read(design, 'rootComponent')
        root_id = self._add_component(root, None, 'Root component')
        seen = {root_id}
        pending = [self._children(root, None)]
        while pending:
            occurrence, parent_id = next(pending[-1], (None, None))
            if occurrence is None:
                pending.pop()
                continue
            component = _read(occurrence, 'component')
            component_id = self._add_component(component, parent_id)
            if component_id and component_id not in seen:
                # Occurrences of the same local definition share parameters and children.
                seen.add(component_id)
                pending.append(self._children(component, component_id))

    @staticmethod
    def _children(component, parent_id):
        for _, occurrence in _items(_read(component, 'occurrences')):
            if not _read(occurrence, 'isReferencedComponent'):
                yield occurrence, parent_id

    def _add_component(self, component, parent_id, fallback='Unnamed component'):
        component_id = _read(component, 'id')
        if component_id and component_id not in self.components:
            self.components[component_id] = {
                'id': component_id,
                'parentId': parent_id,
                'name': _read(component, 'name') or fallback,
            }
        return component_id

    def placement(self, parameter):
        owner = _parameter_owner(parameter)
        # Design.allParameters can report the root as the parameter's component
        # even when its creating sketch or feature belongs to a nested component.
        component_id = self._add_component(
            _read(owner, 'parentComponent') or _read(owner, 'component'), None
        )
        if not component_id:
            component_id = self._add_component(_read(parameter, 'component'), None)
        placement = {}
        if component_id:
            placement['modelComponentId'] = component_id
            ancestor = component_id
            while ancestor and ancestor not in self.used_components:
                self.used_components.add(ancestor)
                ancestor = self.components[ancestor]['parentId']
        name = _read(owner, 'name')
        if name:
            placement['modelFeatureId'] = self._feature_id(owner, component_id, name)
        return placement

    def _feature_id(self, owner, component_id, name):
        key = (component_id, name)
        entries = self.owners.setdefault(key, [])
        for entity, feature_id in entries:
            if _same_entity(owner, entity):
                return feature_id
        # Names partition the lookup only. Match Fusion entities to distinguish
        # same-name operations and retain expansion as other features move.
        feature_id = (
            next(
                (
                    previous_id
                    for entity, previous_id in self.previous_owners.get(key, ())
                    if _same_entity(owner, entity)
                ),
                None,
            )
            or uuid.uuid4().hex
        )
        entries.append((owner, feature_id))
        self.features.append(
            (
                _timeline_position(owner),
                {'id': feature_id, 'componentId': component_id, 'name': name},
            )
        )
        return feature_id

    def as_dict(self):
        # Owners that expose no timeline position remain visible after ordered features.
        ordered_features = sorted(self.features, key=lambda entry: (entry[0] is None, entry[0]))
        return {
            'components': [
                node
                for component_id, node in self.components.items()
                if component_id in self.used_components
            ],
            'features': [feature for _, feature in ordered_features],
        }
