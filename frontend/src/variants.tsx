import { useTranslation } from './i18n';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, ChevronDown, Pencil, Plus, Search } from 'lucide-preact';
import type { ModelState, Variant } from './bridge';
import { VariantTable } from './variant-table';
import { Presence } from './presence';

type Action = 'variants.table.save' | 'variants.apply' | 'variants.free' | 'variants.delete';
type Props = {
  model: ModelState;
  disabled: boolean;
  error?: string;
  onAction: (action: Action, payload: Record<string, unknown>) => Promise<boolean>;
};
export function VariantsControl({ model, disabled, error, onAction }: Props) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [editor, setEditor] = useState<{ create: boolean; session: number } | null>(null);
  const editorSession = useRef(0);
  const [menuPosition, setMenuPosition] = useState({
    left: 12,
    top: 38,
    width: 300,
    maxHeight: 400,
  });
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const variants = model.variants || [];
  const active = variants.find((variant) => variant.id === model.activeVariantId);
  const unavailable = disabled || !!model.variantsError || !model.variantSnapshotToken;
  const tokens = { variantsToken: model.variantsToken, snapshotToken: model.variantSnapshotToken };
  function positionMenu() {
    const bounds = trigger.current?.getBoundingClientRect();
    if (!bounds) return;
    const width = Math.min(360, window.innerWidth - 24),
      top = bounds.bottom + 6;
    setMenuPosition({
      left: Math.max(12, Math.min(bounds.right - width, window.innerWidth - width - 12)),
      top,
      width,
      maxHeight: Math.max(80, window.innerHeight - top - 8),
    });
  }
  useEffect(() => {
    if (!open) return;
    positionMenu();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', positionMenu);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', positionMenu);
    };
  }, [open]);
  useEffect(() => {
    setOpen(false);
    editorSession.current++;
    setEditor(null);
  }, [model.documentId]);
  function edit(create = false) {
    setOpen(false);
    setEditor({ create, session: ++editorSession.current });
  }
  function closeEditor(session: number) {
    if (session !== editorSession.current) return;
    editorSession.current++;
    setEditor(null);
    trigger.current?.focus();
  }
  async function select(variant?: Variant) {
    if (
      await onAction(variant ? 'variants.apply' : 'variants.free', { id: variant?.id, ...tokens })
    ) {
      setOpen(false);
      trigger.current?.focus();
    }
  }
  const parameterCount = (model.variantColumns || []).filter(
    (column) => column.kind === 'parameter',
  ).length;
  const featureCount = (model.variantColumns || []).filter(
    (column) => column.kind === 'feature',
  ).length;
  const matching = variants.filter((variant) =>
    variant.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()),
  );
  return (
    <div class="variants-control" ref={root}>
      <button
        ref={trigger}
        class={`variant-trigger ${active ? 'has-variant' : ''}`}
        aria-label={t('Variants: {name}', { name: active?.name || t('Free') })}
        aria-expanded={open}
        aria-controls="variants-menu"
        disabled={unavailable}
        title={
          model.variantsError ||
          (active
            ? t('Changes in Paramood update {name} automatically', { name: active.name })
            : t('Switch or manage variants'))
        }
        onClick={() => {
          positionMenu();
          setOpen(!open);
          setFilter('');
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            positionMenu();
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              root.current?.querySelector<HTMLButtonElement>('.variant-choice')?.focus(),
            );
          }
        }}
      >
        <span>{active?.name || t('Free')}</span>
        <ChevronDown size={13} />
      </button>
      <Presence show={open}>
        {open && (
          <div
            id="variants-menu"
            class="variants-menu"
            style={menuPosition}
            aria-label={t('Variants')}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false);
                trigger.current?.focus();
              }
              if (
                ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) &&
                !(event.target instanceof HTMLInputElement)
              ) {
                event.preventDefault();
                const buttons = Array.from(
                  root.current!.querySelectorAll<HTMLButtonElement>(
                    '.variants-menu button:not(:disabled)',
                  ),
                );
                const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
                const next =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? buttons.length - 1
                      : (index + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) %
                        buttons.length;
                buttons[next]?.focus();
              }
            }}
          >
            <div class="variant-menu-heading">
              <div>
                <strong>{t('Variants')}</strong>
                <small>
                  {t(parameterCount === 1 ? '{count} parameter' : '{count} parameters', {
                    count: parameterCount,
                  })}
                  {featureCount > 0 && (
                    <>
                      {' '}
                      ·{' '}
                      {t(featureCount === 1 ? '{count} feature' : '{count} features', {
                        count: featureCount,
                      })}
                    </>
                  )}
                </small>
              </div>
              <button
                class="icon"
                aria-label={t('Edit variants')}
                title={t('Edit variants')}
                disabled={disabled}
                onClick={() => edit()}
              >
                <Pencil size={14} />
              </button>
            </div>
            {error && (
              <div class="variant-editor-error error" role="alert">
                {error}
              </div>
            )}
            <button
              class="variant-choice free-choice"
              aria-pressed={!active}
              disabled={disabled}
              onClick={() => void select()}
            >
              <span class="variant-check">{!active && <Check size={14} />}</span>
              <span>
                <strong>{t('Free')}</strong>
                <small>{t('Edit without updating a variant')}</small>
              </span>
            </button>
            {variants.length > 5 && (
              <label class="variant-search">
                <Search size={13} />
                <input
                  aria-label={t('Find variant')}
                  placeholder={t('Find variant…')}
                  value={filter}
                  onInput={(event) => setFilter(event.currentTarget.value)}
                />
              </label>
            )}
            <div class="variant-options">
              {matching.map((variant) => (
                <div class="variant-option" key={variant.id}>
                  <button
                    class="variant-choice"
                    aria-pressed={variant.id === active?.id}
                    disabled={
                      disabled ||
                      variant.parameters.some((parameter) => parameter.missing) ||
                      variant.features?.some((feature) => feature.missing)
                    }
                    onClick={() => void select(variant)}
                  >
                    <span class="variant-check">
                      {variant.id === active?.id && <Check size={14} />}
                    </span>
                    <span>
                      <strong>{variant.name}</strong>
                      {(variant.parameters.some((parameter) => parameter.missing) ||
                        variant.features?.some((feature) => feature.missing)) && (
                        <small>{t('Needs attention')}</small>
                      )}
                    </span>
                  </button>
                </div>
              ))}
              {!variants.length && (
                <p class="variants-empty">
                  {t(
                    'Save parameter values as a variant to switch between model sizes or configurations.',
                  )}
                </p>
              )}
              {!!variants.length && !matching.length && (
                <p class="variants-empty">{t('No matching variants.')}</p>
              )}
            </div>
            <button class="variant-create" disabled={disabled} onClick={() => edit(true)}>
              <Plus size={14} />
              {t('Create variant')}
            </button>
          </div>
        )}
      </Presence>
      <Presence show={!!editor}>
        {editor && (
          <VariantTable
            key={editor.session}
            model={model}
            create={editor.create}
            disabled={disabled}
            error={error}
            onClose={() => closeEditor(editor.session)}
            onSave={(payload) =>
              editor.session === editorSession.current
                ? onAction('variants.table.save', payload)
                : Promise.resolve(false)
            }
          />
        )}
      </Presence>
    </div>
  );
}
