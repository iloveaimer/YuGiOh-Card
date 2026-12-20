import { readCardData } from './card-format.js';

// 套卡的文件格式独立于单张卡。cards 保持为可直接批量出图的标准卡片数组。
const format = 'yugioh-card-set';

export function createSetFile(title, cards) {
  return { format, version: 1, title, cards };
}

export function readSetFile(raw, defaults) {
  const list = Array.isArray(raw) ? raw : raw?.cards;
  if (!Array.isArray(list) || !list.length ||
      (!Array.isArray(raw) && (raw.format !== format || raw.version !== 1 || typeof raw.title !== 'string'))) {
    throw new TypeError('Expected a card set');
  }
  // 一次校验整套，避免遇到错误时只覆盖一部分现有卡片。
  const cards = list.map(item => {
    if (typeof item?.name !== 'string') throw new TypeError('Missing card name');
    const data = readCardData(item, defaults);
    for (const field of ['name', 'image', 'description', 'pendulumDescription', 'package']) {
      if (typeof data[field] !== 'string') throw new TypeError('Invalid card text');
    }
    if (!['monster', 'pendulum', 'spell', 'trap'].includes(data.type)) throw new TypeError('Invalid card type');
    return data;
  });
  return { title: raw.title?.trim() || '', cards };
}
