import test from 'node:test';
import assert from 'node:assert/strict';
import { createClassicCard } from '../../assets/demo/classic-cards.js';
import { readCardData } from '../card-format.js';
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
