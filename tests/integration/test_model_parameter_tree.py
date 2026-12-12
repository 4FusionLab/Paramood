from types import SimpleNamespace

from Paramood.fusion.model_parameter_tree import ModelParameterTree


class Collection:
    def __init__(self, *items):
        self.items = items
        self.count = len(items)

    def item(self, index):
        return self.items[index]


def component(identity, name, *children):
    return SimpleNamespace(
        id=identity,
        name=name,
        occurrences=Collection(
            *(SimpleNamespace(component=child, isReferencedComponent=False) for child in children)
        ),
    )


def test_model_tree_uses_local_component_definitions_and_timeline_order():
    nested = component('nested', 'Plate')
    left = component('left', 'Frame', nested, nested)
    right = component('right', 'Frame', nested)
    root = component('root', 'Assembly', left, right, left)
    collapsed = Collection()
    collapsed.index = 4
    z_entry = SimpleNamespace(identity='zulu-1', index=-1, parentGroup=collapsed)
    z_same_name_entry = SimpleNamespace(identity='zulu-2', index=-1, parentGroup=collapsed)
    collapsed.items = (z_entry, z_same_name_entry)
    collapsed.count = len(collapsed.items)
    zulu = SimpleNamespace(name='Zulu', timelineObject=z_entry)
    same_name = SimpleNamespace(name='Zulu', timelineObject=z_same_name_entry)
    alpha = SimpleNamespace(
        name='Alpha', parentComponent=nested, timelineObject=SimpleNamespace(index=5)
    )
    sketch = SimpleNamespace(name='Sketch', timelineObject=SimpleNamespace(index=3))
    unknown_position = SimpleNamespace(name='Later')
    parameters = [
        SimpleNamespace(component=root, createdBy=alpha),
        SimpleNamespace(component=nested, createdBy=unknown_position),
        SimpleNamespace(component=nested, createdBy=same_name),
        SimpleNamespace(component=nested, createdBy=zulu),
        SimpleNamespace(component=nested, createdBy=SimpleNamespace(parentSketch=sketch)),
        SimpleNamespace(component=right),
        SimpleNamespace(component=root),
        SimpleNamespace(component=nested, createdBy=sketch),
        SimpleNamespace(),
    ]
    design = SimpleNamespace(rootComponent=root)
    model_tree = ModelParameterTree(design, {})
    placements = [model_tree.placement(parameter) for parameter in parameters]
    snapshot = model_tree.as_dict()

    assert snapshot['components'] == [
        {'id': 'root', 'parentId': None, 'name': 'Assembly'},
        {'id': 'left', 'parentId': None, 'name': 'Frame'},
        {'id': 'nested', 'parentId': 'left', 'name': 'Plate'},
        {'id': 'right', 'parentId': None, 'name': 'Frame'},
    ]
    assert [feature['name'] for feature in snapshot['features']] == [
        'Sketch',
        'Zulu',
        'Zulu',
        'Alpha',
        'Later',
    ]
    assert [feature['id'] for feature in snapshot['features']] == [
        placements[index]['modelFeatureId'] for index in (4, 3, 2, 0, 1)
    ]
    assert placements[2] != placements[3]
    assert placements[0]['modelComponentId'] == 'nested'
    assert placements[4] == placements[7]
    assert placements[5] == {'modelComponentId': 'right'}
    assert placements[8] == {}

    alpha.timelineObject.index = 0
    refreshed = ModelParameterTree(design, model_tree.owners)
    assert [refreshed.placement(parameter) for parameter in parameters] == placements
    assert refreshed.as_dict()['features'][0]['id'] == placements[0]['modelFeatureId']


def test_unreadable_metadata_does_not_remove_parameter_placements():
    class BrokenMetadata:
        @property
        def createdBy(self):
            raise RuntimeError('Timeline rolled back')

        @property
        def component(self):
            raise RuntimeError('Component unavailable')

    root = component('root', 'Assembly')
    unplaced_component = component('unplaced', 'Plate')
    model_tree = ModelParameterTree(SimpleNamespace(rootComponent=root), {})
    assert model_tree.placement(BrokenMetadata()) == {}
    owner = SimpleNamespace(name='Offset plane', component=unplaced_component)
    placement = model_tree.placement(SimpleNamespace(createdBy=owner, component=root))
    assert placement['modelComponentId'] == 'unplaced'
    assert model_tree.as_dict() == {
        'components': [{'id': 'unplaced', 'parentId': None, 'name': 'Plate'}],
        'features': [
            {'id': placement['modelFeatureId'], 'componentId': 'unplaced', 'name': 'Offset plane'}
        ],
    }
