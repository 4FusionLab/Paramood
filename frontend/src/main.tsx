import { parameterGroupMembers } from './parameter-tree';
import { keptDependencyOwner, updateCleanupSelection } from './cleanup-selection';
import { incompleteExpression } from '../../src/expression-language';
import { render, type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Calculator, Copy, History, ListTree, PanelBottom, X } from 'lucide-preact';
import { ParameterList, expressionWithoutUnit } from './parameter-list';
import { ExpressionEditor } from './editor';
import { prepareInlineEdit } from './inline-edit';
import {
  onStateChanged,
  onParametersPrefill,
  request,
  type Calculation,
  type ApplyResult,
  type CleanupItem,
  type ModelState,
  type Preview,
  type Prefill,
  type Parameter,
} from './bridge';
import './style.css';
import { canApplyPreview } from './guards';
import { VariantsControl } from './variants';
import { copyText } from './clipboard';
import { hasAssignment } from './expression-syntax';
import { Notice } from './notice';
import { Presence } from './presence';
import { useChangeMotion, valueHighlight } from './motion';

function Section({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section aria-label={title}>
      <div class="section-body">{children}</div>
    </section>
  );
}
function message(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}
function previewValue(value: string | number | undefined): string | number {
  // Suppress binary conversion noise without changing the value sent back to Fusion.
  return typeof value === 'number' ? Number(value.toPrecision(15)) : (value ?? '');
}
export function App() {
  const [model, setModel] = useState<ModelState | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [problem, setProblem] = useState(''),
    [refreshProblem, setRefreshProblem] = useState(''),
    [notice, setNotice] = useState('');
  const [text, setText] = useState(''),
    [preview, setPreview] = useState<Preview | null>(null),
    [previewError, setPreviewError] = useState(''),
    [previewReady, setPreviewReady] = useState(false),
    [previewText, setPreviewText] = useState(''),
    [previewDoc, setPreviewDoc] = useState(''),
    [previewRevision, setPreviewRevision] = useState(0);
  const [view, setView] = useState<'editor' | 'list' | 'hybrid'>('hybrid');
  const [createdParameters, setCreatedParameters] = useState<string[]>();
  const [feedbackDismissed, setFeedbackDismissed] = useState(false);
  const [noticeVersion, setNoticeVersion] = useState(0);
  function showNotice(value: string) {
    setNotice(value);
    setNoticeVersion((version) => version + 1);
  }
  useEffect(() => setFeedbackDismissed(false), [text]);
  const [editing, setEditing] = useState<Parameter | null>(null);
  const [editText, setEditText] = useState('');
  const [editError, setEditError] = useState('');
  const editGeneration = useRef(0);
  const expression = text;
  const assignment = hasAssignment(text);
  const [result, setResult] = useState<Calculation | null>(null),
    [calcError, setCalcError] = useState('');
  const resultFeedback = useChangeMotion(result?.formatted ?? '', valueHighlight, 500);
  const [history, setHistory] = useState<string[]>([]),
    [showHistory, setShowHistory] = useState(false);
  const mode = window.location.hash === '#cleanup' ? 'cleanup' : 'parameters';
  const [cleanup, setCleanup] = useState<CleanupItem[] | null>(null),
    [cleanupSnapshot, setCleanupSnapshot] = useState(''),
    [filter, setFilter] = useState(''),
    [confirm, setConfirm] = useState(false),
    [incomingPrefill, setIncomingPrefill] = useState<Prefill | null>(null),
    [confirmPrefill, setConfirmPrefill] = useState<Prefill | null>(null);
  const generation = useRef(0),
    focusGeneration = useRef(0),
    previewGen = useRef(0),
    calcGen = useRef(0),
    doc = useRef<string | null>(null),
    lastDocument = useRef<string | null>(null),
    busyRef = useRef(false),
    textRef = useRef(text),
    historyRef = useRef(history),
    drafts = useRef(new Map<string, { text: string; history: string[] }>()),
    refreshFlight = useRef<Promise<void> | null>(null),
    seenPrefills = useRef(new Set<string>());
  const modelRef = useRef(model);
  modelRef.current = model;
  textRef.current = text;
  historyRef.current = history;
  const available = !!model?.documentId && !model.isDirect && !loading;
  async function refreshNow() {
    const gen = ++generation.current;
    ++focusGeneration.current;
    ++previewGen.current;
    ++calcGen.current;
    doc.current = null;
    setLoading(true);
    setModel(null);
    ++editGeneration.current;
    setEditing(null);
    setPreview(null);
    setResult(null);
    setCleanup(null);
    setCleanupSnapshot('');
    setConfirm(false);
    setConfirmPrefill(null);
    try {
      const next = await request<ModelState>('state.get');
      if (gen !== generation.current) return;
      const draftId = next.draftId || next.documentId;
      if (lastDocument.current !== draftId) {
        setProblem('');
        setCreatedParameters(undefined);
        if (lastDocument.current) {
          drafts.current.set(lastDocument.current, {
            text: textRef.current,
            history: historyRef.current,
          });
        }
        const saved = draftId ? drafts.current.get(draftId) : undefined;
        setText(saved?.text || '');
        setHistory(saved?.history || []);
        setConfirmPrefill(null);
      }
      setRefreshProblem('');
      lastDocument.current = draftId;
      doc.current = next.documentId;
      setModel(next);
    } catch (e) {
      if (gen === generation.current) setRefreshProblem(message(e));
    } finally {
      if (gen === generation.current) setLoading(false);
    }
  }
  function refresh() {
    const operation = refreshNow();
    refreshFlight.current = operation;
    void operation.finally(() => {
      if (refreshFlight.current === operation) refreshFlight.current = null;
    });
    return operation;
  }
  async function refreshOnFocus(allowBusy = false) {
    const id = doc.current;
    if (!id || (!allowBusy && busyRef.current) || refreshFlight.current) return;
    const gen = generation.current;
    const focusGen = ++focusGeneration.current;
    try {
      const next = await request<ModelState>('state.get');
      if (gen !== generation.current || focusGen !== focusGeneration.current || doc.current !== id)
        return;
      const current = modelRef.current;
      if (
        !current ||
        next.documentId !== id ||
        (next.draftId || next.documentId) !== (current.draftId || current.documentId)
      ) {
        await refresh();
        return;
      }
      if (JSON.stringify(current) !== JSON.stringify(next)) {
        ++previewGen.current;
        ++calcGen.current;
        setPreviewReady(false);
        setResult(null);
        setCleanup(null);
        setCleanupSnapshot('');
        setConfirm(false);
        ++editGeneration.current;
        setEditing(null);
        setModel(next);
      }
    } catch {
      if (gen === generation.current && focusGen === focusGeneration.current && doc.current === id)
        await refresh();
    }
  }
  useEffect(
    () =>
      onParametersPrefill((incoming) => {
        if (mode === 'parameters') setIncomingPrefill(incoming);
      }),
    [mode],
  );
  useEffect(() => {
    if (!incomingPrefill || loading || !model?.documentId) return;
    setIncomingPrefill(null);
    if (incomingPrefill.documentId !== model.documentId || doc.current !== model.documentId) return;
    void request(
      'parameters.prefill.ack',
      { prefillId: incomingPrefill.prefillId },
      model.documentId,
    ).catch(() => {});
    if (seenPrefills.current.has(incomingPrefill.prefillId)) return;
    seenPrefills.current.add(incomingPrefill.prefillId);
    if (textRef.current.trim()) setConfirmPrefill(incomingPrefill);
    else setText(incomingPrefill.text);
  }, [incomingPrefill, loading, model]);
  useEffect(() => {
    void refresh();
    return onStateChanged(() => {
      if (!doc.current || refreshFlight.current) void refresh();
      else void refreshOnFocus(true);
    });
  }, []);
  useEffect(() => {
    const gen = ++previewGen.current;
    setPreviewReady(false);
    if (!available || !text.trim() || !assignment || !model?.documentId) {
      setPreview(null);
      setPreviewError('');
      return;
    }
    if (
      incompleteExpression(
        text,
        model.parameters.flatMap((p) => [p.name, p.name.replace(/_/g, '.')]),
      )
    )
      return;
    const id = model.documentId;
    const timer = window.setTimeout(() => {
      void request<Preview>('parameters.preview', { text }, id)
        .then((data) => {
          if (gen === previewGen.current && doc.current === id) {
            setPreviewText(text);
            setPreviewDoc(id);
            setPreview(data);
            setPreviewError('');
            setPreviewReady(true);
          }
        })
        .catch((e) => {
          if (gen === previewGen.current && doc.current === id) {
            setPreview(null);
            setPreviewError(message(e));
            setPreviewReady(true);
          }
        });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text, model, loading, previewRevision]);
  useEffect(() => {
    const gen = ++calcGen.current;
    setResult(null);
    setCalcError('');
    if (
      !available ||
      !expression.trim() ||
      assignment ||
      !model?.documentId ||
      incompleteExpression(
        expression,
        model.parameters.flatMap((p) => [p.name, p.name.replace(/_/g, '.')]),
      )
    )
      return;
    const id = model.documentId;
    const timer = window.setTimeout(() => {
      void request<Calculation>('calculator.evaluate', { expression }, id)
        .then((data) => {
          if (gen === calcGen.current && doc.current === id) {
            setResult(data);
            setHistory((h) => [expression, ...h.filter((x) => x !== expression)].slice(0, 20));
          }
        })
        .catch((e) => {
          if (gen === calcGen.current && doc.current === id) setCalcError(message(e));
        });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [expression, model, loading]);
  async function apply() {
    const id = doc.current,
      draftId = lastDocument.current,
      submitted = textRef.current;
    if (
      !id ||
      !previewReady ||
      !canApplyPreview(
        preview
          ? {
              valid: preview.valid,
              text: previewText,
              documentId: previewDoc,
              snapshotToken: preview.snapshotToken,
            }
          : null,
        submitted,
        id,
      ) ||
      busyRef.current ||
      loading
    )
      return;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      const applied = await request<ApplyResult>(
        'parameters.apply',
        { text: submitted, snapshotToken: preview!.snapshotToken },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current !== id) return;
      if (textRef.current === submitted) setText('');
      await refreshOnFocus(true);
      if (doc.current === id && lastDocument.current === draftId && applied?.created?.length)
        setCreatedParameters(applied.created);
    } catch (e) {
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        setPreview(null);
        setProblem(`${message(e)} Review the refreshed preview before trying again.`);
        setPreviewRevision((x) => x + 1);
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function applyEdit() {
    const id = doc.current;
    if (!id || !editing || busyRef.current) return;
    const expression = editText.trim();
    let prepared: ReturnType<typeof prepareInlineEdit>;
    try {
      prepared = prepareInlineEdit(editing, expression, modelRef.current?.parameters || []);
    } catch (e) {
      setEditError(message(e));
      return;
    }
    if (!prepared.newName && expression === expressionWithoutUnit(editing).trim()) {
      setEditing(null);
      return;
    }
    const submitted = prepared.text;
    const gen = ++editGeneration.current;
    busyRef.current = true;
    setBusy(true);
    setEditError('');
    try {
      const preview = await request<Preview>(
        'parameters.preview',
        {
          text: submitted,
          ...(prepared.equation
            ? { inlineEquation: { target: editing.name, expression: prepared.equation } }
            : {}),
          ...(prepared.sourceValueExpression
            ? { sourceName: editing.name, sourceValueExpression: prepared.sourceValueExpression }
            : {}),
        },
        id,
      );
      if (gen !== editGeneration.current || doc.current !== id) return;
      const newName = prepared.equation ? preview.newName : prepared.newName;
      const resolvedText = prepared.equation ? preview.resolvedText : submitted;
      if (
        !preview.valid ||
        !preview.snapshotToken ||
        !resolvedText ||
        (prepared.equation && !newName) ||
        preview.items.length !== (newName ? 2 : 1) ||
        !preview.items.some((item) => item.name === editing.name && item.status === 'Update') ||
        (!!newName && !preview.items.some((item) => item.name === newName && item.status === 'New'))
      ) {
        setEditError(preview.items[0]?.message || 'Cannot apply this expression.');
        return;
      }
      await request(
        'parameters.apply',
        {
          text: resolvedText,
          snapshotToken: preview.snapshotToken,
          ...(newName ? { requireTransaction: true } : {}),
        },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        setEditing(null);
        await refreshOnFocus(true);
      }
    } catch (e) {
      if (gen === editGeneration.current && doc.current === id) setEditError(message(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function deleteParameter(parameter: Parameter) {
    const id = doc.current;
    if (!id || busyRef.current) return;
    if (!parameter.entityToken) {
      setProblem('Parameter identity is unavailable. Refresh and try again.');
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request(
        'parameters.delete',
        { name: parameter.name, entityToken: parameter.entityToken },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        showNotice(`Deleted ${parameter.name}.`);
        await refreshOnFocus(true);
      }
    } catch (e) {
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) setProblem(message(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function renameParameter(parameter: Parameter, newName: string): Promise<boolean> {
    const id = doc.current;
    if (!id || busyRef.current || !parameter.entityToken) return false;
    if (newName === parameter.name) return true;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request(
        'parameters.rename',
        {
          name: parameter.name,
          newName,
          entityToken: parameter.entityToken,
          expression: parameter.expression,
          unit: parameter.unit,
        },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) await refreshOnFocus(true);
      return true;
    } catch (e) {
      if (doc.current === id) {
        setProblem(message(e));
        await refreshOnFocus(true);
      }
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function renameGroup(group: string, newGroup: string): Promise<boolean> {
    const id = doc.current;
    if (!id || busyRef.current || !model) return false;
    if (newGroup === group) return true;
    const parameters = parameterGroupMembers(model.parameters, group).map(
      ({ name, entityToken, expression, unit }) => ({ name, entityToken, expression, unit }),
    );
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request('parameters.renameGroup', { group, newGroup, parameters }, id);
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) await refreshOnFocus(true);
      return true;
    } catch (e) {
      if (doc.current === id) {
        setProblem(message(e));
        await refreshOnFocus(true);
      }
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function toggleFavorite(parameter: Parameter) {
    const id = doc.current;
    if (!id || busyRef.current || !parameter.entityToken || typeof parameter.favorite !== 'boolean')
      return;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request(
        'parameters.favorite',
        {
          name: parameter.name,
          entityToken: parameter.entityToken,
          expected: parameter.favorite,
          favorite: !parameter.favorite,
        },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) await refreshOnFocus(true);
    } catch (e) {
      if (doc.current === id) {
        setProblem(message(e));
        await refreshOnFocus(true);
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function copy(value: string, rememberExpression = true) {
    try {
      await copyText(value);
      showNotice('Copied to clipboard.');
      if (rememberExpression && expression.trim())
        setHistory((h) => [expression, ...h.filter((x) => x !== expression)].slice(0, 20));
    } catch (e) {
      setProblem(message(e));
    }
  }
  async function modelAction(action: string, payload: Record<string, unknown>): Promise<boolean> {
    const id = doc.current;
    if (!id || busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request(action, payload, id);
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current !== id) return false;
      await refreshOnFocus(true);
      return true;
    } catch (e) {
      if (doc.current === id) {
        setProblem(message(e));
        await refreshOnFocus(true);
      }
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const autoAnalyzedModel = useRef<ModelState | null>(null);
  useEffect(() => {
    if (
      mode === 'cleanup' &&
      available &&
      model &&
      !busyRef.current &&
      autoAnalyzedModel.current !== model
    ) {
      autoAnalyzedModel.current = model;
      void analyze();
    }
  }, [mode, available, model, busy]);
  async function analyze() {
    const id = doc.current;
    if (!id || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    const gen = generation.current;
    const source = modelRef.current;
    setCleanup(null);
    setCleanupSnapshot('');
    setConfirm(false);
    try {
      const data = await request<{ items: CleanupItem[]; snapshot: string }>(
        'cleanup.analyze',
        {},
        id,
      );
      if (doc.current === id && generation.current === gen && modelRef.current === source) {
        setCleanup(
          updateCleanupSelection(
            data.items.map((item) => ({ ...item, selected: !item.protected && !item.favorite })),
            '',
            false,
          ),
        );
        setCleanupSnapshot(data.snapshot);
      }
    } catch (e) {
      if (doc.current === id && generation.current === gen && modelRef.current === source)
        setProblem(message(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function removeSelected() {
    const id = doc.current;
    if (!id || !cleanup || !cleanupSnapshot || busyRef.current) return;
    const names = cleanup
      .filter((x) => x.selected && !x.protected && !x.favorite)
      .map((x) => x.name);
    if (!names.length) return;
    busyRef.current = true;
    setBusy(true);
    setConfirm(false);
    try {
      await request('cleanup.delete', { names, snapshot: cleanupSnapshot }, id);
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        showNotice('Selected parameters deleted.');
        await refresh();
      }
    } catch (e) {
      if (doc.current === id) {
        setProblem(message(e));
        setCleanup(null);
        setCleanupSnapshot('');
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const selected = cleanup?.filter((x) => x.selected && !x.protected && !x.favorite).length ?? 0;
  return (
    <main class={mode === 'parameters' && view === 'hybrid' ? 'hybrid-palette' : ''}>
      <div class="context">
        <span class={`dot ${available ? 'online' : ''}`} />
        <div class="model-context">
          <span class="document-name" title={model?.documentName}>
            {loading
              ? 'Connecting to Fusion…'
              : model?.documentId
                ? model.documentName || 'Active design'
                : 'No active design'}
          </span>
          {model?.defaultLengthUnit && (
            <select
              class="model-unit"
              aria-label="Model length units"
              title="Model length units"
              value={model.defaultLengthUnit}
              disabled={!available || busy || !model.unitsSnapshotToken}
              onChange={(event) => {
                const unit = event.currentTarget.value;
                void modelAction('document.units', {
                  unit,
                  snapshotToken: model.unitsSnapshotToken,
                });
              }}
            >
              {!['mm', 'cm', 'm', 'in', 'ft'].includes(model.defaultLengthUnit) && (
                <option value={model.defaultLengthUnit}>{model.defaultLengthUnit}</option>
              )}
              {['mm', 'cm', 'm', 'in', 'ft'].map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          )}
        </div>
        {mode === 'parameters' && model?.documentId && (
          <VariantsControl
            key={model.documentId}
            model={model}
            disabled={!available || busy}
            error={problem}
            onAction={modelAction}
          />
        )}
        {mode === 'parameters' && (
          <div class="view-tabs" role="tablist" aria-label="Palette views">
            <button
              class={`icon ${view === 'hybrid' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'hybrid'}
              aria-label="Hybrid"
              title="Hybrid"
              onClick={() => setView('hybrid')}
            >
              <PanelBottom size={15} />
            </button>
            <button
              class={`icon ${view === 'editor' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'editor'}
              aria-label="Calculator"
              title="Calculator"
              onClick={() => setView('editor')}
            >
              <Calculator size={15} />
            </button>
            <button
              class={`icon ${view === 'list' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'list'}
              aria-label="Parameter list"
              title="Parameter list"
              onClick={() => setView('list')}
            >
              <ListTree size={15} />
            </button>
          </div>
        )}
      </div>
      {model?.variantsError && (
        <div class="alert" role="alert">
          {model.variantsError}
        </div>
      )}
      {(refreshProblem || problem) && (
        <div class="alert" role="alert">
          {refreshProblem || problem}
          <button
            class="icon"
            aria-label="Dismiss"
            onClick={() => (refreshProblem ? setRefreshProblem('') : setProblem(''))}
          >
            <X size={13} />
          </button>
        </div>
      )}
      {model?.isDirect ? (
        <div class="notice direct-notice">
          <span role="status">Direct modeling</span>
          <button
            disabled={loading || busy}
            onClick={() => void modelAction('document.switchToParametric', {})}
          >
            Switch To Parametric
          </button>
        </div>
      ) : (
        notice && <Notice key={noticeVersion} text={notice} onDismiss={() => setNotice('')} />
      )}
      {mode === 'parameters' && (
        <div key="parameters-layout" class={`palette-layout view-${view}`}>
          <div class="editor-pane">
            {(!feedbackDismissed || view !== 'hybrid') && (showHistory || !!text.trim()) && (
              <div
                class="feedback-sheet"
                aria-label={assignment ? 'Parameter preview' : 'Calculation result'}
                aria-busy={assignment && !previewReady}
              >
                {view === 'hybrid' && (
                  <div class="feedback-sheet-header">
                    <strong>
                      {showHistory ? 'History' : assignment ? 'Preview' : 'Result'}
                      {assignment && !previewReady && !previewError && (
                        <span class="preview-update-status"> Updating…</span>
                      )}
                    </strong>
                    <button
                      class="icon"
                      aria-label="Close result panel"
                      onClick={() => {
                        setFeedbackDismissed(true);
                        setShowHistory(false);
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
                {assignment && !preview && !previewError && (
                  <p class="helper preview-placeholder">
                    Complete the expression to preview changes.
                  </p>
                )}
                {assignment && previewError && (
                  <div class="error" role="alert">
                    {previewError}
                  </div>
                )}
                {assignment && preview && (
                  <div class="preview">
                    <div class="minor-label">
                      Preview{' '}
                      <span class="preview-update-status" role="status">
                        {!previewReady ? 'Updating…' : ''}
                      </span>
                    </div>
                    {preview.items.map((item) => (
                      <div class="preview-row" key={item.name}>
                        <div>
                          <strong>{item.name}</strong>
                          <span class="formula">{item.expression}</span>
                          {item.message && (
                            <span class={item.estimated ? 'preview-note' : 'error'}>
                              {item.message}
                            </span>
                          )}
                        </div>
                        <div class="row-end">
                          <span>
                            {item.previous ? `${item.previous} → ` : ''}
                            {item.estimated ? '≈ ' : ''}
                            {previewValue(item.value)} {item.unit ?? ''}
                          </span>
                          <span class={`badge ${item.status.toLowerCase()}`}>{item.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {showHistory && !assignment && (
                  <div class="history">
                    {history.length ? (
                      history.map((item) => (
                        <button
                          onClick={() => {
                            setText(item);
                            setShowHistory(false);
                          }}
                        >
                          {item}
                        </button>
                      ))
                    ) : (
                      <span>No calculations yet.</span>
                    )}
                  </div>
                )}
                {mode === 'parameters' && !assignment && !!text.trim() && (
                  <Section title="Result">
                    {calcError && (
                      <div class="error" role="alert">
                        {calcError}
                      </div>
                    )}
                    <div class="result">
                      <div>
                        <span class="minor-label">Result</span>
                        <div ref={resultFeedback} class="result-value">
                          {result?.formatted ?? '—'}
                        </div>
                      </div>
                      <button
                        class="icon"
                        title="Copy value and unit"
                        aria-label="Copy value and unit"
                        disabled={!result}
                        onClick={() => result && void copy(result.formatted)}
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                    <div class="actions secondary-actions">
                      <button disabled={!expression} onClick={() => void copy(expression)}>
                        Copy expression
                      </button>
                    </div>
                  </Section>
                )}
              </div>
            )}

            {mode === 'parameters' && (
              <Section title="Paramood">
                <p class="helper">Calculate an expression or assign it to a parameter</p>
                <ExpressionEditor
                  value={text}
                  onChange={setText}
                  onFocus={() => void refreshOnFocus()}
                  onSubmit={assignment ? () => void apply() : undefined}
                  parameters={model?.parameters || []}
                  batch={assignment}
                  disabled={!available || busy}
                  label="Parameter definitions"
                  hint="2+3  or  width=15; height=width/2"
                />
                <div class="hint">
                  {assignment
                    ? 'Separate definitions with semicolons'
                    : 'Use model parameters in expressions'}{' '}
                  <span>{assignment ? 'Enter to apply' : ''}</span>
                </div>
                <div class="actions parameter-actions">
                  {view === 'hybrid' && feedbackDismissed && text.trim() && (
                    <button class="reopen-result" onClick={() => setFeedbackDismissed(false)}>
                      Show result
                    </button>
                  )}
                  <button
                    class="icon"
                    aria-label="Calculation history"
                    title="Calculation history"
                    disabled={assignment}
                    onClick={() => {
                      setShowHistory(!showHistory);
                      setFeedbackDismissed(false);
                    }}
                  >
                    <History size={15} />
                  </button>
                  {assignment && (
                    <button
                      class="primary"
                      disabled={
                        !available ||
                        busy ||
                        !previewReady ||
                        !canApplyPreview(
                          preview
                            ? {
                                valid: preview.valid,
                                text: previewText,
                                documentId: previewDoc,
                                snapshotToken: preview.snapshotToken,
                              }
                            : null,
                          text,
                          model?.documentId ?? null,
                        )
                      }
                      onClick={() => void apply()}
                    >
                      Apply parameters <kbd>Enter</kbd>
                    </button>
                  )}
                </div>
              </Section>
            )}
          </div>
          <div class="list-pane">
            <ParameterList
              key={lastDocument.current}
              parameters={model?.parameters || []}
              modelTree={model?.modelTree}
              createdParameters={createdParameters}
              documentId={model?.documentId ?? undefined}
              onDelete={(parameter) => void deleteParameter(parameter)}
              onCleanup={() => {
                const id = doc.current;
                if (available && id && !busyRef.current)
                  void request('cleanup.open', {}, id).catch((error) => setProblem(message(error)));
              }}
              onCopyReference={(name) => void copy(name, false)}
              onRename={renameParameter}
              onRenameGroup={renameGroup}
              onFavorite={(parameter) => void toggleFavorite(parameter)}
              busy={busy}
              editingName={editing?.name}
              editor={
                editing && (
                  <ExpressionEditor
                    inline
                    autoFocus
                    label={`Expression for ${editing.name}`}
                    hint="Expression"
                    parameters={model?.parameters || []}
                    currentTarget={editing.name}
                    batch={hasAssignment(editText)}
                    value={editText}
                    disabled={busy}
                    onChange={(value) => {
                      ++editGeneration.current;
                      setEditText(value);
                      setEditError('');
                    }}
                    onSubmit={() => void applyEdit()}
                    onCancel={() => {
                      ++editGeneration.current;
                      setEditing(null);
                      setEditError('');
                    }}
                  />
                )
              }
              onEdit={(parameter) => {
                if (busyRef.current) return;
                ++editGeneration.current;
                setEditing(parameter);
                setEditText(expressionWithoutUnit(parameter));
                setEditError('');
              }}
            />
          </div>
        </div>
      )}
      {editError && (
        <div class="alert" role="alert">
          {editError}
          <button class="icon" aria-label="Dismiss edit error" onClick={() => setEditError('')}>
            <X size={13} />
          </button>
        </div>
      )}
      {mode === 'cleanup' && (
        <div key="cleanup-layout" id="cleanup-section">
          <Section title="Paramood-Cleanup">
            <p class="helper">
              Review unused parameters before deleting. Favorites, model uses and saved variants are
              protected. Keeping a parameter also keeps its dependencies.
            </p>
            <button disabled={!available || busy} onClick={() => void analyze()}>
              Refresh preview
            </button>
            {cleanup && (
              <div class="cleanup">
                <input
                  aria-label="Search parameters"
                  placeholder="Search parameters"
                  value={filter}
                  onInput={(e) => setFilter(e.currentTarget.value)}
                />
                <div class="cleanup-actions">
                  <button
                    disabled={busy}
                    onClick={() =>
                      setCleanup(
                        updateCleanupSelection(
                          cleanup.map((x) => ({ ...x, selected: !x.protected && !x.favorite })),
                          '',
                          false,
                        ),
                      )
                    }
                  >
                    Select all
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => setCleanup(cleanup.map((x) => ({ ...x, selected: false })))}
                  >
                    Deselect all
                  </button>
                  <span>{selected} selected</span>
                </div>
                {cleanup
                  .filter((x) => x.name.toLowerCase().includes(filter.toLowerCase()))
                  .map((item) => {
                    const keptBy = keptDependencyOwner(cleanup, item.name);
                    return (
                      <label class="cleanup-row" key={item.name}>
                        <input
                          type="checkbox"
                          checked={item.selected && !item.protected && !item.favorite}
                          aria-label={`Delete ${item.name}`}
                          aria-describedby={keptBy ? `cleanup-reason-${item.name}` : undefined}
                          disabled={busy || item.protected || item.favorite || !!keptBy}
                          onChange={(e) =>
                            setCleanup(
                              updateCleanupSelection(cleanup, item.name, e.currentTarget.checked),
                            )
                          }
                        />
                        <span>
                          <strong>{item.name}</strong>
                          <small>
                            {item.expression} · {item.value}
                            {typeof item.value === 'number' && item.unit ? ` ${item.unit}` : ''}
                          </small>
                          <small id={`cleanup-reason-${item.name}`}>
                            {item.favorite ? 'Favorite · ' : ''}
                            {keptBy ? `Required by kept parameter ${keptBy}.` : item.reason}
                          </small>
                        </span>
                      </label>
                    );
                  })}
                {!cleanup.length && <p class="helper">No candidates found.</p>}
                <button
                  class="danger"
                  disabled={!selected || !cleanupSnapshot || busy}
                  onClick={() => setConfirm(true)}
                >
                  Delete selected…
                </button>
              </div>
            )}
          </Section>
        </div>
      )}
      <Presence show={!!confirmPrefill}>
        {confirmPrefill && (
          <div class="overlay">
            <div role="dialog" aria-modal="true" aria-labelledby="replace-title" class="dialog">
              <h2 id="replace-title">Replace your current input?</h2>
              <p>
                Paramood already contains text. Replace it with the expression from Paramood-Calc?
              </p>
              <div class="actions">
                <button onClick={() => setConfirmPrefill(null)}>Keep current input</button>
                <button
                  class="primary"
                  onClick={() => {
                    if (doc.current === confirmPrefill.documentId) setText(confirmPrefill.text);
                    setConfirmPrefill(null);
                  }}
                >
                  Replace input
                </button>
              </div>
            </div>
          </div>
        )}
      </Presence>
      <Presence show={confirm}>
        {confirm && (
          <div class="overlay">
            <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" class="dialog">
              <h2 id="confirm-title">
                Delete {selected} {selected === 1 ? 'parameter' : 'parameters'}?
              </h2>
              <p>Dependencies will be checked again before deletion.</p>
              <div class="actions">
                <button onClick={() => setConfirm(false)}>Cancel</button>
                <button class="danger" disabled={busy} onClick={() => void removeSelected()}>
                  Delete parameters
                </button>
              </div>
            </div>
          </div>
        )}
      </Presence>
    </main>
  );
}
const appRoot = document.getElementById('app');
if (appRoot) render(<App />, appRoot);
