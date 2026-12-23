import { useTranslation } from './i18n';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { createContext, type ComponentChildren } from 'preact';
import {
  ChevronRight,
  Link2,
  X,
  DraftingCompass,
  Box,
  Shapes,
  ArrowDownAZ,
  ArrowUpAZ,
  Star,
  ChevronsDownUp,
  ChevronsUpDown,
  Table2,
  Search,
  Plus,
} from 'lucide-preact';
import type { ModelParameterTree, Parameter } from './bridge';
import { FindReferences } from './find-references';
import { Collapsible } from './collapsible';
import { AnimatedList, Presence } from './presence';
import { favoriteFeedback, useChangeMotion, valueHighlight } from './motion';
import { useParameterDrag } from './parameter-drag';
import { captureTreeScroll, parameterMatches, searchParameterTree } from './parameter-search';
import { modelParameterTree } from './model-parameter-tree';
import { readParameterSort, saveParameterSort } from './palette-preferences';

export function expressionWithoutUnit(parameter: Parameter): string {
  if (parameter.valueType === 'text' || parameter.unit === 'Text') return parameter.expression;
  const match = parameter.expression
    .trim()
    .match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-z]+)$/);
  if (!match) return parameter.expression;
  if (match[2] === parameter.unit) return match[1];
  if (match[2] === 'rad' && parameter.unit === 'deg')
    return String(Number(((Number(match[1]) * 180) / Math.PI).toPrecision(15)));
  if (match[2] === 'deg' && parameter.unit === 'rad')
    return String(Number(((Number(match[1]) * Math.PI) / 180).toPrecision(15)));
  return parameter.expression;
}
function displayValue(parameter: Parameter): string {
  const text = String(parameter.value);
  const suffix = parameter.unit && parameter.unit !== 'Text' ? ` ${parameter.unit}` : '';
  return suffix && text.endsWith(suffix) ? text.slice(0, -suffix.length) : text;
}
import {
  parameterTree as tree,
  parameterGroupPaths,
  sortedParameterChildren as sortedChildren,
  type ParameterNode,
  type ParameterSort as Sort,
} from './parameter-tree';
type Node = ParameterNode<Parameter>;
type ParameterSection = 'named' | 'favorites' | 'model';
type RenderChildEditor = (prefix: string, close: () => void) => ComponentChildren;
type TreeEditorSession = {
  activeRename: symbol | null;
  open: (id: symbol) => void;
  close: (id: symbol) => void;
  activeChild: symbol | null;
  selectChild: (id: symbol | null) => void;
  renderChild?: RenderChildEditor;
};
const TreeEditorContext = createContext<TreeEditorSession>({
  activeRename: null,
  activeChild: null,
  open() {},
  close() {},
  selectChild() {},
});

