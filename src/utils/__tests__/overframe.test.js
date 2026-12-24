import assert from 'node:assert/strict';
import test from 'node:test';
import { readCardFile } from '../card-format.js';
import { createSetFile, readSetFile } from '../set-file.js';
import { cardArtwork, reviewCard } from '../set-tools.js';

const defaults = { type: 'monster', cardType: 'normal', image: '' };
const stroke = { points: [0.4, 0.1, 0.8, 0.2], size: 0.05, erase: false };
const layer = {
  enabled: true, full: false, src: '', ratio: 1, x: -56, y: 0, zoom: 1.2,
  opacity: 0.82, strokes: [stroke, { ...stroke, size: 0.03, erase: true }],
};

test('仅有独立前景的卡片，列表缩略图与整套校对使用同一图源', () => {
  const card = { ...defaults, overframe: { ...layer, src: 'foreground' } };
  assert.equal(cardArtwork(card), 'foreground');
  assert.ok(!reviewCard(card).includes('checkNoArt'));
  card.overframe.enabled = false;
  assert.equal(cardArtwork(card), '');
  assert.ok(reviewCard(card).includes('checkNoArt'));
});

test('单卡和套卡往返保留笔迹、独立透明前景及隐藏状态，不改变普通卡', () => {
  const src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+yRZkAAAAASUVORK5CYII=';
  const foreground = { ...layer, enabled: false, src, full: true, strokes: [], edge: 'rainbow', softFrame: false };
  const cards = [
    { ...defaults, name: '青眼白龙', image: 'blue-eyes.jpg', overframe: layer },
    { ...defaults, name: '强欲之壶', type: 'spell', overframe: foreground },
    { ...defaults, name: '神圣防护罩 - 反射镜力', type: 'trap' },
  ];
  const serialized = raw => JSON.parse(JSON.stringify(raw));
  for (const card of cards) assert.deepEqual(readCardFile(serialized(card), defaults), card);
  assert.deepEqual(readSetFile(serialized(createSetFile('示例', cards)), defaults), { title: '示例', cards });
  assert.equal(readCardFile({ name: '普通卡', overframe: null }, defaults).overframe, null);
});

test('拒绝异常出框参数、无效前景和不成对的笔迹坐标，整套导入也执行相同校验', () => {
  const first = { name: '普通卡' };
  for (const change of [
    { enabled: 'true' }, { full: 1 }, { opacity: 1.1 }, { ratio: 0 }, { x: NaN }, { y: Infinity },
    { edge: 'unknown' }, { edge: ['prism'] }, { softFrame: 'true' },
    { zoom: -1 }, { src: 'https://example.com/foreground.png' }, { src: 'data:image/svg+xml;base64,AA==' },
    { strokes: null }, { strokes: [null] }, { strokes: [{ ...stroke, erase: 0 }] },
    { src: 'data:image/png;base64,AA==' }, { frameOpacity: -1 }, { strokes: [{ ...stroke, polygon: true }] },
    { strokes: [{ ...stroke, size: 0 }] }, { strokes: [{ ...stroke, points: [0, 1, 2] }] },
    { strokes: [{ ...stroke, points: [0, NaN] }] }, { strokes: [{ ...stroke, points: [] }] },
  ]) {
    const card = { name: '青眼白龙', overframe: { ...layer, ...change } };
    assert.throws(() => readCardFile(card, defaults), TypeError);
    assert.throws(() => readSetFile(createSetFile('示例', [first, card]), defaults), TypeError);
  }
});
