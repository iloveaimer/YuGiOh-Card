// 批量编辑与单卡编辑共用字体和罕贵度范围。
export const FONT_OPTIONS = {
  sc: { custom1: 'fontCustom1', custom2: 'fontCustom2', xlsj: 'fontXlsj', fzlb: 'fontFzlb', hklsw7: 'fontHklsw7', kt: 'fontKt' },
  tc: { custom2: 'fontCustom2', xlsf: 'fontXlsf', hklsw5: 'fontHklsw5', hktfw5: 'fontHktfw5' },
  jp: { dfgls4: 'fontDfgls4', dfgls5: 'fontDfgls5', rodin: 'fontRodin' },
};

export function standardRarities(type) {
  return type === 'pendulum' ? ['ur', 'gr', 'ser', 'gser', 'pser'] : ['dt', 'ur', 'gr', 'hr', 'ser', 'gser', 'pser'];
}

export function sharedFonts(cards) {
  const first = FONT_OPTIONS[cards[0]?.language] || {};
  return Object.fromEntries(Object.entries(first).filter(([font]) =>
    cards.every(card => Object.hasOwn(FONT_OPTIONS[card.language] || {}, font))));
}

export function moveItem(list, from, to) {
  if (from === to || ![from, to].every(i => Number.isInteger(i) && i >= 0 && i < list.length)) return list;
  const moved = list.slice();
  moved.splice(to, 0, moved.splice(from, 1)[0]);
  return moved;
}

// 预览和应用使用同一份计划。编号顺序总是跟随卡片在套卡中的位置。
export function planBatch(cards, { indices, renumber, prefix, start, digits, font, rare }) {
  const selected = new Set(indices);
  if (!selected.size || [...selected].some(i => !Number.isInteger(i) || i < 0 || i >= cards.length)) {
    throw new TypeError('selectCards');
  }
  if (renumber && (!Number.isInteger(start) || start < 0 || start + selected.size - 1 > 999999 ||
    !Number.isInteger(digits) || digits < 1 || digits > 6 || typeof prefix !== 'string')) {
    throw new TypeError('invalidNumbering');
  }
  const changes = [];
  const used = new Set(cards.filter((_, i) => !selected.has(i)).map(card => card.package?.trim()));
  let collision = false;
  let number = start;
  cards.forEach((card, index) => {
    if (!selected.has(index)) return;
    const patch = {};
    if (font != null) {
      if (font && font !== 'custom' && !Object.hasOwn(FONT_OPTIONS[card.language] || {}, font)) {
        throw new TypeError('incompatibleCards');
      }
      if (card.font !== font) patch.font = font;
    }
    if (rare != null) {
      if (rare && !standardRarities(card.type).includes(rare)) throw new TypeError('incompatibleCards');
      if (card.rare !== rare) patch.rare = rare;
    }
    if (renumber) {
      const code = prefix.trim() + String(number++).padStart(digits, '0');
      if (used.has(code)) collision = true;
      if (card.package !== code) patch.package = code;
    }
    if (Object.keys(patch).length) changes.push({ index, patch });
  });
  return { changes, collision };
}

// 以标准卡框在 1× 下的可用宽高估算排版压力，不直接禁止自定义排版。
const textWidth = text => {
  const visible = text.replace(/\[([^\]()]+)\([^()]*\)\]/g, '$1');
  let width = 0;
  for (const ch of visible) width += ch.codePointAt(0) < 128 ? 0.55 : 1;
  return width;
};

function denseEffect(card, text, pendulum) {
  const zoom = pendulum ? card.pendulumDescriptionZoom ?? card.descriptionZoom : card.descriptionZoom;
  const size = 36 * (zoom || 1);
  const width = pendulum ? 950 : 1175;
  const monster = ['monster', 'pendulum'].includes(card.type);
  const bottom = monster && card.atkBar ? 1839 : 1900;
  const height = pendulum ? 200 : bottom - 1528 - (monster && card.monsterType ? 53 : 0);
  const lines = text.split(/\r\n?|\n/).reduce((count, line, i) => count +
    (card.firstLineCompress && !i && !pendulum ? 1 : Math.max(1, Math.ceil(textWidth(line) * (size + 2) / width))), 0);
  return lines * size * 1.2 > height;
}

function punctuationIssue(text, language) {
  if (['sc', 'tc', 'jp'].includes(language) && /[\u3400-\u9fff][,;:!?]/u.test(text)) return true;
  const pairs = { '「': '」', '『': '』', '【': '】', '（': '）' };
  const stack = [];
  for (const char of text.match(/[「」『』【】（）]/gu) || []) {
    if (pairs[char]) stack.push(pairs[char]);
    else if (stack.pop() !== char) return true;
  }
  return !!stack.length;
}

export function cardArtwork(card) {
  return card.image || (card.overframe?.enabled && card.overframe.src) || '';
}

export function reviewCard(card, imageSize) {
  const issues = [];
  if (!card.name?.trim()) issues.push('checkEmptyName');
  else if (textWidth(card.name) * (card.nameZoom || 1) > 14) issues.push('checkLongName');
  const image = cardArtwork(card);
  if (!image) issues.push('checkNoArt');
  else if (imageSize?.failed) issues.push('checkArtFailed');
  else if (imageSize && !/^data:image\/svg\+xml|\.svg(?:[?#]|$)/i.test(image)) {
    const target = card.type === 'pendulum' ? 1205 : 1054;
    if (Math.min(imageSize.width, imageSize.height) < target) issues.push('checkSmallArt');
  }
  if (card.type === 'monster' || card.type === 'pendulum') {
    const kind = card.type === 'pendulum' ? card.pendulumType : card.cardType;
    if (kind === 'link') {
      const arrows = card.arrowList || [];
      if (!arrows.length || new Set(arrows).size !== arrows.length ||
        arrows.some(n => !Number.isInteger(n) || n < 1 || n > 8)) issues.push('checkLink');
    } else {
      const xyz = kind === 'xyz' || kind === 'xyz-pendulum';
      const amount = xyz ? card.rank : card.level;
      if (!Number.isInteger(amount) || amount < 1 || amount > 13) issues.push(xyz ? 'checkRank' : 'checkLevel');
    }
  }
  const body = typeof card.description === 'string' ? card.description : '';
  const pendulum = card.type === 'pendulum' && typeof card.pendulumDescription === 'string' ? card.pendulumDescription : '';
  if (body && denseEffect(card, body, false)) issues.push('checkBodyFit');
  if (pendulum && denseEffect(card, pendulum, true)) issues.push('checkPendulumFit');
  if ([body, pendulum].some(text => punctuationIssue(text, card.language))) issues.push('checkPunctuation');
  return issues;
}
