// @vitest-environment jsdom
import { EditorView } from '@codemirror/view';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import type { ModelState, Parameter, Preview } from './bridge';
import { scopeChildDefinitions } from './child-definitions';
import { App } from './main';
import { ParameterList } from './parameter-list';

let host: HTMLDivElement | undefined;
afterEach(() => {
  if (host) act(() => render(null, host!));
  host?.remove();
  host = undefined;
  delete window.adsk;
});

it('qualifies batch targets and local references while preserving text, units and functions', () => {
  const text = `name=3";label="name=3; a=4";\n a=if(name>2 in; name; gap); a+=1 in;`;
  expect(scopeChildDefinitions(text, 'box_gap')).toBe(
    `box_gap_name=3";box_gap_label="name=3; a=4";\n box_gap_a=if(box_gap_name>2 in; box_gap_name; gap); box_gap_a+=1 in;`,
  );
  expect(() => scopeChildDefinitions('bad__name=3', 'gap')).toThrow('nonempty name segments');
});

it('allows nested creation for named parameters and keeps Model parameters editable without it', () => {
  const named: Parameter = { name: 'gap', kind: 'user', expression: '3 mm', value: 3, unit: 'mm' };
  const dimension: Parameter = {
    name: 'd9',
    kind: 'model',
    expression: '20 mm',
    value: 20,
    unit: 'mm',
    modelComponentId: 'hand',
    modelFeatureId: 'sketch',
  };
  const onEdit = vi.fn();
  const renderChildEditor = vi.fn((prefix: string) => <div>New parameter under {prefix}</div>);
  const root = document.createElement('div');
  host = root;
  document.body.appendChild(root);
  act(() =>
    render(
      <ParameterList
        parameters={[named, dimension]}
        modelTree={{
          components: [{ id: 'hand', parentId: null, name: 'Hand' }],
          features: [{ id: 'sketch', componentId: 'hand', name: 'Sketch1' }],
        }}
        onEdit={onEdit}
        onDelete={() => {}}
        renderChildEditor={renderChildEditor}
      />,
      root,
    ),
  );
  const click = (selector: string) => {
    const button = root.querySelector<HTMLButtonElement>(selector);
    expect(button).not.toBeNull();
    act(() => button!.click());
  };
  click('.model-parameters > button');
  click('[data-model-group="component"] > .tree-toggle');
  click('[data-model-group="feature"] > .tree-toggle');

  const row = root.querySelector('[data-parameter-name="d9"]');
  expect(row).not.toBeNull();
  expect(root.querySelector('.model-parameters .parameter-add-child')).toBeNull();
  expect(row?.closest('[data-parameter-group]')).toBeNull();
  click('[data-parameter-name="d9"] .tree-value');
  expect(onEdit).toHaveBeenCalledWith(dimension);
  expect(renderChildEditor).not.toHaveBeenCalled();

  click('[data-parameter-name="gap"] .parameter-add-child');
  expect(renderChildEditor).toHaveBeenCalledWith('gap', expect.any(Function));
  expect(root.textContent).toContain('New parameter under gap');
});

it('opens a focused child row, creates the batch through the bridge and protects conflicts', async () => {
  Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect ??= () => new DOMRect();
  const parameter = (name: string, value: number): Parameter => ({
    name,
    expression: String(value),
    value,
    unit: '',
    kind: 'user',
  });
  const model: ModelState = {
    documentId: 'test-document',
    parameters: [{ ...parameter('gap', 3), linked: true }, parameter('gap_inner_seed', 2)],
  };
  const childNames = ['gap_name', 'gap_a'];
  const applies: unknown[] = [];
  const validations: (() => void)[] = [];
  window.adsk = {
    fusionSendData: (_, raw) => {
      const { action, requestId, payload } = JSON.parse(raw);
      const respond = (data: unknown) =>
        window.fusionJavaScriptHandler!.handle(
          'response',
          JSON.stringify({ requestId, ok: true, documentId: model.documentId, data }),
        );
      let data;
      if (action === 'state.get') data = model;
      if (action === 'parameters.preview') {
        const fresh = payload.text === 'gap_later=7;';
        if (!fresh) expect(payload.text).toBe('gap_name=4;gap_a=5;');
        validations.push(() =>
          respond({
            valid: true,
            snapshotToken: 'batch-snapshot',
            items: (fresh ? ['gap_later'] : childNames).map((name, i) => ({
              ...parameter(name, i + 4),
              status: applies.length && !fresh ? 'Update' : 'New',
            })),
          } satisfies Preview),
        );
        return;
      }
      if (action === 'parameters.apply') {
        applies.push(payload);
        model.parameters.push(...childNames.map((name, i) => parameter(name, i + 4)));
        data = { created: childNames, updated: [] };
      }
      respond(data);
    },
  };
  const root = document.createElement('div');
  host = root;
  document.body.appendChild(root);
  const click = (label: string) => {
    const button = root.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
    act(() => {
      button.focus();
      button.click();
    });
  };
  const child = () => root.querySelector<HTMLElement>('[aria-label="New parameter under gap"]');
  const enter = () =>
    act(() => {
      child()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
  const typeBatch = (text = 'name=4;a=5;') => {
    const editor = EditorView.findFromDOM(child()!)!;
    act(() => editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text } }));
  };
  act(() => render(<App />, root));
  await vi.waitFor(() => expect(root.querySelector('.parameter-add-child')).not.toBeNull());
  click('Add parameter under gap');
  await vi.waitFor(() => {
    expect(child()).not.toBeNull();
    expect(document.activeElement).toBe(child());
  });
  typeBatch();
  enter();
  enter();
  expect(validations).toHaveLength(1);
  expect(applies).toHaveLength(0);
  expect(root.querySelector('.child-parameter-editor .preview')).toBeNull();
  expect(root.querySelector('.child-parameter-editor .primary')).toBeNull();
  act(() => validations[0]());
  await vi.waitFor(() =>
    expect(root.querySelector('[data-parameter-name="gap_a"]')).not.toBeNull(),
  );
  expect(child()).toBeNull();
  expect(applies).toEqual([{ text: 'gap_name=4;gap_a=5;', snapshotToken: 'batch-snapshot' }]);

  click('Add parameter under gap.inner');
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'New parameter under gap_inner',
    ),
  );
  act(() => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
  });
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Add parameter under gap.inner');

  click('Add parameter under gap');
  await vi.waitFor(() => expect(child()).not.toBeNull());
  typeBatch();
  enter();
  await vi.waitFor(() => expect(validations).toHaveLength(2));
  act(() => validations[1]());
  await vi.waitFor(() => expect(root.textContent).toContain('gap_name already exists.'));
  expect(applies).toHaveLength(1);

  typeBatch('later=7;');
  enter();
  await vi.waitFor(() => expect(validations).toHaveLength(3));
  click('Add parameter under gap.inner');
  await act(async () => validations[2]());
  expect(applies).toHaveLength(1);
  expect(child()).toBeNull();
});
