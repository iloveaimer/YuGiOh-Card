import test from 'node:test';
import assert from 'node:assert/strict';
import { moveItem, planBatch, reviewCard, sharedFonts } from '../set-tools.js';

const sample = [
  { name: 'A', language: 'sc', package: 'OLD-01', font: 'xlsj', type: 'monster' },
  { name: 'B', language: 'jp', package: 'OLD-02', font: '', type: 'pendulum' },
  { name: 'C', language: 'tc', package: 'OLD-03', font: '', type: 'spell' },
];

test('套卡移动以目标位置为准，不改变原数组或丢失卡片关联信息', () => {
  const forward = moveItem(sample, 0, 2);
  assert.deepEqual(forward.map(card => card.name), ['B', 'C', 'A']);
  assert.equal(forward[2], sample[0]);
  assert.deepEqual(moveItem(forward, 2, 0), sample);
  for (const [from, to] of [[0, 0], [-1, 1], [0, 3], [0, 1.2]]) assert.equal(moveItem(sample, from, to), sample);
});

test('套卡批量编号按卡序连续，忽略重复勾选和未勾选的卡片', () => {
  const before = structuredClone(sample);
  const options = { indices: [2, 0, 0], renumber: true, prefix: ' GX01-SC ', start: 9, digits: 3 };
  assert.deepEqual(planBatch(sample, options), {
    changes: [
      { index: 0, patch: { package: 'GX01-SC009' } },
      { index: 2, patch: { package: 'GX01-SC010' } },
    ],
    collision: false,
  });
  assert.equal(planBatch(sample, { ...options, prefix: 'OLD-', digits: 2, start: 1 }).collision, true);
  assert.deepEqual(sample, before);
  for (const invalid of [{ indices: [] }, { indices: [3] }, { start: '' }, { digits: 0 }, { start: 999999 }]) {
    assert.throws(() => planBatch(sample, { ...options, ...invalid }));
  }
});

test('混合语言与灵摆批量样式取交集，只更新有变动的字段', () => {
  assert.deepEqual(sharedFonts([sample[0], sample[2]]), { custom2: 'fontCustom2' });
  assert.deepEqual(sharedFonts(sample), {});
  assert.deepEqual(planBatch(sample, { indices: [0, 1], rare: 'ur', font: '' }).changes, [
    { index: 0, patch: { font: '', rare: 'ur' } }, { index: 1, patch: { rare: 'ur' } },
  ]);
  assert.deepEqual(planBatch(sample, { indices: [1], font: '', rare: null }).changes, []);
  for (const change of [{ rare: 'hr' }, { font: 'xlsj' }]) {
    assert.throws(() => planBatch(sample, { indices: [0, 1], ...change }), /incompatibleCards/);
  }
});

test('校对仅检查当前类型适用的星级、阶级和连接箭头，保留 DIY 数据', () => {
  const card = Object.freeze({ name: '龙', type: 'monster', image: 'art.jpg', level: 0, rank: 4 });
  assert.deepEqual(reviewCard(card), ['checkLevel']);
  assert.deepEqual(reviewCard({ ...card, cardType: 'xyz' }), []);
  assert.deepEqual(reviewCard({ ...card, type: 'pendulum', pendulumType: 'xyz-pendulum', rank: 14 }), ['checkRank']);
  assert.deepEqual(reviewCard({ ...card, type: 'trap' }), []);
  for (const arrowList of [[], [1, 1], [9], [1.5]]) {
    assert.deepEqual(reviewCard({ ...card, cardType: 'link', arrowList }), ['checkLink']);
  }
  assert.deepEqual(reviewCard({ ...card, cardType: 'link', arrowList: [1, 8] }), []);
});

test('校对估算排版、标点和装饰框尺寸，跳过隐藏的灵摆效果及矢量图像素限制', () => {
  const card = {
    name: '[青眼の白龍(ブルーアイズ・ホワイト・ドラゴン)]', type: 'monster', image: 'art.jpg', level: 8,
    language: 'sc', description: '①：以「青眼白龙」为对象。', pendulumDescription: '②：'.repeat(150),
  };
  const size = { width: 1054, height: 1054 };
  assert.deepEqual(reviewCard(card, size), []);
  assert.deepEqual(reviewCard({ ...card, type: 'pendulum' }, size), ['checkSmallArt', 'checkPendulumFit']);
  const lines = count => Array(count).fill('发动。').join('\n');
  assert.deepEqual(reviewCard({ ...card, monsterType: '龙族/效果', atkBar: true, description: lines(7) }), ['checkBodyFit']);
  assert.deepEqual(reviewCard({ ...card, type: 'spell', description: lines(9) }), ['checkBodyFit']);
  assert.deepEqual(reviewCard({ ...card, type: 'pendulum', pendulumDescription: lines(5) }), ['checkPendulumFit']);
  assert.deepEqual(reviewCard({ ...card, image: 'data:image/svg+xml,...' }, { width: 56, height: 56 }), []);
  assert.deepEqual(reviewCard(card, { failed: true }), ['checkArtFailed']);
  assert.deepEqual(reviewCard({ ...card, description: '「未闭合' }), ['checkPunctuation']);
  assert.deepEqual(reviewCard({ ...card, name: '名'.repeat(15), description: '效果'.repeat(200) }),
    ['checkLongName', 'checkBodyFit']);
});
