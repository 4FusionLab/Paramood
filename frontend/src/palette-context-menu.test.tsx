// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { usePaletteContextMenu } from './palette-context-menu';

const host = document.createElement('div');
const identity = (label: string) => label;

function Fixture({ report }: { report: (message: string) => void }) {
  const menu = usePaletteContextMenu(identity, report);
  return (
    <main onContextMenu={menu.open}>
      <textarea defaultValue="width = 15 mm" />
      <p>Background</p>
      <button onContextMenu={(event) => event.preventDefault()}>Parameter row</button>
      {menu.element}
    </main>
  );
}

function contextMenu(target: HTMLElement, shiftKey = false) {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    button: 2,
    shiftKey,
  });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

afterEach(() => {
  act(() => render(null, host));
  host.remove();
  Reflect.deleteProperty(document, 'execCommand');
  Reflect.deleteProperty(document, 'queryCommandEnabled');
});

it('keeps the native modifier and existing parameter actions, and suppresses background menus', () => {
  document.body.appendChild(host);
  act(() => render(<Fixture report={vi.fn()} />, host));
  expect(contextMenu(host.querySelector('p')!).defaultPrevented).toBe(true);
  expect(contextMenu(host.querySelector('textarea')!, true).defaultPrevented).toBe(false);
  expect(contextMenu(host.querySelector('main > button')!).defaultPrevented).toBe(true);
  expect(host.querySelector('[role="menu"]')).toBeNull();
});

it('dispatches editing commands to the original selection and only offers available paste', () => {
  document.body.appendChild(host);
  const report = vi.fn();
  const commandAvailable = vi.fn(() => false);
  const exec = vi.fn(() => true);
  Object.defineProperty(document, 'queryCommandEnabled', {
    configurable: true,
    value: commandAvailable,
  });
  Object.defineProperty(document, 'execCommand', { configurable: true, value: exec });
  act(() => render(<Fixture report={report} />, host));
  const input = host.querySelector('textarea')!;
  input.focus();
  input.setSelectionRange(0, 5);
  expect(contextMenu(input).defaultPrevented).toBe(true);
  const menu = host.querySelector('[role="menu"]')!;
  expect(Array.from(menu.querySelectorAll('button'), (item) => item.textContent)).toEqual([
    'Cut',
    'Copy',
    'Select all',
  ]);
  act(() => menu.querySelectorAll('button')[1].click());
  expect(exec).toHaveBeenCalledWith('copy');
  expect(document.activeElement).toBe(input);
  expect(host.querySelector('[role="menu"]')).toBeNull();
  expect(report).not.toHaveBeenCalled();

  commandAvailable.mockReturnValue(true);
  contextMenu(input);
  const paste = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')).find(
    (item) => item.textContent === 'Paste',
  );
  expect(paste).toBeDefined();
  act(() => paste!.click());
  expect(exec).toHaveBeenCalledWith('paste');
});
