import test from 'node:test';
import assert from 'node:assert/strict';
import { readCardFile } from '../card-format.js';
import { createSetFile, readSetFile } from '../set-file.js';

const defaults = { type: 'monster', image: '', description: '', pendulumDescription: '', package: '' };

test('外部单卡归一化后可加入套卡并重新打开', () => {
  const card = readCardFile({ name: '灯塔', package: 123, image: null, description: null }, defaults);
  assert.deepEqual(card, { ...defaults, name: '灯塔', package: '123' });
  const file = JSON.parse(JSON.stringify(createSetFile('雾港', [card])));
  assert.deepEqual(readSetFile(file, defaults).cards, [card]);
  for (const field of ['description', 'image', 'package', 'pendulumDescription']) {
    assert.throws(() => readCardFile({ name: '灯塔', [field]: [] }, defaults), TypeError);
  }
});

test('套卡 JSON 往返保留卡序、卡图和灵摆效果', () => {
  const cards = [
    { ...defaults, name: '灯塔', type: 'spell', package: 'MST-001', image: 'data:image/png;base64,AA==' },
    { ...defaults, name: '帆船', type: 'pendulum', pendulumScaleRight: 0, pendulumDescription: '选择「灯塔」。' },
  ];
  const file = JSON.parse(JSON.stringify(createSetFile(' 雾港 ', cards)));
  assert.equal(file.format, 'yugioh-card-set');
  assert.equal(file.version, 1);
  assert.deepEqual(readSetFile(file, defaults), { title: '雾港', cards });
});

test('批量出图数组可直接导入，沿用单卡默认值和卡密格式', () => {
  const cards = [{ name: '航标', password: 12345678 }];
  assert.deepEqual(readSetFile(cards, defaults), {
    title: '',
    cards: [{ ...defaults, name: '航标', password: '12345678' }],
  });
  assert.equal(cards[0].password, 12345678);
});

test('拒绝空套卡、单卡和不兼容的文件封装', () => {
  const file = createSetFile('雾港', [{ name: '灯塔' }]);
  for (const raw of [
    null, [], file.cards[0], { cards: file.cards }, { ...file, cards: [] },
    { ...file, format: 'other' }, { ...file, version: 2 }, { ...file, title: 1 },
  ]) {
    assert.throws(() => readSetFile(raw, defaults), TypeError);
  }
});

test('后续卡片缺名、字段错误或不符合单卡校验时拒绝整套导入', () => {
  const first = { name: '灯塔', password: 12345678 };
  for (const invalid of [
    null, {}, { name: 1 }, { name: '帆船', type: 'unknown' }, { name: '帆船', description: [] },
    { name: '帆船', image: {} }, { name: '帆船', pendulumScaleRight: -1 },
  ]) {
    const file = createSetFile('雾港', [first, invalid]);
    assert.throws(() => readSetFile(file, defaults), TypeError);
    assert.deepEqual(first, { name: '灯塔', password: 12345678 });
  }
});
