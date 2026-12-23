// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { App } from './main';
import { palettePreferencesKey } from './palette-preferences';

let host: HTMLDivElement;

afterEach(() => {
  act(() => render(null, host));
  host.remove();
  delete window.adsk;
  localStorage.removeItem(palettePreferencesKey);
  window.location.hash = '';
});

function mount(hash = '#parameters') {
  window.location.hash = hash;
  let documentId = 'original';
  const pending = new Map<string, (text: string) => void>();
  window.adsk = {
    fusionSendData: (_, raw) => {
      const request = JSON.parse(raw);
      const responseDocument = documentId;
      const respond = (data: unknown) =>
        window.fusionJavaScriptHandler!.handle(
          'response',
          JSON.stringify({
            requestId: request.requestId,
            ok: true,
            documentId: responseDocument,
            data,
          }),
        );
      if (request.action === 'selection.status.get') {
        expect(request.documentId).toBe(documentId);
        pending.set(documentId, (text) => respond({ text }));
      } else {
        respond({ documentId, documentName: documentId, parameters: [], items: [] });
      }
    },
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  act(() => render(<App />, host));
  return {
    pending,
    changeDocument(id: string) {
      documentId = id;
      window.fusionJavaScriptHandler!.handle('state.changed', '{}');
    },
    push(text: string, id = documentId) {
      return window.fusionJavaScriptHandler!.handle(
        'selection.status',
        JSON.stringify({ text, documentId: id }),
      );
    },
  };
}

function statusBar() {
  return host.querySelector('main > footer.selection-status');
}
function statusText() {
  return statusBar()?.querySelector('[aria-label="Fusion selection"]');
}
function copyButton() {
  return statusBar()?.querySelector<HTMLButtonElement>('[aria-label="Copy selection value"]');
}

it.each([
  ['system', true],
  ['none', false],
] as const)('leaves its own status out of the %s mode', async (statusBarMode, hasReserve) => {
  localStorage.setItem(palettePreferencesKey, JSON.stringify({ statusBar: statusBarMode }));
  const { pending } = mount();
  await vi.waitFor(() => expect(host.textContent).toContain('original'));
  expect(statusBar()).toBeNull();
  expect(!!host.querySelector('main > .system-status-reserve')).toBe(hasReserve);
  expect(pending.size).toBe(0);
});

it('shows Fusion’s selection text at the bottom of the main palette and clears it on deselection', async () => {
  const { pending, push } = mount();
  await vi.waitFor(() => expect(pending.has('original')).toBe(true));
  await act(async () => pending.get('original')!('1 Face | Area : 4354.918 mm^2'));
  expect(host.querySelector('main')?.lastElementChild).toBe(statusBar());
  await vi.waitFor(() => expect(statusText()?.textContent).toBe('1 Face | Area : 4354.918 mm^2'));
  expect(statusBar()?.hasAttribute('data-has-selection')).toBe(true);
  act(() => {
    expect(push('2 selections')).toBe('OK');
  });
  expect(statusText()?.textContent).toBe('2 selections');
  act(() => {
    expect(push('1 Face | Full Angle : 90.0 deg')).toBe('OK');
  });
  expect(statusText()?.textContent).toBe('1 Face | Full Angle : 90.0 deg');
  act(() => {
    expect(push('<b>literal</b>')).toBe('OK');
  });
  expect(statusText()?.textContent).toBe('<b>literal</b>');
  expect(statusText()?.children).toHaveLength(0);
  act(() => {
    expect(push('')).toBe('OK');
  });
  expect(statusText()?.textContent).toBe('');
  expect(statusBar()?.hasAttribute('data-has-selection')).toBe(false);
});

it('keeps a newer event over the initial response and drops previous-document updates', async () => {
  const { pending, push, changeDocument } = mount();
  await vi.waitFor(() => expect(pending.has('original')).toBe(true));
  act(() => {
    push('2 selections');
  });
  await act(async () => pending.get('original')!('1 Face'));
  expect(statusText()?.textContent).toBe('2 selections');

  await act(async () => changeDocument('next'));
  await vi.waitFor(() => expect(pending.has('next')).toBe(true));
  expect(statusText()?.textContent).toBe('');
  await act(async () => pending.get('next')!('1 Face | Full Angle : 90.0 deg'));
  await vi.waitFor(() => expect(statusText()?.textContent).toBe('1 Face | Full Angle : 90.0 deg'));
  act(() => {
    push('2 selections', 'original');
  });
  expect(statusText()?.textContent).toBe('1 Face | Full Angle : 90.0 deg');
});

it.each([
  ['1 Face | Area : 4354.918 mm^2', '4354.918 mm^2', true, 'Copied to clipboard.'],
  ['1 Face | Full Angle : 90.0 deg', '90.0 deg', true, 'Copied to clipboard.'],
  ['1 Face | Radius : 20.00 mm', '20.00 mm', true, 'Copied to clipboard.'],
  ['2 selections', '2', true, 'Copied to clipboard.'],
  ['1 Face | Aire : 4\u202f354,918 mm²', '4\u202f354,918 mm²', true, 'Copied to clipboard.'],
  ['1 Face | Area : 4354.918 mm^2', '4354.918 mm^2', false, 'Copy failed.'],
])(
  'copies the value from "%s" and reports the clipboard result',
  async (text, value, copied, feedback) => {
    const { pending, push } = mount();
    await vi.waitFor(() => expect(pending.has('original')).toBe(true));
    await act(async () => pending.get('original')!(text));
    await vi.waitFor(() => expect(statusText()?.textContent).toBe(text));
    const clipboard = vi.fn(() => {
      expect((document.activeElement as HTMLTextAreaElement).value).toBe(value);
      return copied;
    });
    Object.defineProperty(document, 'execCommand', { configurable: true, value: clipboard });
    try {
      act(() => copyButton()!.click());
      expect(clipboard).toHaveBeenCalledExactlyOnceWith('copy');
      await vi.waitFor(() =>
        expect(statusBar()?.querySelector('.sr-only')?.textContent).toBe(feedback),
      );
      expect(statusText()?.textContent).toBe(text);
      act(() => {
        push('');
      });
      expect(copyButton()).toBeNull();
    } finally {
      Reflect.deleteProperty(document, 'execCommand');
    }
  },
);

it('preserves status text without offering to copy an uncertain value', async () => {
  const { pending, push } = mount();
  await vi.waitFor(() => expect(pending.has('original')).toBe(true));
  await act(async () => pending.get('original')!('2 selections'));
  await vi.waitFor(() => expect(copyButton()).toBeTruthy());
  for (const text of [
    '1 Face',
    '1 Face | Area : Unavailable',
    '1 Face | Area : 120 mm^2 | Full Angle : 90 deg',
    '1 Face | Area : 120 mm^2, 90 deg',
  ]) {
    act(() => {
      push(text);
    });
    expect(statusText()?.textContent).toBe(text);
    expect(copyButton()).toBeNull();
  }
});

it('leaves the cleanup palette without a selection status bar', async () => {
  const { pending } = mount('#cleanup');
  await vi.waitFor(() => expect(host.textContent).toContain('original'));
  expect(statusBar()).toBeNull();
  expect(pending.size).toBe(0);
});