type Expansion = {
  open: boolean;
  states: Record<string, boolean>;
  toggle: (path: string, open: boolean) => void;
};
function Branch({
  name,
  node,
  path,
  onEdit,
  onDelete,
  onRename,
  onRenameGroup,
  editingName,
  editor,
  sort,
  onFavorite,
  documentId,
  busy,
  expansion,
  dropGroup,
  section,
  animate = true,
}: {
  name: string;
  sort?: Sort;
  onFavorite?: (parameter: Parameter) => void;
  busy?: boolean;
  documentId?: string;
  expansion: Expansion;
  section: ParameterSection;
  animate?: boolean;
  dropGroup?: string | null;
  node: Node;
  path: string;
  onEdit: (parameter: Parameter) => void;
  onDelete: (parameter: Parameter) => void;
  onRename?: (parameter: Parameter, name: string) => Promise<boolean>;
  onRenameGroup?: (group: string, newGroup: string) => Promise<boolean>;
  editingName?: string;
  editor?: ComponentChildren;
}) {
  const t = useTranslation();
  const expansionPath =
    node.modelGroup?.key ?? (section === 'favorites' ? `$favorites.${path}` : path);
  const open = Object.prototype.hasOwnProperty.call(expansion.states, expansionPath)
    ? expansion.states[expansionPath]
    : expansion.open;
  const setOpen = (value: boolean) => expansion.toggle(expansionPath, value);
  const session = useContext(TreeEditorContext);
  const renameId = useRef(Symbol('rename'));
  const renameInput = useRef<HTMLInputElement>(null);
  const renaming = session.activeRename === renameId.current;
  const setRenaming = (active: boolean) =>
    active ? session.open(renameId.current) : session.close(renameId.current);
  useLayoutEffect(() => {
    if (renaming) renameInput.current?.focus({ preventScroll: true });
  }, [renaming]);
  const [newName, setNewName] = useState('');
  const parameter = node.parameter;
  const addButton = useRef<HTMLButtonElement>(null);
  const childId = useRef(Symbol('child parameter'));
  const prefix = parameter?.name ?? path.replaceAll('.', '_');
  const canAddChild =
    session.renderChild &&
    section !== 'model' &&
    parameter?.kind !== 'model' &&
    !node.modelGroup &&
    parameterGroupPaths(`${prefix}_item`).length > 0;
  const addingChild = session.activeChild === childId.current;
  const closeChild = () => {
    session.selectChild(null);
    addButton.current?.focus({ preventScroll: true });
  };
  // Favorites groups provide context while parameter actions still target one native parameter.
  const isGroup = section === 'named' && (node.isGroup ?? node.children.size > 0);
  const groupRename = isGroup && !!onRenameGroup;
  const renameLabel = groupRename
    ? t('Rename group {name}', { name: path })
    : t('Rename {name}', { name: parameter?.name ?? '' });
  async function rename(input: HTMLInputElement) {
    const next = newName.trim();
    if (!groupRename) return onRename!(parameter!, next);
    if (next === name) return true;

    const separator = path.lastIndexOf('.');
    const segment =
      separator === -1 ? /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё0-9]*$/ : /^[A-Za-zА-Яа-яЁё0-9]+$/;
    if (!segment.test(next)) {
      input.setCustomValidity(t('Enter a valid group name.'));
      input.reportValidity();
      return false;
    }

    const parent = path.slice(0, separator + 1).replaceAll('.', '_');
    return onRenameGroup!(path.replaceAll('.', '_'), parent + next);
  }
  const changed = useChangeMotion(
    JSON.stringify([parameter?.value, parameter?.expression, parameter?.unit]),
    valueHighlight,
    650,
  );
  const favorite = useChangeMotion<HTMLButtonElement>(!!parameter?.favorite, favoriteFeedback, 220);
  const renderChild = ([id, value]: [string, Node]) => {
    const child =
      value.modelGroup?.name ?? (section === 'model' ? value.parameter?.name : id) ?? id;
    return (
      <Branch
        key={id}
        name={child}
        node={value}
        path={`${path}.${child}`}
        sort={sort}
        expansion={expansion}
        section={section}
        animate={animate}
        documentId={documentId}
        onFavorite={onFavorite}
        busy={busy}
        dropGroup={dropGroup}
        onEdit={onEdit}
        onDelete={onDelete}
        onRename={onRename}
        onRenameGroup={onRenameGroup}
        editingName={editingName}
        editor={editor}
      />
    );
  };
  return (
    <div class="tree-node">
      <div
        ref={changed}
        class={`tree-row ${isGroup && dropGroup === path ? 'parameter-drop-target' : ''}`}
        data-parameter-name={parameter?.name}
        data-parameter-group={isGroup ? path : undefined}
        data-model-group={node.modelGroup?.kind}
      >
        {node.children.size > 0 ? (
          <button
            class="icon tree-toggle"
            aria-label={t(open ? 'Collapse {name}' : 'Expand {name}', { name: path })}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <ChevronRight size={14} />
          </button>
        ) : (
          <span class="tree-spacer" />
        )}
        {node.modelGroup?.kind === 'component' && (
          <Box class="model-group-icon" size={14} aria-hidden="true" />
        )}
        {node.modelGroup?.kind === 'feature' && (
          <Shapes class="model-group-icon" size={14} aria-hidden="true" />
        )}
        {parameter && onFavorite && (
          <button
            ref={favorite}
            class={`icon favorite ${parameter.favorite ? 'is-favorite' : ''}`}
            disabled={busy || typeof parameter.favorite !== 'boolean'}
            aria-label={t(
              parameter.favorite ? 'Remove from favorites {name}' : 'Add to favorites {name}',
              { name: parameter.name },
            )}
            aria-pressed={!!parameter.favorite}
            title={t(parameter.favorite ? 'Remove from favorites' : 'Add to favorites')}
            onClick={() => onFavorite(parameter)}
          >
            <Star size={14} fill={parameter.favorite ? 'currentColor' : 'none'} />
          </button>
        )}
        {renaming ? (
          <input
            class="tree-name"
            ref={renameInput}
            aria-label={renameLabel}
            disabled={busy}
            value={newName}
            onBlur={() => setRenaming(false)}
            onInput={(event) => {
              event.currentTarget.setCustomValidity('');
              setNewName(event.currentTarget.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setRenaming(false);
              if (event.key === 'Enter') {
                event.preventDefault();
                void rename(event.currentTarget).then((ok) => {
                  if (ok) setRenaming(false);
                });
              }
            }}
          />
        ) : groupRename || (parameter && !parameter.driven && onRename) ? (
          <button
            class={`tree-name tree-name-button ${parameter?.unused ? 'parameter-unused' : ''}`}
            title={
              parameter?.unused
                ? t('{name} — Unused parameter; click to rename', { name: parameter.name })
                : groupRename
                  ? t('{name} — Click to rename; drag to move group and nested parameters', {
                      name: path,
                    })
                  : t('{name} — Click to rename; drag into a group', { name: parameter!.name })
            }
            disabled={busy}
            draggable={false}
            onDragStart={(event) => event.preventDefault()}
            aria-label={renameLabel}
            onClick={() => {
              setNewName(groupRename ? name : parameter!.name);
              setRenaming(true);
            }}
          >
            {name}
          </button>
        ) : (
          <span
            class={`tree-name ${parameter?.unused ? 'parameter-unused' : ''}`}
            title={
              parameter?.unused
                ? t('{name} — Unused parameter', { name: parameter.name })
                : parameter?.name || path
            }
          >
            {name}
          </span>
        )}
        {parameter?.configured && (
          <span
            class="configured-parameter"
            aria-label={t('{name}: controlled by variants', { name: parameter.name })}
            title={t('Controlled by variants')}
          >
            <Table2 size={13} />
          </span>
        )}
        {parameter?.linked && (
          <span
            class="binding-icons"
            aria-label={t('Linked to model')}
            title={parameter.bindings?.join(', ') || t('Used by model parameters')}
          >
            {parameter.bindings?.includes('sketch') && (
              <DraftingCompass size={13} aria-label={t('Used in sketch')} />
            )}
            {parameter.bindings?.includes('feature') && (
              <Shapes size={13} aria-label={t('Used in feature')} />
            )}
            {(!parameter.bindings ||
              parameter.bindings.some((item) => item === 'other' || item === 'unknown')) && (
              <Link2 size={13} aria-label={t('Other or unknown model link')} />
            )}
          </span>
        )}
        {canAddChild && (
          <button
            ref={addButton}
            class="icon parameter-add-child"
            aria-label={t('Add parameter under {name}', { name: path })}
            aria-expanded={addingChild}
            title={t('Add nested parameter')}
            disabled={busy}
            onClick={() => {
              if (addingChild) closeChild();
              else {
                (document.activeElement as HTMLElement | null)?.blur();
                session.selectChild(childId.current);
              }
            }}
          >
            <Plus size={14} />
          </button>
        )}
        {parameter && (
          <>
            {editingName === parameter.name ? (
              editor
            ) : parameter.driven ? (
              <span class="tree-value" title={t('Driven dimension (read-only)')}>
                ({displayValue(parameter)})
              </span>
            ) : (
              <button
                class="tree-value"
                title={t('Edit expression')}
                aria-label={t('Edit value {name}', { name: parameter.name })}
                onClick={() => onEdit(parameter)}
              >
                {displayValue(parameter)}
                {parameter.kind === 'model' &&
                !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:\s*[A-Za-z]+)?$/.test(
                  parameter.expression.trim(),
                )
                  ? ` (${parameter.expression})`
                  : ''}
              </button>
            )}
            <span class="tree-unit">
              {parameter.unit === 'Text' ? t('Text') : parameter.unit || '—'}
            </span>
            {documentId && (
              <FindReferences parameter={parameter} documentId={documentId} disabled={busy} />
            )}
            {parameter.driven ? (
              <span class="parameter-delete-spacer" aria-hidden="true" />
            ) : (
              <button
                class="icon parameter-delete"
                aria-label={t('Delete {name}', { name: parameter.name })}
                title={t('Delete parameter')}
                onClick={() => onDelete(parameter)}
              >
                <X size={13} />
              </button>
            )}
          </>
        )}
      </div>
      {canAddChild && addingChild && session.renderChild?.(prefix, closeChild)}
      <Collapsible open={open && node.children.size > 0} class="tree-children" animate={animate}>
        <AnimatedList
          items={sortedChildren(node, sort)}
          itemKey={([child]) => child}
          animate={animate}
        >
          {renderChild}
        </AnimatedList>
      </Collapsible>
    </div>
  );
}
export function ParameterList({
  parameters,
  modelTree,
  createdParameters,
  onEdit,
  onDelete,
  onRename,
  onRenameGroup,
  onFavorite,
  onCopyReference,
  onCleanup,
  documentId,
  busy,
  editingName,
  editor,
  renderChildEditor,
}: {
  parameters: Parameter[];
  modelTree?: ModelParameterTree;
  createdParameters?: string[];
  onCopyReference?: (name: string) => void;
  onCleanup?: () => void;
  onFavorite?: (parameter: Parameter) => void;
  busy?: boolean;
  documentId?: string;
  onEdit: (parameter: Parameter) => void;
  onDelete: (parameter: Parameter) => void;
  onRename?: (parameter: Parameter, name: string) => Promise<boolean>;
  onRenameGroup?: (group: string, newGroup: string) => Promise<boolean>;
  editingName?: string;
  editor?: ComponentChildren;
  renderChildEditor?: RenderChildEditor;
}) {
  const [activeRename, setActiveRename] = useState<symbol | null>(null);
  const [activeChild, setActiveChild] = useState<symbol | null>(null);
  const [context, setContext] = useState<{ name: string; x: number; y: number } | null>(null);
  const moving = useParameterDrag(parameters, onRename, busy, editor, onRenameGroup);
  const menu = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!context || !menu.current) return;
    const element = menu.current;
    const bounds = element.getBoundingClientRect();
    element.style.left = `${Math.max(4, Math.min(context.x, innerWidth - bounds.width - 4))}px`;
    element.style.top = `${Math.max(4, Math.min(context.y, innerHeight - bounds.height - 4))}px`;
    element.querySelector('button')?.focus({ preventScroll: true });
    const close = () => setContext(null);
    const outside = (event: PointerEvent) => {
      if (!element.contains(event.target as globalThis.Node)) close();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        origin.current?.focus({ preventScroll: true });
      } else if (event.key === 'Tab') close();
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
    };
  }, [context]);
  useEffect(() => setContext(null), [parameters]);
  const [normalExpansion, setNormalExpansion] = useState({
    open: false,
    states: {} as Record<string, boolean>,
  });
  const [searchExpansion, setSearchExpansion] = useState({
    open: true,
    states: {} as Record<string, boolean>,
  });
  const [favoriteGroupStates, setFavoriteGroupStates] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!moving.revealGroup) return;
    // Reveal once per completed move, not again when a filtered branch remounts.
    const parts = moving.revealGroup.path.split('.');
    const states = Object.fromEntries(
      parts.map((_, index) => [parts.slice(0, index + 1).join('.'), true]),
    );
    for (const update of [setNormalExpansion, setSearchExpansion])
      update((state) => ({ ...state, states: { ...state.states, ...states } }));
  }, [moving.revealGroup]);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searching = !!query.trim();
  const previousSearching = useRef(searching);
  // Filter changes must settle layout before restoring scroll. Keep the same keyed
  // wrappers, but skip height animations both during search and on its return render.
  const animate = !searching && !previousSearching.current;
  useLayoutEffect(() => {
    previousSearching.current = searching;
  }, [searching]);
  const restoreScroll = useRef<(() => void) | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const closeSearch = () => {
    setQuery('');
    setSearchOpen(false);
    searchButton.current?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    if (searchOpen) searchInput.current?.focus({ preventScroll: true });
  }, [searchOpen]);
  const updateQuery = (value: string) => {
    if (!searching && value.trim()) {
      restoreScroll.current = captureTreeScroll(moving.root.current);
      setSearchExpansion({ open: true, states: {} });
    }
    setQuery(value);
  };
  useLayoutEffect(() => {
    if (!searching && restoreScroll.current) {
      const restore = restoreScroll.current;
      restoreScroll.current = null;
      restore();
      // Collapsible may mount its restored descendants in a synchronous follow-up render.
      const frame = requestAnimationFrame(restore);
      return () => cancelAnimationFrame(frame);
    }
  }, [searching]);
  const setExpansion = searching ? setSearchExpansion : setNormalExpansion;
  const currentExpansion = searching ? searchExpansion : normalExpansion;
  const expansion: Expansion = {
    ...currentExpansion,
    toggle: (path, open) =>
      setExpansion((state) => ({ ...state, states: { ...state.states, [path]: open } })),
  };
  const favoriteExpansion: Expansion = searching
    ? expansion
    : {
        open: true,
        states: favoriteGroupStates,
        toggle: (path, open) => setFavoriteGroupStates((states) => ({ ...states, [path]: open })),
      };
  const [featuredOpen, setFeaturedOpen] = useState(false);
  const [modelsOpen, setModelsOpen] = useState(false);
  const favoritesExpanded = searching
    ? (searchExpansion.states['$favorites'] ?? searchExpansion.open)
    : featuredOpen;
  const modelsExpanded = searching
    ? (searchExpansion.states['$models'] ?? searchExpansion.open)
    : modelsOpen;
  const [editSection, setEditSection] = useState<ParameterSection>('named');
  const t = useTranslation();
  const [sort, setSort] = useState(readParameterSort);
  function changeSort(next: Sort) {
    setSort(next);
    saveParameterSort(next);
  }
  const userTree = useMemo(
    () => tree(parameters.filter((p) => p.kind !== 'model' || !/^d\d+$/i.test(p.name))),
    [parameters],
  );
  const modelRoot = useMemo(() => {
    const models = parameters.filter((parameter) => parameter.kind === 'model');
    return modelTree
      ? modelParameterTree(models, modelTree)
      : tree(models.filter((parameter) => /^d\d+$/i.test(parameter.name)));
  }, [parameters, modelTree]);
  const matchingParameters = new Set(
    searching ? parameters.filter((p) => parameterMatches(p, query)) : parameters,
  );
  const users = searchParameterTree(userTree, query);
  const models = searchParameterTree(modelRoot, query, matchingParameters);
  const featured = parameters.filter((p) => p.favorite && matchingParameters.has(p));
  useLayoutEffect(() => {
    if (!createdParameters?.length) return;
    const paths = createdParameters.flatMap(parameterGroupPaths);
    if (paths.length) {
      const states = Object.fromEntries(paths.map((path) => [path, true]));
      for (const update of [setNormalExpansion, setSearchExpansion])
        update((state) => ({ ...state, states: { ...state.states, ...states } }));
    }
    // Keep the search field open, but clear a filter that hides a new row.
    if (searching) {
      const visibleNames = new Set(
        parameters.filter((p) => parameterMatches(p, query)).map((p) => p.name),
      );
      if (createdParameters.some((name) => !visibleNames.has(name))) setQuery('');
    }
  }, [createdParameters]);
  const renderNodes = (root: Node, order?: Sort, section: ParameterSection = 'named') => {
    const renderBranch = ([id, node]: [string, Node]) => (
      <Branch
        key={id}
        sort={order}
        dropGroup={moving.preview?.error ? null : moving.preview?.group}
        expansion={section === 'favorites' ? favoriteExpansion : expansion}
        section={section}
        animate={animate}
        documentId={documentId}
        onFavorite={onFavorite}
        busy={busy}
        name={node.modelGroup?.name ?? id}
        path={node.modelGroup?.name ?? id}
        node={node}
        onEdit={(parameter) => {
          setEditSection(section);
          onEdit(parameter);
        }}
        onDelete={onDelete}
        onRename={onRename}
        onRenameGroup={section === 'named' ? onRenameGroup : undefined}
        editingName={editSection === section ? editingName : undefined}
        editor={editor}
      />
    );
    // Keep the same keyed component ancestry while filtering, so a matching inline
    // editor retains its DOM, selection and undo history instead of mounting again.
    return (
      <AnimatedList
        items={sortedChildren(root, order)}
        itemKey={([name]) => name}
        class={section === 'favorites' ? 'featured-entry' : undefined}
        animate={animate}
      >
        {renderBranch}
      </AnimatedList>
    );
  };
  return (
    <TreeEditorContext.Provider
      value={{
        activeRename,
        open: setActiveRename,
        close: (id) => setActiveRename((current) => (current === id ? null : current)),
        activeChild,
        selectChild: setActiveChild,
        renderChild: renderChildEditor,
      }}
    >
      <section
        ref={moving.root}
        class="parameter-list"
        aria-label={t('Parameters list')}
        onPointerDown={moving.pointerDown}
        onClickCapture={moving.click}
        onContextMenu={(event) => {
          if ((event.shiftKey && event.button === 2) || !(event.target instanceof Element)) return;
          if (event.target.closest('input, textarea, [contenteditable="true"]')) return;
          const row = event.target.closest<HTMLElement>('[data-parameter-name]');
          const name = row?.dataset.parameterName;
          if (!name || !row || !onCopyReference) return;
          event.preventDefault();
          origin.current = row.querySelector<HTMLElement>('button') || null;
          setContext({ name, x: event.clientX, y: event.clientY });
        }}
      >
        <Presence show={!!context}>
          {context && (
            <div
              ref={menu}
              class="parameter-context-menu"
              role="menu"
              aria-label={t('Parameter actions')}
            >
              <button
                role="menuitem"
                onClick={() => {
                  // Use the native name rather than the shortened label or dotted display path.
                  onCopyReference?.(context.name);
                  setContext(null);
                  origin.current?.focus({ preventScroll: true });
                }}
              >
                {t('Copy parameter reference')}
                <small>{context.name}</small>
              </button>
            </div>
          )}
        </Presence>
        <div class="section-body">
          <Collapsible open={searchOpen} class="parameter-search-reveal">
            <div class="parameter-search" role="search">
              <Search size={14} aria-hidden="true" />
              <input
                ref={searchInput}
                type="search"
                aria-label={t('Search parameters')}
                placeholder={t('Search parameters')}
                value={query}
                title={t('Search names, components, features, paths, expressions, and comments')}
                onInput={(event) => updateQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeSearch();
                  }
                }}
              />
              <button
                class="icon"
                aria-label={t('Close parameter search')}
                title={t('Close search')}
                onClick={closeSearch}
              >
                <X size={14} />
              </button>
            </div>
          </Collapsible>
          {searching && (
            <p class="helper" role="status">
              {matchingParameters.size
                ? t(
                    matchingParameters.size === 1
                      ? '{count} matching parameter'
                      : '{count} matching parameters',
                    { count: matchingParameters.size },
                  )
                : t('No matching parameters')}
            </p>
          )}
          {moving.error && (
            <p class="error" role="alert">
              {moving.error}
            </p>
          )}
          {moving.preview && (
            <div class="parameter-move-status" role="status">
              {moving.preview.error ||
                (moving.preview.name
                  ? moving.preview.name === moving.preview.source
                    ? t('Already in this group')
                    : `${moving.preview.source} → ${moving.preview.name}`
                  : t('Drop on a group or Named parameters'))}
            </div>
          )}
          <Collapsible open={featured.length > 0} class="featured-reveal" animate={animate}>
            <div class="featured-parameters">
              <button
                class="featured-heading"
                aria-expanded={favoritesExpanded}
                onClick={() =>
                  searching
                    ? expansion.toggle('$favorites', !favoritesExpanded)
                    : setFeaturedOpen(!featuredOpen)
                }
              >
                <ChevronRight size={14} />{' '}
                {t('Favorite parameters ({count})', { count: featured.length })}
              </button>
              <Collapsible open={favoritesExpanded} animate={animate}>
                {renderNodes(tree(featured), undefined, 'favorites')}
              </Collapsible>
            </div>
          </Collapsible>
          <div
            class={`parameter-list-header ${moving.preview?.group === '' && !moving.preview.error ? 'parameter-drop-target' : ''}`}
            data-parameter-group=""
          >
            <div class="minor-label">{t('Named parameters')}</div>
            <button
              ref={searchButton}
              class="icon"
              aria-label={t(searchOpen ? 'Hide parameter search' : 'Show parameter search')}
              aria-expanded={searchOpen}
              title={t('Search parameters')}
              onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            >
              <Search size={15} />
            </button>
            {onCleanup && (
              <button
                class="icon"
                aria-label={t('Clean unused parameters')}
                title={t('Clean unused parameters')}
                disabled={busy || !documentId}
                onClick={onCleanup}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="m19 3-8 9m-4-1 6 6-5 5-6-6 5-5Zm-2 8 4-4m-1 7 4-4" />
                </svg>
              </button>
            )}
            <button
              class="icon"
              aria-label={t('Expand all groups')}
              title={t('Expand all groups')}
              onClick={() => {
                setExpansion({ open: true, states: {} });
                if (!searching) setModelsOpen(true);
              }}
            >
              <ChevronsUpDown size={15} />
            </button>
            <button
              class="icon"
              aria-label={t('Collapse all groups')}
              title={t('Collapse all groups')}
              onClick={() => {
                setExpansion({ open: false, states: {} });
                if (!searching) setModelsOpen(false);
              }}
            >
              <ChevronsDownUp size={15} />
            </button>
            <select
              aria-label={t('Sort named parameters by')}
              value={sort.by}
              onChange={(event) =>
                changeSort({
                  ...sort,
                  by: event.currentTarget.value === 'value' ? 'value' : 'name',
                })
              }
            >
              <option value="name">{t('Name')}</option>
              <option value="value">{t('Value')}</option>
            </select>
            <button
              class="icon sort-direction"
              aria-label={t(sort.descending ? 'Sort ascending' : 'Sort descending')}
              title={t(sort.descending ? 'Sort ascending' : 'Sort descending')}
              onClick={() => changeSort({ ...sort, descending: !sort.descending })}
            >
              {sort.descending ? <ArrowUpAZ size={15} /> : <ArrowDownAZ size={15} />}
            </button>
          </div>
          {renderNodes(users, sort)}
          {!users.children.size && !searching && <p class="helper">{t('No named parameters')}</p>}
          {(!searching || models.children.size > 0) && (
            <div class="model-parameters">
              <button
                class="featured-heading"
                aria-expanded={modelsExpanded}
                onClick={() =>
                  searching
                    ? expansion.toggle('$models', !modelsExpanded)
                    : setModelsOpen(!modelsOpen)
                }
              >
                <ChevronRight size={14} /> {t('Model parameters')}
              </button>
              <Collapsible open={modelsExpanded} animate={animate}>
                {renderNodes(models, undefined, 'model')}
                {!models.children.size && <p class="helper">{t('No model parameters')}</p>}
              </Collapsible>
            </div>
          )}
        </div>
      </section>
    </TreeEditorContext.Provider>
  );
}
