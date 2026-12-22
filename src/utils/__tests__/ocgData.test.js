import test from 'node:test';
import assert from 'node:assert/strict';
import { YGOPRODECK_FRAME, fromYgocdb, fromYgoprodeck, parseOcgType, toPendulumType } from '../ocgData.js';

test('百鸽普通灵摆的卡类为 normal', () => {
  const TYPE_PENDULUM = 0x1000000;
  const result = parseOcgType(TYPE_PENDULUM, 'sc');
  assert.equal(result.type, 'pendulum');
  assert.equal(result.cardType, 'normal');
});

test('百鸽效果灵摆的卡类为 effect', () => {
  const TYPE_PENDULUM = 0x1000000;
  const TYPE_EFFECT = 0x20;
  const result = parseOcgType(TYPE_PENDULUM | TYPE_EFFECT, 'sc');
  assert.equal(result.cardType, 'effect');
});

test('灵摆刻度按 YGOPro 的高字节顺序读取，保留独立的零刻度', () => {
  // 左 8 右 4，等级 7
  const uneven = fromYgocdb({ data: { type: 0x1000001, level: 0x08040007, race: 8192 } }, 'sc', 'cn');
  assert.equal(uneven.level, 7);
  assert.equal(uneven.pendulumScale, 8);
  assert.equal(uneven.pendulumScaleRight, 4);
  const zero = fromYgocdb({ data: { type: 0x1000001, level: 0x08000007, race: 8192 } }, 'sc', 'cn');
  assert.equal(zero.pendulumScale, 8);
  assert.equal(zero.pendulumScaleRight, 0);
  // 左右相同的卡右刻度也应回填，而不是留空
  const even = fromYgocdb({ data: { type: 0x1000001, level: 0x04040007, race: 8192 } }, 'sc', 'cn');
  assert.equal(even.pendulumScale, 4);
  assert.equal(even.pendulumScaleRight, 4);
  // 非灵摆卡不产出刻度
  const monster = fromYgocdb({ data: { type: 0x11, level: 8, race: 8192 } }, 'sc', 'cn');
  assert.equal(monster.pendulumScaleRight, null);
});

test('通常灵摆映射为 normal-pendulum，而非 effect-pendulum', () => {
  assert.equal(toPendulumType('normal'), 'normal-pendulum');
  assert.equal(toPendulumType('effect'), 'effect-pendulum');
});

test('空卡类按通常灵摆处理', () => {
  assert.equal(toPendulumType(''), 'normal-pendulum');
  assert.equal(toPendulumType(undefined), 'normal-pendulum');
});

test('两种数据源对通常灵摆产出一致的 pendulumType', () => {
  const fromYgocdb = toPendulumType(parseOcgType(0x1000000, 'sc').cardType);
  const fromYgoprodeck = YGOPRODECK_FRAME.normal_pendulum[1];
  assert.equal(fromYgocdb, fromYgoprodeck);
});

test('超量灵摆取低字节为阶级，两个数据源均清空星级和箭头', () => {
  const cn = fromYgocdb({ data: { type: 0x1800021, level: 0x07070004, race: 8192 } }, 'sc', 'cn');
  const en = fromYgoprodeck({ frameType: 'xyz_pendulum', level: 4, scale: 7 });
  for (const card of [cn, en]) {
    assert.equal(card.rank, 4);
    assert.equal(card.level, 0);
    assert.equal(card.pendulumScale, 7);
    assert.equal(card.pendulumType, 'xyz-pendulum');
    assert.deepEqual(card.arrowList, []);
  }
  assert.equal(cn.monsterType, '龙族/超量/灵摆/效果');
});

test('通常灵摆保留灵摆标签，连接箭头按方向解析，魔法清除怪兽标记', () => {
  const normal = fromYgocdb({ data: { type: 0x1000011, race: 8192 } }, 'sc');
  assert.equal(normal.monsterType, '龙族/灵摆/通常');
  const link = fromYgocdb({ data: { type: 0x4000021 }, text: { types: '[↑][↙]' } }, 'sc');
  assert.deepEqual(link.arrowList, [1, 6]);
  const spell = fromYgocdb({ data: { type: 0x10002 } }, 'sc');
  assert.equal(spell.icon, 'quick-play');
  assert.equal(spell.atkBar, false);
  assert.equal(spell.pendulumScale, 0);
  assert.deepEqual(spell.arrowList, []);
});

test('星光体优先用卡名读音和假名种族，保留没有日文读音的效果原文', () => {
  const record = {
    data: { type: 0x21, race: 2, level: 3 },
    jp_name: '封印されしエクゾディア',
    jp_ruby: 'ふういんされしエクゾディア',
    text: { desc: '原文' },
  };
  const card = fromYgocdb(record, 'astral');
  assert.equal(card.name, record.jp_ruby);
  assert.equal(card.monsterType, 'マホウツカイゾク/コウカ');
  assert.equal(card.description, '原文');
  assert.equal(fromYgocdb(record, 'jp').name, record.jp_name);
  assert.equal(fromYgocdb({ ...record, jp_ruby: '' }, 'astral').name, record.jp_name);
});
