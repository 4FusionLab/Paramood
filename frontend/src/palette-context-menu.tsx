import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Translate } from './i18n';

type Action = 'cut' | 'copy' | 'paste' | 'selectAll';
const labels = {
  cut: 'Cut',
  copy: 'Copy',
  paste: 'Paste',
  selectAll: 'Select all',
} as const;

export function usePaletteContextMenu(t: Translate, report: (message: string) => void) {
  const [context, setContext] = useState<{
    editor: HTMLElement;
    actions: Action[];
    keyboard: boolean;
    x: number;
    y: number;
  }>();
  const menu = useRef<HTMLDivElement>(null);

  function open(event: MouseEvent) {
    if (event.defaultPrevented || (event.shiftKey && event.button === 2)) return;
    event.preventDefault();
    const editor =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(
            'textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]',
          )
        : null;
    if (!editor || editor.matches(':disabled, [readonly], [aria-readonly="true"]')) return;
    const range = document.getSelection();
    const selected =
      editor instanceof HTMLInputElement || editor instanceof HTMLTextAreaElement
        ? editor.selectionStart !== editor.selectionEnd
        : !!range && !range.isCollapsed && editor.contains(range.anchorNode);
    const actions: Action[] = selected ? ['cut', 'copy'] : [];
    if (document.queryCommandEnabled?.('paste')) actions.push('paste');
    actions.push('selectAll');
    const bounds = editor.getBoundingClientRect();
    const { clientX, clientY } = event;
    setContext({
      editor,
      actions,
      keyboard: event.button !== 2,
      x: clientX || bounds.left,
      y: clientY || bounds.bottom,
    });
  }

  useLayoutEffect(() => {
    if (!context || !menu.current) return;
    const element = menu.current;
    const bounds = element.getBoundingClientRect();
    element.style.left = `${Math.max(4, Math.min(context.x, innerWidth - bounds.width - 4))}px`;
    element.style.top = `${Math.max(4, Math.min(context.y, innerHeight - bounds.height - 4))}px`;
    if (context.keyboard) element.querySelector('button')?.focus({ preventScroll: true });
    const close = () => setContext(undefined);
    const outside = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) close();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
        context.editor.focus({ preventScroll: true });
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        const buttons = Array.from(element.querySelectorAll('button'));
        const current = buttons.findIndex((button) => button === document.activeElement);
        const last = buttons.length - 1;
        const next =
          event.key === 'Home' || (event.key === 'ArrowDown' && current === last)
            ? 0
            : event.key === 'End' || (event.key === 'ArrowUp' && current <= 0)
              ? last
              : current + (event.key === 'ArrowDown' ? 1 : -1);
        buttons[next]?.focus({ preventScroll: true });
      } else if (event.key === 'Tab') {
        close();
      }
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('blur', close);
    };
  }, [context]);

  return {
    open,
    element: context && (
      <div ref={menu} class="palette-edit-menu" role="menu" aria-label={t('Text editing')}>
        {context.actions.map((action) => (
          <button
            key={action}
            role="menuitem"
            type="button"
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              context.editor.focus({ preventScroll: true });
              if (!document.execCommand?.(action)) {
                report(t('Use the keyboard shortcut or Shift + right-click for the system menu.'));
              }
              setContext(undefined);
            }}
          >
            {t(labels[action])}
          </button>
        ))}
      </div>
    ),
  };
}
