import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import skia from 'skia-canvas';
import { RushDuelCard, YugiohCard, YugiohSeries2Card } from '../../../index.js';

const resourcePath = path.resolve('src/assets/yugioh-card');

async function render(t, Card, data) {
  const card = new Card({ skia, resourcePath, data });
  t.after(() => card.leafer.destroy());
  await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
  return card;
}

test('三套模板的防伪标位于正文和攻守栏下方，右边距与下边距一致', async t => {
  for (const Card of [YugiohCard, YugiohSeries2Card, RushDuelCard]) {
    const card = await render(t, Card, { laser: 'laser1' });
    const { x, y, width, height } = card.laserLeaf.getBounds('box', 'world');
    assert.equal(width, 72);
    assert.equal(height, 72);
    assert.equal(card.cardWidth - x - width, 46);
    assert.equal(card.cardHeight - y - height, 46);
    card.setData({ laser: '' });
    assert.equal(card.laserLeaf.visible, false);
  }
});

test('长英文卡名在字号范围内始终为一行，种族行和正文不重叠', async t => {
  const card = await render(t, YugiohCard, {
    language: 'en', name: 'Number iC1000: Numerounius Numerounia',
    monsterType: 'Fiend/Xyz/Effect', description: 'Test',
  });
  const original = card.nameLeaf.fontSize;
  for (const zoom of [0.75, 1.25, 1]) {
    card.setData({ nameZoom: zoom, typeZoom: zoom });
    assert.equal(card.nameLeaf.currentLine, 0);
    assert.equal(card.nameLeaf.fontSize, original * zoom);
    assert.ok(card.nameLeaf.x + card.nameLeaf.bounds.width < card.attributeLeaf.x);
    assert.equal(card.effectLeaf.fontSize, 52 * zoom);
    assert.ok(card.effectLeaf.y + card.effectLeaf.bounds.height <= card.descriptionLeaf.y);
  }
  card.setData({ type: 'spell', icon: 'equip' });
  const icon = card.spellTrapLeaf.children[1];
  const iconY = icon.y;
  card.setData({ typeZoom: 1.25 });
  assert.equal(icon.y, iconY);
  assert.equal(card.spellTrapLeaf.children[0].fontSize, 88);
});

test('三套模板按实际字宽压缩长卡名，保持单行和原字高', async t => {
  for (const Card of [YugiohCard, YugiohSeries2Card, RushDuelCard]) {
    const card = await render(t, Card, { name: '青眼白龙', attribute: 'light' });
    const leaf = card.nameLeaf;
    const originalHeight = leaf.bounds.height;
    for (const name of ['混沌虚数No.1000 梦幻虚光神 源数天灵·源数天地', '★'.repeat(23), 'WWW'.repeat(15), '龙\r\n龙']) {
      card.setData({ name });
      assert.equal(leaf.currentLine, 0);
      assert.equal(leaf.bounds.height, originalHeight);
      assert.equal(leaf.group.scaleY, 1);
      const box = leaf.group.getBounds('content', 'world');
      assert.ok(box.x + box.width < card.attributeLeaf.x);
      if (!name.includes('\n')) assert.ok(Math.abs(box.width - leaf.width) < 1);
      assert.equal(card.data.name, name);
    }
    card.setData({ name: '青眼白龙' });
    assert.equal(leaf.group.scaleX, 1);
  }
});

test('注音标记不占卡名宽度，短名的对齐按实际绘制位置生效', async t => {
  for (const Card of [YugiohCard, YugiohSeries2Card]) {
    const card = await render(t, Card, {
      language: 'jp', name: '[青眼(ブルーアイズ)]の[白龍(ホワイト・ドラゴン)]',
    });
    const leaf = card.nameLeaf;
    assert.equal(leaf.group.scaleX, 1);
    assert.equal(leaf.currentLine, 0);
    for (const [align, offset] of [['left', 0], ['center', 0.5], ['right', 1]]) {
      card.setData({ align });
      const box = leaf.group.getBounds('content', 'world');
      assert.ok(Math.abs(box.x - leaf.x - (leaf.width - box.width) * offset) < 1);
    }
  }
});

