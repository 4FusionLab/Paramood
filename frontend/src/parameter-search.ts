import type { Parameter } from './bridge';
import type { ParameterNode } from './parameter-tree';

const folded = (value: string) => value.normalize('NFC').toLocaleLowerCase();

export function parameterMatches(parameter: Parameter, query: string): boolean {
  const needle = folded(query.trim());
  return [
    parameter.name,
    parameter.name.replaceAll('_', '.'),
    parameter.expression,
    parameter.comment || '',
  ].some((value) => folded(value).includes(needle));
}

/** Keep matching parameters and their ancestors, without unrelated parent values. */
export function searchParameterTree(
  root: ParameterNode<Parameter>,
  query: string,
  matches?: Set<Parameter>,
): ParameterNode<Parameter> {
  const needle = folded(query.trim());
  if (!needle) return root;
  function visit(node: ParameterNode<Parameter>, parentPath: string): ParameterNode<Parameter> {
    const label = node.modelGroup?.name;
    const path = label ? `${parentPath ? `${parentPath}.` : ''}${label}` : parentPath;
    const children = new Map<string, ParameterNode<Parameter>>();
    for (const [name, child] of node.children) {
      const result = visit(child, path);
      if (result.parameter || result.children.size) children.set(name, result);
    }
    const parameter =
      node.parameter &&
      (parameterMatches(node.parameter, query) ||
        (!!path &&
          [node.parameter.name, node.parameter.name.replaceAll('_', '.')].some((name) =>
            folded(`${path}.${name}`).includes(needle),
          )))
        ? node.parameter
        : undefined;
    if (parameter) matches?.add(parameter);
    return {
      ...node,
      children,
      isGroup: node.isGroup ?? node.children.size > 0,
      parameter,
    };
  }
  return visit(root, '');
}

/** Capture nested palette scrolling and the document scroller before filtering shrinks them. */
export function captureTreeScroll(root: HTMLElement | null): () => void {
  const positions: { element: Element; top: number; left: number }[] = [];
  let element: Element | null = root;
  while (element) {
    positions.push({ element, top: element.scrollTop, left: element.scrollLeft });
    element = element.parentElement;
  }
  if (
    document.scrollingElement &&
    !positions.some((p) => p.element === document.scrollingElement)
  ) {
    element = document.scrollingElement;
    positions.push({ element, top: element.scrollTop, left: element.scrollLeft });
  }
  return () =>
    positions.forEach(({ element, top, left }) => {
      element.scrollTop = top;
      element.scrollLeft = left;
    });
}
