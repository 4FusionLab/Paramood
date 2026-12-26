import { parameterGroupMembers } from './parameter-tree';
import { keptDependencyOwner, updateCleanupSelection } from './cleanup-selection';
import { incompleteExpression } from '../../src/expression-language';
import { render, type ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Calculator, Check, Copy, History, ListTree, PanelBottom, X } from 'lucide-preact';
import { ParameterList, expressionWithoutUnit } from './parameter-list';
import { ExpressionEditor } from './editor';
import { ChildParameterEditor } from './child-parameter-editor';
import { prepareInlineEdit } from './inline-edit';
import {
  onAppearanceChanged,
  onSelectionStatus,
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
import { usePaletteContextMenu } from './palette-context-menu';
import { hasAssignment } from './expression-syntax';
import { Notice } from './notice';
import { LocaleContext, translator, useTranslation, type Locale } from './i18n';
import { Presence } from './presence';
import { useChangeMotion, valueHighlight } from './motion';
import {
  PaletteSettings,
  PaletteSettingsButton,
  readPaletteMode,
  readPaletteTint,
  type PaletteMode,
} from './palette-settings';
import {
  initialPaletteView,
  isPaletteAppearance,
  isPaletteLanguage,
  palettePreferencesKey,
  usePaletteAppearance,
  readPalettePreferences,
  saveLastPaletteView,
  savePalettePreferences,
  type PaletteAppearance,
  type PalettePreferences,
  type PaletteView,
} from './palette-preferences';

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
function selectionStatusValue(text: string): string {
  const count = /^(\d+)\s+selections?$/i.exec(text.trim());
  if (count) return count[1];

  // Fusion provides formatted text. Only copy an unambiguous single measurement.
  const measurement = /^[^|:\r\n]+\|[^|:\r\n]+:\s*([^|:;\r\n]+)$/.exec(text.trim());
  const value = measurement?.[1].trim() ?? '';
  const numberWithUnit =
    /^[+\-−]?(?:\d+(?:[.,]\d+|[ \u00a0\u202f]\d{3})*|[.,]\d+)(?:e[+-]?\d+)?(?:\s*[\p{L}°%′″'"]+(?:\^\d+|[²³])?)?$/iu;
  return numberWithUnit.test(value) ? value : '';
}
function SelectionStatusBar({ documentId }: { documentId?: string | null }) {
  const t = useTranslation();
  const [text, setText] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<{ text: string; copied: boolean }>();
  const value = selectionStatusValue(text);
  useEffect(() => {
    if (!documentId) return;
    let acceptInitial = true;
    const unsubscribe = onSelectionStatus((status) => {
      if (status.documentId !== documentId) return;
      acceptInitial = false;
      setText(status.text);
    });
    void request<{ text: string }>('selection.status.get', {}, documentId)
      .then((status) => {
        if (acceptInitial && typeof status?.text === 'string') setText(status.text);
      })
      .catch(() => {});
    return () => {
      acceptInitial = false;
      unsubscribe();
    };
  }, [documentId]);
  useEffect(() => {
    if (!copyFeedback) return;
    const timer = window.setTimeout(() => setCopyFeedback(undefined), 1800);
    return () => window.clearTimeout(timer);
  }, [copyFeedback]);
  async function copySelection() {
    try {
      await copyText(value);
      setCopyFeedback({ text, copied: true });
    } catch {
      setCopyFeedback({ text, copied: false });
    }
  }
  const copied = copyFeedback?.text === text ? copyFeedback.copied : undefined;
  const feedback =
    copied === undefined ? '' : copied ? t('Copied to clipboard.') : t('Copy failed.');
  const CopyIcon = copied === undefined ? Copy : copied ? Check : X;
  return (
    <footer class="selection-status" data-has-selection={text ? '' : undefined}>
      <span
        class="selection-status-text"
        role="status"
        aria-label={t('Fusion selection')}
        title={text}
      >
        {text}
      </span>
      {value && (
        <button
          class="icon selection-status-copy"
          type="button"
          aria-label={t('Copy selection value')}
          title={feedback || t('Copy selection value')}
          onClick={() => void copySelection()}
        >
          <CopyIcon size={13} aria-hidden="true" />
        </button>
      )}
      <span class="sr-only" role="status">
        {feedback}
      </span>
    </footer>
  );
}
type NestedDeletion = {
  documentId: string;
  group: string;
  parameters: Pick<Parameter, 'name' | 'entityToken' | 'expression' | 'unit'>[];
};

export function App() {
  const mode = window.location.hash === '#cleanup' ? 'cleanup' : 'parameters';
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
  const [preferences, setPreferences] = useState(readPalettePreferences);
  const preferencesRef = useRef(preferences);
  const [systemLanguage, setSystemLanguage] = useState<Locale>();
  const [cleanupAppearance, setCleanupAppearance] = useState<PaletteAppearance>();
  const locale = usePaletteAppearance(cleanupAppearance ?? preferences, systemLanguage);
  const t = translator(locale);
  const paletteMenu = usePaletteContextMenu(t, showNotice);
  useEffect(() => {
    function syncPreferences(event: StorageEvent) {
      if (event.key === palettePreferencesKey || event.key === null) {
        preferencesRef.current = readPalettePreferences();
        setPreferences(preferencesRef.current);
      }
    }
    window.addEventListener('storage', syncPreferences);
    return () => window.removeEventListener('storage', syncPreferences);
  }, []);
  const [view, setView] = useState(() => initialPaletteView(preferences.defaultView));
  const settingsDialog = useRef<HTMLDialogElement>(null);
  function chooseView(next: PaletteView) {
    setView(next);
    saveLastPaletteView(next);
  }
  function changePreferences(patch: Partial<PalettePreferences>) {
    const previous = preferencesRef.current;
    const next = { ...previous, ...patch };
    if (next.defaultView === 'last' && previous.defaultView !== 'last') {
      saveLastPaletteView(view);
    }
    preferencesRef.current = next;
    setPreferences(next);
    savePalettePreferences(next);
  }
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
  const { language, colorScheme } = preferences;
  useEffect(() => {
    if (mode === 'parameters' && !loading && window.adsk?.fusionSendData)
      void request('appearance.set', { language, colorScheme }).catch(() => {});
  }, [language, colorScheme, locale, mode, loading]);
  useEffect(() => {
    if (mode === 'cleanup') return onAppearanceChanged(setCleanupAppearance);
  }, [mode]);
  const [paletteMode, setPaletteMode] = useState<PaletteMode>(() =>
    mode === 'parameters' ? readPaletteMode() : 'opaque',
  );
  const [tint, setTint] = useState(() => (mode === 'parameters' ? readPaletteTint() : undefined));
  const [paletteTransparent, setPaletteTransparent] = useState<boolean>();
  const [cleanup, setCleanup] = useState<CleanupItem[] | null>(null),
    [cleanupSnapshot, setCleanupSnapshot] = useState(''),
    [filter, setFilter] = useState(''),
    [confirm, setConfirm] = useState(false),
    [incomingPrefill, setIncomingPrefill] = useState<Prefill | null>(null),
    [confirmPrefill, setConfirmPrefill] = useState<Prefill | null>(null);
  const [nestedDeletion, setNestedDeletion] = useState<NestedDeletion | null>(null);
  const nestedDialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (nestedDeletion) nestedDialog.current?.showModal();
  }, [nestedDeletion]);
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
    setNestedDeletion(null);
    setConfirmPrefill(null);
    try {
      const { systemLanguage, paletteAppearance, ...next } = await request<ModelState>('state.get');
      if (gen !== generation.current) return;
      setSystemLanguage(isPaletteLanguage(systemLanguage) ? systemLanguage : undefined);
      if (mode === 'cleanup' && isPaletteAppearance(paletteAppearance))
        setCleanupAppearance(paletteAppearance);
      setPaletteTransparent(next.paletteTransparent);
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
      const { systemLanguage, paletteAppearance, ...next } = await request<ModelState>('state.get');
      if (gen !== generation.current || focusGen !== focusGeneration.current || doc.current !== id)
        return;
      setSystemLanguage(isPaletteLanguage(systemLanguage) ? systemLanguage : undefined);
      if (mode === 'cleanup' && isPaletteAppearance(paletteAppearance))
        setCleanupAppearance(paletteAppearance);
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
  const layoutDocument = model?.documentId;
  useEffect(() => {
    if (mode !== 'parameters' || !layoutDocument) return;
    let checking = false;
    const syncLayout = () => {
      if (checking || document.hidden || doc.current !== layoutDocument) return;
      checking = true;
      void request('palette.layout', {}, layoutDocument)
        .catch(() => {})
        .finally(() => {
          checking = false;
        });
    };
    // Growing the Fusion window may leave the WebView at its old height, with no resize event.
    const timer = window.setInterval(syncLayout, 500);
    window.addEventListener('resize', syncLayout);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', syncLayout);
    };
  }, [mode, layoutDocument]);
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
    const id = doc.current;
    const submitted = textRef.current;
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
      )
    )
      return;
    try {
      await applyParameters(id, submitted, preview!.snapshotToken, () => {
        if (textRef.current === submitted) setText('');
      });
    } catch (e) {
      setPreview(null);
      setProblem(`${message(e)} ${t('Review the refreshed preview before trying again.')}`);
      setPreviewRevision((x) => x + 1);
    }
  }
  async function applyParameters(
    id: string,
    submitted: string,
    snapshotToken: string,
    onSuccess?: () => void,
  ) {
    if (doc.current !== id || busyRef.current || loading) return false;
    const draftId = lastDocument.current;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      const applied = await request<ApplyResult>(
        'parameters.apply',
        { text: submitted, snapshotToken },
        id,
      );
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current !== id || lastDocument.current !== draftId) return false;
      onSuccess?.();
      await refreshOnFocus(true);
      if (doc.current === id && lastDocument.current === draftId && applied?.created?.length)
        setCreatedParameters(applied.created);
      return doc.current === id && lastDocument.current === draftId;
    } catch (e) {
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id && lastDocument.current === draftId) throw e;
      return false;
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
      prepared = prepareInlineEdit(editing, expression, modelRef.current?.parameters || [], t);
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
        showNotice(t('Deleted {name}.', { name: parameter.name }));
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
  function confirmNestedDeletion(group: string) {
    const id = doc.current;
    if (!id || !model || busyRef.current) return;
    const parameters = parameterGroupMembers(model.parameters, group)
      .filter(({ name }) => name !== group)
      .map(({ name, entityToken, expression, unit }) => ({ name, entityToken, expression, unit }));
    if (parameters.length) setNestedDeletion({ documentId: id, group, parameters });
  }
  function closeNestedDeletion() {
    nestedDialog.current?.close();
    setNestedDeletion(null);
  }
  async function deleteNested() {
    if (!nestedDeletion || doc.current !== nestedDeletion.documentId || busyRef.current) return;
    const { documentId: id, group, parameters } = nestedDeletion;
    closeNestedDeletion();
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    try {
      await request('parameters.deleteNested', { group, parameters }, id);
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        showNotice(t('Nested parameters deleted.'));
        await refreshOnFocus(true);
      }
    } catch (e) {
      if (refreshFlight.current) await refreshFlight.current;
      if (doc.current === id) {
        setProblem(message(e));
        await refreshOnFocus(true);
      }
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
  const palette = (
    <main
      class={
        mode === 'parameters'
          ? `parameters-palette${view === 'hybrid' ? ' hybrid-palette' : ''}`
          : ''
      }
      data-translucent={
        mode === 'parameters' && paletteTransparent !== false && paletteMode !== 'opaque'
          ? ''
          : undefined
      }
      data-palette-mode={
        mode === 'parameters' ? (paletteTransparent === false ? 'opaque' : paletteMode) : undefined
      }
      data-custom-tint={mode === 'parameters' && tint ? '' : undefined}
      data-density={mode === 'parameters' ? preferences.density : undefined}
      onContextMenu={paletteMenu.open}
      style={mode === 'parameters' ? { '--palette-tint': tint } : undefined}
    >
      <div class="context">
        <span class={`dot ${available ? 'online' : ''}`} />
        <div class="model-context">
          <span class="document-name" title={model?.documentName}>
            {loading
              ? t('Connecting to Fusion…')
              : model?.documentId
                ? model.documentName || t('Active design')
                : t('No active design')}
          </span>
          {model?.defaultLengthUnit && (
            <select
              class="model-unit"
              aria-label={t('Model length units')}
              title={t('Model length units')}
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
            error={t(problem)}
            onAction={modelAction}
          />
        )}
        {mode === 'parameters' && (
          <div class="view-tabs" role="tablist" aria-label={t('Palette views')}>
            <button
              class={`icon ${view === 'hybrid' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'hybrid'}
              aria-label={t('Hybrid')}
              title={t('Hybrid')}
              onClick={() => chooseView('hybrid')}
            >
              <PanelBottom size={15} />
            </button>
            <button
              class={`icon ${view === 'editor' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'editor'}
              aria-label={t('Calculator')}
              title={t('Calculator')}
              onClick={() => chooseView('editor')}
            >
              <Calculator size={15} />
            </button>
            <button
              class={`icon ${view === 'list' ? 'active' : ''}`}
              role="tab"
              aria-selected={view === 'list'}
              aria-label={t('Parameter list')}
              title={t('Parameter list')}
              onClick={() => chooseView('list')}
            >
              <ListTree size={15} />
            </button>
          </div>
        )}
        {mode === 'parameters' && view === 'list' && (
          <PaletteSettingsButton onOpen={() => settingsDialog.current?.showModal()} />
        )}
        {mode === 'cleanup' && (
          <button
            class="icon"
            aria-label={t('Close cleanup')}
            title={t('Close cleanup')}
            disabled={busy}
            onClick={() =>
              void request('cleanup.close', {}, model?.documentId ?? undefined).catch((e) =>
                setProblem(message(e)),
              )
            }
          >
            <X size={15} />
          </button>
        )}
      </div>
      {model?.variantsError && (
        <div class="alert" role="alert">
          {t(model.variantsError)}
        </div>
      )}
      {(refreshProblem || problem) && (
        <div class="alert" role="alert">
          {t(refreshProblem || problem)}
          <button
            class="icon"
            aria-label={t('Dismiss')}
            onClick={() => (refreshProblem ? setRefreshProblem('') : setProblem(''))}
          >
            <X size={13} />
          </button>
        </div>
      )}
      {model?.isDirect ? (
        <div class="notice direct-notice">
          <span role="status">{t('Direct modeling')}</span>
          <button
            disabled={loading || busy}
            onClick={() => void modelAction('document.switchToParametric', {})}
          >
            {t('Switch To Parametric')}
          </button>
        </div>
      ) : (
        notice && <Notice key={noticeVersion} text={t(notice)} onDismiss={() => setNotice('')} />
      )}
      {mode === 'parameters' && (
        <div key="parameters-layout" class={`palette-layout view-${view}`}>
          <div class="editor-pane">
            {mode === 'parameters' && (
              <Section title="Paramood">
                <p class="helper">{t('Calculate an expression or assign it to a parameter')}</p>
                <ExpressionEditor
                  value={text}
                  onChange={setText}
                  onFocus={() => void refreshOnFocus()}
                  onSubmit={assignment ? () => void apply() : undefined}
                  parameters={model?.parameters || []}
                  batch={assignment}
                  disabled={!available || busy}
                  label={t('Parameter definitions')}
                  hint={t('2+3  or  width=15; height=width/2')}
                />
                <div class="hint">
                  {assignment
                    ? t('Separate definitions with semicolons')
                    : t('Use model parameters in expressions')}{' '}
                  <span>{assignment ? t('Enter to apply') : ''}</span>
                </div>
                <div class="actions parameter-actions">
                  {view === 'hybrid' && feedbackDismissed && text.trim() && (
                    <button class="reopen-result" onClick={() => setFeedbackDismissed(false)}>
                      {t('Show result')}
                    </button>
                  )}
                  <button
                    class="icon"
                    aria-label={t('Calculation history')}
                    title={t('Calculation history')}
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
                      {t('Apply parameters')} <kbd>Enter</kbd>
                    </button>
                  )}
                  {view !== 'list' && (
                    <PaletteSettingsButton onOpen={() => settingsDialog.current?.showModal()} />
                  )}
                </div>
              </Section>
            )}

            {(!feedbackDismissed || view !== 'hybrid') && (showHistory || !!text.trim()) && (
              <div
                class="feedback-sheet"
                aria-label={assignment ? t('Parameter preview') : t('Calculation result')}
                aria-busy={assignment && !previewReady}
              >
                {view === 'hybrid' && (
                  <div class="feedback-sheet-header">
                    <strong>
                      {showHistory ? t('History') : assignment ? t('Preview') : t('Result')}
                      {assignment && !previewReady && !previewError && (
                        <span class="preview-update-status"> {t('Updating…')}</span>
                      )}
                    </strong>
                    <button
                      class="icon"
                      aria-label={t('Close result panel')}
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
                    {t('Complete the expression to preview changes.')}
                  </p>
                )}
                {assignment && previewError && (
                  <div class="error" role="alert">
                    {t(previewError)}
                  </div>
                )}
                {assignment && preview && (
                  <div class="preview">
                    <div class="minor-label">
                      {t('Preview')}{' '}
                      <span class="preview-update-status" role="status">
                        {!previewReady ? t('Updating…') : ''}
                      </span>
                    </div>
                    {preview.items.map((item) => (
                      <div class="preview-row" key={item.name}>
                        <div>
                          <strong>{item.name}</strong>
                          <span class="formula">{item.expression}</span>
                          {item.message && (
                            <span class={item.estimated ? 'preview-note' : 'error'}>
                              {t(item.message)}
                            </span>
                          )}
                        </div>
                        <div class="row-end">
                          <span>
                            {item.previous ? `${item.previous} → ` : ''}
                            {item.estimated ? '≈ ' : ''}
                            {previewValue(item.value)} {item.unit ?? ''}
                          </span>
                          <span class={`badge ${item.status.toLowerCase()}`}>{t(item.status)}</span>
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
                      <span>{t('No calculations yet.')}</span>
                    )}
                  </div>
                )}
                {mode === 'parameters' && !assignment && !!text.trim() && (
                  <Section title={t('Result')}>
                    {calcError && (
                      <div class="error" role="alert">
                        {t(calcError)}
                      </div>
                    )}
                    <div class="result">
                      <div>
                        <span class="minor-label">{t('Result')}</span>
                        <div ref={resultFeedback} class="result-value">
                          {result?.formatted ?? '—'}
                        </div>
                      </div>
                      <button
                        class="icon"
                        title={t('Copy value and unit')}
                        aria-label={t('Copy value and unit')}
                        disabled={!result}
                        onClick={() => result && void copy(result.formatted)}
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                    <div class="actions secondary-actions">
                      <button disabled={!expression} onClick={() => void copy(expression)}>
                        {t('Copy expression')}
                      </button>
                    </div>
                  </Section>
                )}
              </div>
            )}
          </div>
          <div class="list-pane">
            <ParameterList
              key={lastDocument.current}
              parameters={model?.parameters || []}
              modelTree={model?.modelTree}
              createdParameters={createdParameters}
              documentId={model?.documentId ?? undefined}
              renderChildEditor={
                available && model
                  ? (prefix, close) => (
                      <ChildParameterEditor
                        prefix={prefix}
                        model={model}
                        busy={busy}
                        onApply={applyParameters}
                        onCancel={close}
                      />
                    )
                  : undefined
              }
              onDelete={(parameter) => void deleteParameter(parameter)}
              onDeleteNested={available ? confirmNestedDeletion : undefined}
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
                    label={t('Expression for {name}', { name: editing.name })}
                    hint={t('Expression')}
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
          {t(editError)}
          <button
            class="icon"
            aria-label={t('Dismiss edit error')}
            onClick={() => setEditError('')}
          >
            <X size={13} />
          </button>
        </div>
      )}
      {mode === 'cleanup' && (
        <div key="cleanup-layout" id="cleanup-section">
          <Section title={t('Paramood-Cleanup')}>
            <p class="helper">
              {t(
                'Review unused parameters before deleting. Favorites, model uses and saved variants are protected. Keeping a parameter also keeps its dependencies.',
              )}
            </p>
            <button disabled={!available || busy} onClick={() => void analyze()}>
              {t('Refresh preview')}
            </button>
            {cleanup && (
              <div class="cleanup">
                <input
                  aria-label={t('Search parameters')}
                  placeholder={t('Search parameters')}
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
                    {t('Select all')}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => setCleanup(cleanup.map((x) => ({ ...x, selected: false })))}
                  >
                    {t('Deselect all')}
                  </button>
                  <span>{t('{count} selected', { count: selected })}</span>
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
                          aria-label={t('Delete {name}', { name: item.name })}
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
                            {item.favorite ? `${t('Favorite')} · ` : ''}
                            {keptBy
                              ? t('Required by kept parameter {name}.', { name: keptBy })
                              : t(item.reason)}
                          </small>
                        </span>
                      </label>
                    );
                  })}
                {!cleanup.length && <p class="helper">{t('No candidates found.')}</p>}
                <button
                  class="danger"
                  disabled={!selected || !cleanupSnapshot || busy}
                  onClick={() => setConfirm(true)}
                >
                  {t('Delete selected…')}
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
              <h2 id="replace-title">{t('Replace your current input?')}</h2>
              <p>
                {t(
                  'Paramood already contains text. Replace it with the expression from Paramood-Calc?',
                )}
              </p>
              <div class="actions">
                <button onClick={() => setConfirmPrefill(null)}>{t('Keep current input')}</button>
                <button
                  class="primary"
                  onClick={() => {
                    if (doc.current === confirmPrefill.documentId) setText(confirmPrefill.text);
                    setConfirmPrefill(null);
                  }}
                >
                  {t('Replace input')}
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
                {t(selected === 1 ? 'Delete {count} parameter?' : 'Delete {count} parameters?', {
                  count: selected,
                })}
              </h2>
              <p>{t('Dependencies will be checked again before deletion.')}</p>
              <div class="actions">
                <button onClick={() => setConfirm(false)}>{t('Cancel')}</button>
                <button class="danger" disabled={busy} onClick={() => void removeSelected()}>
                  {t('Delete parameters')}
                </button>
              </div>
            </div>
          </div>
        )}
      </Presence>
      {nestedDeletion && (
        <dialog
          ref={nestedDialog}
          class="dialog nested-delete-dialog"
          aria-labelledby="nested-delete-title"
          onClose={() => setNestedDeletion(null)}
        >
          <h2 id="nested-delete-title">
            {t(
              nestedDeletion.parameters.length === 1
                ? 'Delete {count} parameter?'
                : 'Delete {count} parameters?',
              {
                count: nestedDeletion.parameters.length,
              },
            )}
          </h2>
          <p>
            {t('Delete all parameters nested under “{group}”?', {
              group: nestedDeletion.group.replaceAll('_', '.'),
            })}
          </p>
          <div class="actions">
            <button type="button" autofocus onClick={closeNestedDeletion}>
              {t('Cancel')}
            </button>
            <button
              type="button"
              class="danger"
              disabled={busy}
              onClick={() => void deleteNested()}
            >
              {t('Delete nested')}
            </button>
          </div>
        </dialog>
      )}
      {mode === 'parameters' && (
        <PaletteSettings
          dialogRef={settingsDialog}
          preferences={preferences}
          onPreferencesChange={changePreferences}
          paletteMode={paletteMode}
          tint={tint}
          supported={paletteTransparent !== false}
          onPaletteModeChange={setPaletteMode}
          onTintChange={setTint}
        />
      )}
      {paletteMenu.element}
      {mode === 'parameters' && preferences.statusBar === 'paramood' && (
        <SelectionStatusBar key={model?.documentId} documentId={model?.documentId} />
      )}
      {mode === 'parameters' && preferences.statusBar === 'system' && (
        <div class="system-status-reserve" aria-hidden="true" />
      )}
    </main>
  );
  return <LocaleContext.Provider value={locale}>{palette}</LocaleContext.Provider>;
}
const appRoot = document.getElementById('app');
if (appRoot) render(<App />, appRoot);