test('硬换行和连续长文在导出前直接适配效果框，删短后恢复手动字号', async t => {
  for (const Card of [YugiohCard, YugiohSeries2Card, RushDuelCard]) {
    const card = await render(t, Card, {
      monsterType: '龙族/效果', atkBar: true, descriptionZoom: 1.1,
    });
    for (const type of ['monster', 'spell', 'trap']) {
      for (const description of ['①：效果。\n'.repeat(12).trim(), '从卡组把1张卡加入手卡。'.repeat(33)]) {
        card.setData({ type, description });
        const leaf = card.descriptionLeaf;
        const box = leaf.group.getBounds('content', 'world');
        const bottom = Card === RushDuelCard ? 1890 : Card === YugiohCard && type === 'monster' ? 1839 : 1900;
        assert.ok(box.y + box.height <= bottom + 0.01);
        assert.ok(leaf.bounds.width <= leaf.width + 0.01);
        assert.equal(leaf.group.scaleX, leaf.group.scaleY);
        assert.equal(leaf.textScale, 1);
        assert.equal(card.data.descriptionZoom, 1.1);
        assert.equal(card.data.description, description);
      }
    }
    card.setData({ description: '抽一张卡。' });
    assert.equal(card.descriptionLeaf.group.scaleX, 1);
    assert.equal(card.descriptionLeaf.fontScale, 1.1);
  }
});

test('灵摆与怪兽各自按框重排，手动字号联动值不受影响', async t => {
  const long = '①：从卡组抽一张卡。\n'.repeat(9);
  const card = await render(t, YugiohCard, {
    type: 'pendulum', pendulumDescription: long, description: '怪兽效果', pendulumDescriptionZoom: null,
  });
  const main = card.descriptionLeaf;
  const pendulum = card.pendulumDescriptionLeaf;
  assert.ok(pendulum.group.scaleX < 1 && pendulum.bounds.height <= 200.01);
  assert.equal(main.group.scaleX, 1);
  card.setData({ description: long, pendulumDescription: '灵摆效果' });
  assert.equal(pendulum.group.scaleX, 1);
  assert.ok(main.group.scaleX < 1 && main.y + main.bounds.height <= 1839.01);
  assert.equal(card.data.pendulumDescriptionZoom, null);
  assert.equal(card.data.descriptionZoom, 1);
});

test('星光体使用注音读法和全角符号，长数值不会遮住攻守标记', async t => {
  const card = await render(t, YugiohCard, {
    language: 'astral', name: '[封印(ふういん)]されし', monsterType: 'マホウツカイゾク/コウカ',
    description: '[効果(こうか)]1', atk: 10000, def: 1000,
  });
  assert.equal(card.nameLeaf.text, 'ふういんされし');
  assert.equal(card.effectLeaf.text, '【マホウツカイゾク／コウカ】');
  assert.equal(card.descriptionLeaf.text, 'こうか１');
  assert.equal(card.data.description, '[効果(こうか)]1');
  const [, atk, def] = card.atkDefLinkLeaf.children;
  assert.equal(atk.text, '１００００');
  assert.equal(atk.scaleX, 0.8);
  assert.equal(def.scaleX, 1);
  card.setData({ language: 'jp' });
  assert.equal(atk.scaleX, 1);
  assert.equal(card.descriptionLeaf.text, card.data.description);
});

test('灵摆右刻度和字号默认联动，独立设置后可恢复联动', async t => {
  const card = await render(t, YugiohCard, {
    type: 'pendulum', pendulumScale: 8, descriptionZoom: 0.8,
    pendulumDescription: '灵摆效果', description: '怪兽效果',
  });
  const scales = () => card.pendulumLeaf.children.map(leaf => String(leaf.text));
  assert.deepEqual(scales(), ['8', '8']);
  assert.equal(card.pendulumDescriptionLeaf.fontScale, 0.8);

  card.setData({ pendulumScaleRight: 0, pendulumDescriptionZoom: 1.2 });
  card.setData({ pendulumScale: 13, descriptionZoom: 0.9 });
  assert.deepEqual(scales(), ['13', '0']);
  assert.equal(card.pendulumDescriptionLeaf.fontScale, 1.2);
  assert.equal(card.descriptionLeaf.fontScale, 0.9);

  card.setData({ language: 'astral' });
  assert.deepEqual(scales(), ['１３', '０']);
  card.setData({ pendulumScaleRight: null, pendulumDescriptionZoom: null });
  assert.deepEqual(scales(), ['１３', '１３']);
  assert.equal(card.pendulumDescriptionLeaf.fontScale, 0.9);
});

test('二期魔陷默认靠左并保留手动对齐，攻守可显示 X000', async t => {
  const card = await render(t, YugiohSeries2Card, { type: 'spell', name: '強欲な壺' });
  for (const type of ['spell', 'trap']) {
    card.setData({ type });
    assert.equal(card.nameLeaf.textAlign, 'left');
    assert.equal(card.nameLeaf.x, 147);
  }
  card.setData({ align: 'right' });
  assert.equal(card.nameLeaf.textAlign, 'right');
  card.setData({ type: 'monster', atk: -2, def: -2 });
  for (const stat of card.atkDefLeaf.children) assert.match(stat.text, /X000$/);
});
