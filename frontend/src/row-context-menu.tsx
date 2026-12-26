import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

export function useRowContextMenu<T>(label: string) {
  const [context, setContext] = useState<{
    target: T;
    origin: HTMLElement;
    x: number;
    y: number;
  }>();
  const menu = useRef<HTMLDivElement>(null);
  const close = () => setContext(undefined);

  function open(event: MouseEvent, row: HTMLElement, target: T) {
    if (event.defaultPrevented || (event.shiftKey && event.button === 2)) return;
    if (
      event.target instanceof Element &&
      event.target.closest('input, textarea, [contenteditable]')
    )
      return;
    event.preventDefault();
    const bounds = row.getBoundingClientRect();
    const origin =
      event.target instanceof HTMLElement && event.target.matches('button:not(:disabled)')
        ? event.target
        : (row.querySelector<HTMLElement>('button:not(:disabled)') ?? row);
    setContext({
      target,
      origin,
      x: event.clientX || bounds.left,
      y: event.clientY || bounds.bottom,
    });
  }

  function select(action: () => void) {
    close();
    context?.origin.focus({ preventScroll: true });
    action();
  }

  useLayoutEffect(() => {
    if (!context || !menu.current) return;
    const element = menu.current;
    const bounds = element.getBoundingClientRect();
    element.style.left = `${Math.max(4, Math.min(context.x, innerWidth - bounds.width - 4))}px`;
    element.style.top = `${Math.max(4, Math.min(context.y, innerHeight - bounds.height - 4))}px`;
    const buttons = Array.from(
      element.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    );
    buttons[0]?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) close();
    };
    const scroll = (event: Event) => {
      if (!(event.target instanceof Node) || !element.contains(event.target)) close();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
        context.origin.focus({ preventScroll: true });
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && buttons.length) {
        event.preventDefault();
        const index = buttons.findIndex((button) => button === document.activeElement);
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? buttons.length - 1
              : (index + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length;
        buttons[next].focus();
      } else if (event.key === 'Tab') close();
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
    };
  }, [context]);

  function render(items: (target: T) => ComponentChildren) {
    return (
      context && (
        <div ref={menu} class="row-context-menu" role="menu" aria-label={label}>
          {items(context.target)}
        </div>
      )
    );
  }

  return { open, close, select, render };
}
