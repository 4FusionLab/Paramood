import type { ModelParameterTree, Parameter } from './bridge';
import type { ParameterNode } from './parameter-tree';

type Node = ParameterNode<Parameter>;

/** Components and features use their bridge IDs. Display names can repeat or change. */
export function modelParameterTree(parameters: Parameter[], structure: ModelParameterTree): Node {
  const root: Node = { children: new Map() };
  const components = new Map(structure.components.map((component) => [component.id, component]));
  const componentNodes = new Map<string, Node>();
  const visiting = new Set<string>();

  function componentNode(id: string): Node | undefined {
    const existing = componentNodes.get(id);
    if (existing) return existing;
    const component = components.get(id);
    if (!component || visiting.has(id)) return undefined;
    visiting.add(id);
    const parent = component.parentId && componentNode(component.parentId);
    visiting.delete(id);
    const key = JSON.stringify(['model', id]);
    const node: Node = {
      children: new Map(),
      modelGroup: { kind: 'component', key, name: component.name },
    };
    (parent || root).children.set(key, node);
    componentNodes.set(id, node);
    return node;
  }

  for (const component of structure.components) componentNode(component.id);

  const unassigned: Node = {
    children: new Map(),
    modelGroup: {
      kind: 'component',
      name: 'Unknown component',
      key: JSON.stringify(['model', null]),
    },
  };
  root.children.set(unassigned.modelGroup!.key, unassigned);
  const knownFeatures = new Set(structure.features.map((feature) => feature.id));
  const byFeature = new Map<string, Parameter[]>();
  const withoutFeature: Parameter[] = [];
  for (const parameter of parameters) {
    if (!parameter.modelFeatureId || !knownFeatures.has(parameter.modelFeatureId)) {
      withoutFeature.push(parameter);
      continue;
    }
    let rows = byFeature.get(parameter.modelFeatureId);
    if (!rows) {
      rows = [];
      byFeature.set(parameter.modelFeatureId, rows);
    }
    rows.push(parameter);
  }

  function addParameter(parameter: Parameter, feature?: ModelParameterTree['features'][number]) {
    const component =
      componentNodes.get(feature?.componentId ?? '') ??
      componentNodes.get(parameter.modelComponentId ?? '') ??
      unassigned;
    const key = JSON.stringify([component.modelGroup!.key, feature?.id ?? null]);
    let group = component.children.get(key);
    if (!group) {
      group = {
        children: new Map(),
        modelGroup: { kind: 'feature', key, name: feature?.name || 'Other' },
      };
      component.children.set(key, group);
    }
    group.children.set(parameter.name, {
      parameter,
      children: new Map(),
    });
  }

  // The bridge sends the known owners in timeline order. Unresolved owners follow them.
  for (const feature of structure.features) {
    for (const parameter of byFeature.get(feature.id) ?? []) addParameter(parameter, feature);
  }
  for (const parameter of withoutFeature) addParameter(parameter);

  function removeEmptyComponents(node: Node) {
    for (const [key, child] of node.children) {
      if (child.modelGroup?.kind !== 'component') continue;
      removeEmptyComponents(child);
      if (!child.children.size) node.children.delete(key);
    }
  }
  removeEmptyComponents(root);
  return root;
}
