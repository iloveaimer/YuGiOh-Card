import test from 'node:test';
import assert from 'node:assert/strict';
import { createClassicCard, createClassicSet } from '../../assets/demo/classic-cards.js';
import { readCardData } from '../card-format.js';
import { inspectCardSet } from '../card-set.js';
import { CARD_ICONS, cardIcon } from '../card-symbols.js';
import { fromYgocdb, fromYgoprodeck } from '../ocgData.js';

test('通常无图标，永续是魔法与陷阱唯一通用的子类图标', () => {
  assert.deepEqual(CARD_ICONS.spell, ['', 'equip', 'field', 'quick-play', 'ritual', 'continuous']);
  assert.deepEqual(CARD_ICONS.trap, ['', 'continuous', 'counter']);
  for (const type of ['spell', 'trap']) {
    for (const icon of CARD_ICONS[type]) assert.equal(cardIcon(type, icon), icon);
  }
});

test('导入和卡库检索都清除不属于该类型的图标', () => {
  assert.equal(readCardData({ type: 'trap', icon: 'field' }).icon, '');
  assert.equal(readCardData({ type: 'spell', icon: 'counter' }).icon, '');
  assert.equal(readCardData({ type: 'trap', icon: 'counter' }).icon, 'counter');
  assert.equal(fromYgocdb({ data: { type: 0x100002 } }, 'sc').icon, '');
  assert.equal(fromYgocdb({ data: { type: 0x100004 } }, 'sc').icon, 'counter');
  assert.equal(fromYgoprodeck({ frameType: 'trap', race: 'Equip' }).icon, '');
  assert.equal(fromYgoprodeck({ frameType: 'spell', race: 'Equip' }).icon, 'equip');
});

test('魔陷示例按卡密与数据库编号配图，不沿用青眼白龙的数值和图标', () => {
  const base = { atkBar: true, atk: 3000, def: 2500, attribute: 'light', level: 8, icon: 'field' };
  for (const [type, name, password, cid] of [
    ['spell', '强欲之壶', '55144522', 4844],
    ['trap', '神圣防护罩 - 反射镜力', '44095762', 4887],
  ]) {
    const card = createClassicCard(type, 'sc', base, n => 'image/' + n);
    assert.deepEqual([card.name, card.password, card.image], [name, password, 'image/' + cid]);
    assert.deepEqual([card.type, card.icon, card.attribute, card.level, card.atkBar], [type, '', '', 0, false]);
    for (const lang of ['sc', 'tc', 'jp', 'en', 'kr', 'astral']) {
      const variant = createClassicCard(type, lang, base, String);
      assert.equal(variant.language, lang);
      assert.ok(variant.name && variant.description);
    }
  }
  assert.equal(base.atk, 3000);
});

test('经典三卡按怪兽、魔法、陷阱排列，仅魔法和陷阱依赖图源，彼此无联动', () => {
  const base = {
    language: 'sc', type: 'monster', image: 'blue-eyes-old.jpg', password: '89631139',
    atkBar: true, atk: 3000, def: 2500, level: 8, attribute: 'light', arrowList: [],
  };
  const { title, cards } = createClassicSet(base, String);
  assert.equal(title, '经典三卡');
  assert.deepEqual(cards.map(({ type, name, password, image }) => [type, name, password, image]), [
    ['monster', '青眼白龙', '89631139', 'blue-eyes-old.jpg'],
    ['spell', '强欲之壶', '55144522', '4844'],
    ['trap', '神圣防护罩 - 反射镜力', '44095762', '4887'],
  ]);
  assert.deepEqual(inspectCardSet(cards), { references: [], duplicateNames: [], duplicateCodes: [] });
  cards[0].name = '改名';
  cards[0].arrowList.push('↑');
  assert.deepEqual(base.arrowList, []);
  assert.deepEqual(cards[1].arrowList, []);
  const restored = createClassicSet(base, String);
  assert.equal(restored.cards[0].name, '青眼白龙');
  assert.deepEqual(restored.cards[0].arrowList, []);
});

test('经典三卡各语言的卡名、怪兽种族与说明同步切换，未知语言回退简中', () => {
  const base = { language: 'sc', name: '原名', monsterType: '原种族', description: '原说明' };
  for (const [language, name, race, spell, trap] of [
    ['sc', '青眼白龙', '龙族/通常', '强欲之壶', '神圣防护罩 - 反射镜力'],
    ['tc', '青眼白龍', '龍族/通常', '強欲之壺', '神聖防護罩 - 反射鏡力'],
    ['jp', '青眼の白龍', 'ドラゴン族/通常', '強欲な壺', '聖なるバリア －ミラーフォース－'],
    ['en', 'Blue-Eyes White Dragon', 'Dragon/Normal', 'Pot of Greed', 'Mirror Force'],
    ['kr', '푸른 눈의 백룡', '드래곤족/일반', '욕망의 항아리', '성스러운 방어막 거울의 힘'],
    ['astral', 'ブルーアイズ・ホワイト・ドラゴン', 'ドラゴンゾク/ツウジョウ', 'ゴウヨクナツボ', 'セイナルバリア －ミラーフォース－'],
  ]) {
    const { cards } = createClassicSet(base, String, language);
    assert.deepEqual(cards.map(card => card.name), [name, spell, trap]);
    assert.deepEqual(cards.map(card => card.monsterType), [race, '', '']);
    assert.ok(cards.every(card => card.language === language && card.description && card.description !== '原说明'));
  }
  assert.deepEqual(createClassicSet(base, String, 'unknown'), createClassicSet(base, String));
});
