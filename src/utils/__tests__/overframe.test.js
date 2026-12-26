import assert from 'node:assert/strict';
import test from 'node:test';
import { overframeComposition, readCardFile } from '../card-format.js';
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

test('两种出框构图独立保存，不重复写入图源、边框或编辑器临时状态', () => {
  const original = { ...layer, edge: 'silver', frameOpacity: 0.42, softFrame: true, alternate: {}, future: [] };
  const alternate = overframeComposition(original);
  assert.deepEqual(alternate, {
    x: -56, y: 0, zoom: 1.2, opacity: 0.82, frameOpacity: 0.42, softFrame: true, strokes: layer.strokes,
  });
  alternate.strokes.pop();
  assert.equal(original.strokes.length, 2);
  const card = {
    ...defaults, name: '青眼白龙', image: 'blue-eyes.jpg',
    overframe: { ...layer, edge: 'silver', full: true, y: 256, zoom: 1.46, strokes: [], alternate },
  };
  const serialized = raw => JSON.parse(JSON.stringify(raw));
  assert.deepEqual(readCardFile(serialized(card), defaults), card);
  assert.deepEqual(readSetFile(serialized(createSetFile('示例', [card])), defaults).cards, [card]);
});

test('拒绝异常出框参数、无效前景和不成对的笔迹坐标，整套导入也执行相同校验', () => {
  const first = { name: '普通卡' };
  const composition = overframeComposition(layer);
  for (const change of [
    { enabled: 'true' }, { full: 1 }, { opacity: 1.1 }, { ratio: 0 }, { x: NaN }, { y: Infinity },
    { edge: 'unknown' }, { edge: ['prism'] }, { softFrame: 'true' },
    { zoom: -1 }, { src: 'https://example.com/foreground.png' }, { src: 'data:image/svg+xml;base64,AA==' },
    { strokes: null }, { strokes: [null] }, { strokes: [{ ...stroke, erase: 0 }] },
    { src: 'data:image/png;base64,AA==' }, { frameOpacity: -1 }, { strokes: [{ ...stroke, polygon: true }] },
    { strokes: [{ ...stroke, size: 0 }] }, { strokes: [{ ...stroke, points: [0, 1, 2] }] },
    { strokes: [{ ...stroke, points: [0, NaN] }] }, { strokes: [{ ...stroke, points: [] }] },
    { alternate: [] }, { alternate: 'invalid' }, { alternate: {} }, { alternate: layer },
    { alternate: { ...composition, alternate: composition } }, { alternate: { ...composition, src: '' } },
    { alternate: { ...composition, edge: 'prism' } }, { alternate: { ...composition, ratio: 1 } },
    { alternate: { ...composition, x: Infinity } }, { alternate: { ...composition, softFrame: 1 } },
    { alternate: { ...composition, strokes: [{ ...stroke, points: [0, 1, 2] }] } },
  ]) {
    const card = { name: '青眼白龙', overframe: { ...layer, ...change } };
    assert.throws(() => readCardFile(card, defaults), TypeError);
    assert.throws(() => readSetFile(createSetFile('示例', [first, card]), defaults), TypeError);
  }
});
