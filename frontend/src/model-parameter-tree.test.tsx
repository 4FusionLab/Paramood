// @vitest-environment jsdom
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import type { ModelParameterTree, Parameter } from './bridge';
import { ParameterList } from './parameter-list';

const modelTree: ModelParameterTree = {
  components: [
    { id: 'root', name: 'Assembly', parentId: null },
    { id: 'part-a', name: 'Part', parentId: null },
    { id: 'wheel', name: 'Wheel', parentId: 'part-a' },
    { id: 'part-b', name: 'Part', parentId: null },
  ],
  features: [
    { id: 'cut', name: 'Z Cut', componentId: 'root' },
    { id: 'sketch', name: 'A Sketch', componentId: 'root' },
    { id: 'perfora-a', name: 'Perfora', componentId: 'wheel' },
    { id: 'perfora-b', name: 'Perfora', componentId: 'wheel' },
    { id: 'part-b-sketch', name: 'A Sketch', componentId: 'part-b' },
    { id: 'unknown-component-feature', name: 'Offset', componentId: null },
  ],
};

function dimension(name: string, modelComponentId?: string, modelFeatureId?: string): Parameter {
  return {
    name,
    expression: '5 mm',
    value: 5,
    unit: 'mm',
    kind: 'model',
    modelComponentId,
    modelFeatureId,
  };
}

const renamed = { ...dimension('hole_radius', 'wheel', 'perfora-a'), favorite: true };
const parameters = [
  dimension('d1', 'root', 'sketch'),
  dimension('d2', 'root', 'cut'),
  renamed,
  dimension('d3', 'wheel', 'perfora-b'),
  dimension('d4', 'part-b', 'part-b-sketch'),
  dimension('d5', 'wheel', 'missing-feature'),
  dimension('d6', 'missing-component', 'unknown-component-feature'),
  dimension('d7'),
];

let host: HTMLDivElement;
afterEach(() => {
  if (host) act(() => render(null, host));
  document.body.innerHTML = '';
});

function mount(onEdit = vi.fn()) {
  function List() {
    const [editing, setEditing] = useState<Parameter>();
    return (
      <ParameterList
        modelTree={modelTree}
        parameters={parameters}
        onEdit={(parameter) => {
          setEditing(parameter);
          onEdit(parameter);
        }}
        onDelete={() => {}}
        editingName={editing?.name}
        editor={<input aria-label="Inline expression" />}
      />
    );
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  act(() => render(<List />, host));
}

function buttons(label: string) {
  return host.querySelectorAll<HTMLButtonElement>(`[aria-label="${label}"]`);
}

function click(label: string, index = 0) {
  act(() => buttons(label)[index].click());
}

function models() {
  return host.querySelector('.model-parameters')!;
}

it('preserves timeline order and expands equal component or feature labels independently', () => {
  mount();
  act(() => models().querySelector('button')!.click());
  click('Expand Assembly');
  expect(
    Array.from(
      models().querySelectorAll('[data-model-group="feature"] .tree-name'),
      (row) => row.textContent,
    ),
  ).toEqual(['Z Cut', 'A Sketch']);
  click('Expand Part');
  expect(buttons('Expand Part')).toHaveLength(1);
  expect(buttons('Collapse Part')).toHaveLength(1);
  click('Expand Part.Wheel');
  expect(buttons('Expand Part.Wheel.Perfora')).toHaveLength(2);
  click('Expand Part.Wheel.Perfora');
  expect(models().querySelector('[data-parameter-name="hole_radius"]')).toBeTruthy();
  expect(models().querySelector('[data-parameter-name="d3"]')).toBeNull();
  expect(buttons('Expand Part.Wheel.Perfora')).toHaveLength(1);
  click('Expand Part.Wheel.Perfora');
  expect(models().querySelector('[data-parameter-name="d3"]')).toBeTruthy();
  expect(models().querySelector('[data-parameter-group]')).toBeNull();
});

it('keeps unresolved model rows in Other and searches known and partial owner paths', () => {
  mount();
  click('Expand all groups');
  expect(models().querySelector('[data-parameter-name="d5"]')).toBeTruthy();
  expect(buttons('Collapse Part.Wheel.Other')).toHaveLength(1);
  expect(models().querySelector('[data-parameter-name="d6"]')).toBeTruthy();
  expect(buttons('Collapse Unknown component.Offset')).toHaveLength(1);
  expect(models().querySelector('[data-parameter-name="d7"]')).toBeTruthy();
  expect(buttons('Collapse Unknown component.Other')).toHaveLength(1);

  click('Show parameter search');
  const search = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  act(() => {
    search.value = 'part.wheel.perfora.hole_radius';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(host.querySelector('[role="status"]')?.textContent).toBe('1 matching parameter');
  expect(models().querySelector('[data-parameter-name="hole_radius"]')).toBeTruthy();
  expect(models().querySelector('[data-parameter-name="d3"]')).toBeNull();
});

it('keeps the inline editor attached to the selected model row through filtering', () => {
  const onEdit = vi.fn();
  mount(onEdit);
  click('Expand all groups');
  act(() =>
    models().querySelector<HTMLButtonElement>('[aria-label="Edit value hole_radius"]')!.click(),
  );
  expect(onEdit).toHaveBeenCalledWith(renamed);
  const editor = models().querySelector('input[aria-label="Inline expression"]');
  expect(editor).toBeTruthy();
  expect(host.querySelectorAll('input[aria-label="Inline expression"]')).toHaveLength(1);
  click('Show parameter search');
  const search = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  act(() => {
    search.value = 'hole_radius';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(models().querySelector('input[aria-label="Inline expression"]')).toBe(editor);
  expect(host.querySelectorAll('input[aria-label="Inline expression"]')).toHaveLength(1);
  expect(host.querySelector('[role="status"]')?.textContent).toBe('1 matching parameter');
  expect(document.activeElement).toBe(search);
});
