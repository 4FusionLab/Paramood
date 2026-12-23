import { useTranslation } from './i18n';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Plus, X } from 'lucide-preact';
import { request, type ModelState, type Preview } from './bridge';
import { scopeChildDefinitions } from './child-definitions';
import { ExpressionEditor } from './editor';
import { hasAssignment } from './expression-syntax';

export function ChildParameterEditor({
  prefix,
  model,
  busy,
  onApply,
  onCancel,
}: {
  prefix: string;
  model: ModelState;
  busy: boolean;
  onApply: (documentId: string, text: string, snapshotToken: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const t = useTranslation();
  const [text, setText] = useState('');
  const currentText = useRef('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const latest = useRef({ prefix, model });
  latest.current = { prefix, model };
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function submit() {
    const id = model.documentId;
    const draft = currentText.current;
    if (!id || busy || inFlight.current || !draft.trim()) return;
    inFlight.current = true;
    setSubmitting(true);
    setError('');
    try {
      if (!hasAssignment(draft)) throw new Error(t('Expected name=expression'));
      const scoped = scopeChildDefinitions(draft, prefix);
      // The apply endpoint requires a snapshot for the exact definitions being written.
      const preview = await request<Preview>('parameters.preview', { text: scoped }, id);
      if (!mounted.current || currentText.current !== draft) return;
      if (latest.current.model.documentId !== id || latest.current.prefix !== prefix) return;
      const existing = new Set(latest.current.model.parameters.map((p) => p.name.toLowerCase()));
      const conflict = preview.items.find(
        (item) => item.status === 'Update' || existing.has(item.name.toLowerCase()),
      );
      if (conflict) throw new Error(t('{name} already exists.', { name: conflict.name }));
      if (!preview.valid || !preview.snapshotToken)
        throw new Error(
          preview.items.find((item) => item.message)?.message || t('Invalid definitions.'),
        );
      const created = await onApply(id, scoped, preview.snapshotToken);
      if (!mounted.current) return;
      if (created) onCancel();
      else setError(t('Fusion is busy or the active document changed. Press Enter to try again.'));
    } catch (e) {
      if (mounted.current) setError(t(e instanceof Error ? e.message : String(e)));
    } finally {
      inFlight.current = false;
      if (mounted.current) setSubmitting(false);
    }
  }

  return (
    <div class="tree-children child-parameter-editor" aria-busy={submitting}>
      <div class="child-parameter-input">
        <Plus size={14} aria-hidden="true" />
        <ExpressionEditor
          autoFocus
          batch
          inline
          enterSubmits
          floatingTooltips
          label={t('New parameter under {name}', { name: prefix })}
          hint="name=3"
          parameters={model.parameters}
          value={text}
          disabled={busy || submitting}
          onChange={(value) => {
            currentText.current = value;
            setText(value);
            setError('');
          }}
          onSubmit={() => void submit()}
          onCancel={() => !busy && !inFlight.current && onCancel()}
        />
        <button
          class="icon"
          aria-label={t('Cancel nested parameter creation')}
          title={t('Cancel')}
          disabled={busy || submitting}
          onClick={onCancel}
        >
          <X size={14} />
        </button>
      </div>
      {error && (
        <div class="error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
