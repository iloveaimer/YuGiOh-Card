import test from 'node:test';
import assert from 'node:assert/strict';
import { isForeignCard, normalizeForeignCard, readCardData, readCardFile } from '../card-format.js';

test('文件导入拒绝空对象、无关数据、非法类型和整套项目，保留各模板的合法格式', () => {
  const demo = { type: 'monster', cardType: 'normal', name: '初始卡' };
  for (const raw of [{}, { value: 1 }, { type: 'unknown' }, { name: '合集', cards: [] }, { format: 'yugioh-card-set' }]) {
    assert.throws(() => readCardFile(raw, demo), TypeError);
  }
  assert.equal(readCardFile({ cardName: '别名' }, demo).name, '别名');
  assert.equal(readCardFile({ name: '新卡' }, demo).name, '新卡');
  assert.equal(readCardFile({ image: 'image.jpg' }, { cardBack: false }).image, 'image.jpg');
  assert.equal(readCardFile({ logo: 'tcg' }, { logo: 'ocg' }).logo, 'tcg');
});

test('本项目数据不判定为外部格式', () => {
  assert.equal(isForeignCard({ cardType: 'normal', description: 'x' }), false);
});

test('缺少 cardType 且带 desc 时判定为外部格式', () => {
  assert.equal(isForeignCard({ desc: '效果文本', atk: 3000 }), true);
  assert.equal(isForeignCard({ cardName: '青眼白龙' }), true);
  assert.equal(isForeignCard(null), false);
  assert.equal(isForeignCard([{ desc: 'x' }]), false);
});

test('外部字段按别名归一', () => {
  const result = normalizeForeignCard({
    cardName: '青眼白龙',
    desc: '效果：破坏卡片',
    ATK: '3000',
    DEF: '2500',
    stars: '8',
    passcode: ' 89631139 ',
    art: 'https://example.com/a.png',
  });
  assert.deepEqual(result, {
    name: '青眼白龙',
    description: '效果：破坏卡片',
    atk: 3000,
    def: 2500,
    level: 8,
    password: '89631139',
    image: 'https://example.com/a.png',
  });
});

test('非法数值被丢弃，不写入 NaN', () => {
  const result = normalizeForeignCard({ desc: 'x', atk: '?', def: '-2' });
  assert.equal('atk' in result, false);
  assert.equal(result.def, -2);
});

test('不认识的字段不会混入', () => {
  const result = normalizeForeignCard({ desc: 'x', attribute: 'LIGHT', race: 'Dragon' });
  assert.equal('attribute' in result, false);
  assert.equal('race' in result, false);
});

test('统一导入时补齐默认值，卡密转字符串并拒绝会破坏表单的数据', () => {
  const defaults = { descriptionZoom: 1, arrowList: [] };
  const card = readCardData({ name: '示例', password: 12345678 }, defaults);
  assert.equal(card.password, '12345678');
  assert.equal(card.descriptionZoom, 1);
  assert.deepEqual(card.arrowList, []);
  for (const raw of [null, [], 42, { descriptionZoom: 'x' }, { arrowList: null }, { name: 1 }]) {
    assert.throws(() => readCardData(raw, defaults), TypeError);
  }
});

test('旧卡默认使用原始字号，导入英文字号时校验上下限', () => {
  const defaults = { nameZoom: 1, typeZoom: 1 };
  assert.deepEqual(readCardData({}, defaults), defaults);
  const custom = { nameZoom: 0.75, typeZoom: 1.25 };
  assert.deepEqual(readCardData(custom, defaults), custom);
  for (const raw of [{ nameZoom: 0.74 }, { typeZoom: 1.26 }, { typeZoom: '1' }]) {
    assert.throws(() => readCardData(raw, defaults), TypeError);
  }
});

test('灵摆右刻度与独立字号允许省略或置空，也能保留零刻度和边界值', () => {
  const defaults = { pendulumScaleRight: null, pendulumDescriptionZoom: null };
  assert.deepEqual(readCardData({}, defaults), defaults);
  assert.deepEqual(readCardData(defaults, {}), defaults);
  for (const data of [
    { pendulumScaleRight: 0, pendulumDescriptionZoom: 0.5 },
    { pendulumScaleRight: 13, pendulumDescriptionZoom: 1.5 },
  ]) {
    assert.deepEqual(readCardData(data, defaults), data);
  }
  for (const pendulumScaleRight of [-1, 1.5, 14, '1', false, NaN]) {
    assert.throws(() => readCardData({ pendulumScaleRight }, defaults), /Invalid pendulumScaleRight/);
  }
  for (const pendulumDescriptionZoom of [0.49, 1.51, '1', true, NaN]) {
    assert.throws(() => readCardData({ pendulumDescriptionZoom }, defaults), /Invalid pendulumDescriptionZoom/);
  }
});
