const effectFields = ['description', 'pendulumDescription'];
const trimmed = value => typeof value === 'string' ? value.trim() : '';

function countValues(cards, field) {
  const counts = new Map();
  for (const card of cards) {
    const value = trimmed(card[field]);
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

const duplicates = counts => [...counts.keys()].filter(value => counts.get(value) > 1);

// 校对与替换共用同一套边界。嵌套引号整段跳过，避免把内层文字当成独立卡名。
function* referencesIn(text) {
  if (typeof text !== 'string') return;
  let depth = 0;
  let start = -1;
  for (const { 0: mark, index } of text.matchAll(/[「」\r\n\u2028\u2029]/g)) {
    if (mark === '「') {
      start = depth === 0 ? index + 1 : -1;
      depth++;
    } else if (mark === '」') {
      if (depth === 0) continue;
      depth--;
      if (depth || start < 0) continue;
      const name = text.slice(start, index);
      if (name && name === name.trim()) yield { name, start, end: index };
    } else {
      depth = 0;
    }
  }
}

export function inspectCardSet(cards) {
  const names = countValues(cards, 'name');
  const references = [];
  cards.forEach((card, index) => {
    for (const field of effectFields) {
      if (field === 'pendulumDescription' && card.type && card.type !== 'pendulum') continue;
      for (const { name, start } of referencesIn(card[field])) {
        const count = names.get(name);
        const status = !count ? 'missing' : count === 1 ? 'matched' : 'ambiguous';
        references.push({ index, field, name, status, offset: start - 1 });
      }
    }
  });
  return { references, duplicateNames: duplicates(names), duplicateCodes: duplicates(countValues(cards, 'package')) };
}

function replaceReferences(text, previous, next) {
  let result = '';
  let offset = 0;
  for (const { name, start, end } of referencesIn(text)) {
    if (name !== previous) continue;
    result += text.slice(offset, start) + next;
    offset = end;
  }
  return offset ? result + text.slice(offset) : text;
}

export function renameInSet(cards, index, name, linked = true) {
  const next = trimmed(name);
  if (!Number.isInteger(index) || !cards[index] || !next || /[「」\r\n\u2028\u2029]/.test(name)) {
    throw new Error('invalidName');
  }
  const previous = trimmed(cards[index].name);
  if (next === previous) return cards.slice();
  const names = countValues(cards, 'name');
  if (names.has(next)) throw new Error('duplicateName');
  if (linked && names.get(previous) > 1) throw new Error('ambiguousName');

  return cards.map((card, i) => {
    const copy = { ...card };
    if (i === index) copy.name = next;
    if (linked && previous) {
      for (const field of effectFields) {
        if (field === 'pendulumDescription' && card.type && card.type !== 'pendulum') continue;
        if (typeof card[field] === 'string') copy[field] = replaceReferences(card[field], previous, next);
      }
    }
    return copy;
  });
}
