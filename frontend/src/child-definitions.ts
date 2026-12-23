import { fusionUnits } from '../../src/expression-catalog';
import { expressionTokens } from '../../src/expression-language';
import { parameterGroupPaths } from './parameter-tree';

const namePattern = /^[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё_0-9]*(?:\.[A-Za-zА-Яа-яЁё_0-9]+)*$/;

export function scopeChildDefinitions(text: string, prefix: string): string {
  const tokens = expressionTokens(text);
  const targets = new Set<number>();
  const declarations = new Set<string>();
  const nativeName = (name: string) => name.replaceAll('.', '_');
  let start = 0;
  let depth = 0;
  let assigned = false;
  for (const [index, token] of tokens.entries()) {
    if (!depth && text.slice(tokens[index - 1]?.to ?? 0, token.from).includes('\n')) {
      start = index;
      assigned = false;
    }
    if (!depth && token.value === ';') {
      start = index + 1;
      assigned = false;
    } else if (!depth && !assigned && token.value === '=') {
      const target = tokens[start];
      const operator = index - start === 2 && /^[+*/-]$/.test(tokens[start + 1].value);
      if (!target || !namePattern.test(target.value) || (index - start !== 1 && !operator))
        throw new Error('Expected name=expression');
      if (!parameterGroupPaths(`${prefix}_${nativeName(target.value)}`).length)
        throw new Error('Use nonempty name segments for nested parameters.');
      targets.add(start);
      declarations.add(nativeName(target.value));
      assigned = true;
    } else if (token.value === '(') depth++;
    else if (token.value === ')') depth--;
  }
  let result = '';
  let from = 0;
  for (const [index, token] of tokens.entries()) {
    const previous = tokens[index - 1];
    const unit =
      fusionUnits.includes(token.value) && (previous?.kind === 'number' || previous?.value === ')');
    const name = nativeName(token.value);
    if (
      targets.has(index) ||
      (token.kind === 'identifier' &&
        declarations.has(name) &&
        tokens[index + 1]?.value !== '(' &&
        !unit)
    ) {
      result += text.slice(from, token.from) + prefix + '_' + name;
      from = token.to;
    }
  }
  return result + text.slice(from);
}
