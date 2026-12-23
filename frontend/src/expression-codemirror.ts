import type { Completion } from '@codemirror/autocomplete';
import { pickedCompletion } from '@codemirror/autocomplete';
import { Facet, StateField } from '@codemirror/state';
import { showTooltip, type Tooltip } from '@codemirror/view';
import {
  fusionFunctions,
  type FusionFunction,
  type FunctionArgument,
  fusionConstants,
  fusionUnits,
  fusionOperators,
} from '../../src/expression-catalog.ts';
import { translator, type Translate } from './i18n';
import { signatureContext } from '../../src/expression-language.ts';

const english = translator('en');
export const expressionTranslation = Facet.define<Translate, Translate>({
  combine: (values) => values[0] ?? english,
});

export function unitCompletions(t: Translate = english): Completion[] {
  return fusionUnits.map((label): Completion => ({
    label,
    type: 'keyword',
    detail: t(label === 'n' ? 'Paramood unitless suffix' : 'Fusion unit'),
  }));
}
export function builtinCompletions(t: Translate = english): Completion[] {
  return [
    ...fusionFunctions.map((f): Completion => ({
      label: f.name,
      type: 'function',
      detail: f.signature,
      info: [
        t(f.description),
        ...f.arguments.map((arg) => argumentInfo(arg, t)),
        returnsInfo(f, t),
        t('Example: {example}', { example: f.example }),
      ].join('\n'),
      apply(view, completion, from, to) {
        const following = view.state.sliceDoc(to).match(/^\s*\(/);
        const insert = f.name + (following ? '' : '()');
        view.dispatch({
          changes: { from, to, insert },
          selection: { anchor: from + f.name.length + (following ? following[0].length : 1) },
          annotations: pickedCompletion.of(completion),
        });
      },
    })),
    ...fusionConstants.map((c): Completion => ({
      label: c.name,
      type: 'constant',
      detail: `${c.value} ${c.unit || t('unitless')}`,
      info: [
        t(c.description),
        t('Dimension: {dimension}. Case-sensitive.', { dimension: t(c.dimension) }),
        t('Example: {example}', { example: c.example }),
      ].join('\n'),
    })),
    ...fusionOperators
      .filter((operator) => /^[a-z]+$/.test(operator))
      .map((label): Completion => ({ label, type: 'keyword', detail: t('Logical operator') })),
  ];
}
function argumentInfo(arg: FunctionArgument, t: Translate): string {
  return `${arg.name}: ${t(arg.type)} — ${t(arg.description)}`;
}

function returnsInfo(fn: FusionFunction, t: Translate): string {
  return t('Returns: {type}. {restriction}', {
    type: t(fn.returns),
    restriction: t(fn.restriction),
  });
}

export const expressionSignatureHelp = StateField.define<readonly Tooltip[]>({
  create: (state) =>
    signatureTooltips(
      state.doc.toString(),
      state.selection.main.head,
      state.facet(expressionTranslation),
    ),
  update(value, tr) {
    return tr.docChanged || tr.selection || tr.reconfigured
      ? signatureTooltips(
          tr.state.doc.toString(),
          tr.state.selection.main.head,
          tr.state.facet(expressionTranslation),
        )
      : value;
  },
  provide: (field) => showTooltip.computeN([field], (state) => state.field(field)),
});
function signatureTooltips(text: string, pos: number, t: Translate): readonly Tooltip[] {
  const context = signatureContext(text, pos);
  if (!context) return [];
  return [
    {
      pos,
      above: true,
      create: () => {
        const dom = document.createElement('div');
        dom.className = 'expression-signature';
        const signature = document.createElement('div');
        signature.className = 'expression-signature-label';
        signature.append(context.fn.name + '(');
        context.fn.arguments.forEach((arg, i) => {
          if (i) signature.append('; ');
          const span = document.createElement(i === context.argument ? 'strong' : 'span');
          span.textContent = arg.name;
          if (i === context.argument) span.className = 'expression-active-argument';
          signature.append(span);
        });
        signature.append(')');
        dom.append(signature);
        const description = document.createElement('div');
        description.textContent = t(context.fn.description);
        dom.append(description);
        context.fn.arguments.forEach((arg, i) => {
          const row = document.createElement('div');
          row.textContent = argumentInfo(arg, t);
          if (i === context.argument) row.className = 'expression-active-argument';
          dom.append(row);
        });
        const returns = document.createElement('div');
        returns.textContent = returnsInfo(context.fn, t);
        dom.append(returns);
        const example = document.createElement('div');
        example.textContent = t('Example: {example}', { example: context.fn.example });
        dom.append(example);
        dom.setAttribute('role', 'note');
        return { dom };
      },
    },
  ];
}
