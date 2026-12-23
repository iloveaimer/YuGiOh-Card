import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import skia from 'skia-canvas';
import { YugiohCard } from '../../../index.js';
import { overframeRect } from '../../yugioh-card/overframe-layout.js';

const resourcePath = path.resolve('src/assets/yugioh-card');
const layer = {
  enabled: true, full: true, src: '', ratio: 1, x: 0, y: 256, zoom: 1.5,
  opacity: 0.8, strokes: [],
};

async function solidArt() {
  const canvas = new skia.Canvas(4, 4);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff00ff';
  ctx.fillRect(0, 0, 4, 4);
  return canvas.toDataURL('png');
}

function pixel(context, x, y) {
  return Array.from(context.getImageData(x, y, 1, 1).data);
}

test('极端拖动或缩小原图也要填满内框，独立前景可自由移到边缘', () => {
  for (const pendulum of [false, true]) {
    const [left, top, side] = pendulum ? [94, 364, 1205] : [170, 375, 1054];
    for (const ratio of [0.5, 1, 2]) {
      for (const offset of [-3000, 3000]) {
        const rect = overframeRect({ ...layer, zoom: 0.25, ratio, x: offset, y: offset }, pendulum);
        assert.ok(rect.x <= left && rect.x + rect.width >= left + side);
        assert.ok(rect.y <= top && rect.y + rect.height >= top + side);
        assert.equal(rect.width / rect.height, ratio);
      }
    }
  }
  const foreground = overframeRect({ ...layer, src: 'foreground.png', zoom: 0.25, x: 500 }, false);
  assert.ok(foreground.x > 1000);
  assert.equal(foreground.width, 1394 * 0.25);
});

test('出框插画盖住画框，保留圆角、文字和效果栏边线，关闭后恢复原卡', async t => {
  const card = new YugiohCard({ skia, resourcePath, data: { name: '青眼白龙', level: 8, attribute: 'light' } });
  t.after(() => card.leafer.destroy());
  const ready = () => new Promise(resolve => card.leafer.waitViewCompleted(resolve));
  await ready();
  const sample = (x, y) => pixel(card.leafer.canvas.context, x, y);
  const initial = [sample(45, 600), sample(710, 1510), sample(710, 1690)];
  const nameColor = card.nameLeaf.color;
  assert.ok(!card.overframeLeaf?.visible);

  const overframe = { ...layer, src: await solidArt() };
  card.setData({ overframe });
  await ready();
  const z = card.overframeLeaf.zIndex;
  assert.ok(z > card.maskLeaf.zIndex);
  for (const leaf of [card.nameLeaf, card.attributeLeaf, card.levelLeaf, card.descriptionLeaf, card.atkDefLinkLeaf]) {
    assert.ok(leaf.zIndex > z);
  }
  assert.equal(sample(0, 0)[3], 0);
  assert.deepEqual(sample(45, 600), [255, 0, 255, 255]);
  assert.deepEqual(sample(710, 1510), initial[1]);
  assert.notDeepEqual(sample(710, 1690), initial[2]);
  const result = await card.leafer.export('canvas', { screenshot: true });
  assert.deepEqual(pixel(result.data.context, 45, 600), sample(45, 600));
  assert.deepEqual(pixel(result.data.context, 710, 1690), sample(710, 1690));
  result.data.destroy();

  card.setData({ overframe: { ...overframe, enabled: false } });
  await ready();
  assert.ok(!card.overframeLeaf?.visible);
  assert.equal(card.nameLeaf.color, nameColor);
  assert.deepEqual([sample(45, 600), sample(710, 1510), sample(710, 1690)], initial);
  card.setData({ type: 'spell', icon: 'equip', overframe });
  assert.ok(card.spellTrapLeaf.zIndex > z);
  card.setData({ type: 'pendulum', overframe: { ...overframe, opacity: 1 } });
  const mask = card.overframeLeaf.stencil.context;
  assert.equal(pixel(mask, 700, 1350)[3], 0);
  assert.equal(pixel(mask, 700, 1670)[3], 0);
  card.setData({ type: 'monster', overframe: null });
  assert.ok(!card.overframeLeaf?.visible);
});

test('连接怪兽仅让主体遮住未点亮的箭头，切换方向、卡型和出框状态后不残留', async t => {
  const data = { cardType: 'link', arrowList: [1] };
  const card = new YugiohCard({ skia, resourcePath, data });
  t.after(() => card.leafer.destroy());
  const arrows = async patch => {
    card.setData(patch);
    await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
    const ctx = card.leafer.canvas.context;
    return [pixel(ctx, 695, 327), pixel(ctx, 1272, 901)]; // 上、右箭头中心
  };
  const original = await arrows({});
  const overframe = { ...layer, src: await solidArt() };
  const art = [255, 0, 255, 255];
  assert.deepEqual(await arrows({ overframe }), [original[0], art]);
  const switched = await arrows({ arrowList: [3] });
  assert.deepEqual(switched[0], art);
  assert.notDeepEqual(switched[1], art);
  assert.notDeepEqual(switched[1], original[1]);
  assert.deepEqual(await arrows({ type: 'spell' }), [art, art]);
  assert.deepEqual(await arrows({ type: 'monster', arrowList: [1], overframe: { ...overframe, full: false } }), original);
  assert.deepEqual(await arrows({ overframe: { ...overframe, enabled: false } }), original);
});

test('局部出框的笔画和擦除随卡图平移缩放，内框不被擦穿', async t => {
  const overframe = {
    ...layer, full: false, zoom: 1, y: -63,
    strokes: [
      { points: [0.2, 0.1, 0.8, 0.1], size: 0.08, erase: false },
      { points: [0.5, 0.1, 0.5, 0.5], size: 0.04, erase: true },
    ],
  };
  const data = { image: await solidArt(), overframe };
  const card = new YugiohCard({ skia, resourcePath, data });
  t.after(() => card.leafer.destroy());
  await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
  const alpha = (x, y) => pixel(card.overframeLeaf.stencil.context, x, y)[3];
  // 缩放为 1 时，卡图下沿贴住内框，笔迹高度为 35 + 1394 × 0.1。
  assert.equal(alpha(400, 174), 255);
  assert.equal(alpha(697, 174), 0);
  assert.equal(alpha(697, 697), 255);
  assert.equal(alpha(400, 310), 0);
  card.setData({ overframe: { ...overframe, zoom: 1.2, x: 100, y: 215 } });
  assert.equal(alpha(400, 174), 0);
  assert.equal(alpha(400, 306), 255);
  assert.equal(alpha(797, 306), 0);
});

test('半透明卡框可局部勾出，主图透明处不会再出现一份旧图', async t => {
  const image = new skia.Canvas(100, 100);
  const context = image.getContext('2d');
  context.fillStyle = '#f00';
  context.fillRect(10, 10, 15, 15);
  const data = {
    image: await image.toDataURL('png'),
    overframe: {
      ...layer, zoom: 1.46, frameOpacity: 0.5,
      strokes: [{ polygon: true, erase: false, points: [0.17, 0.1, 0.24, 0.1, 0.24, 0.2, 0.17, 0.2] }],
    },
  };
  const card = new YugiohCard({ skia, resourcePath, data });
  t.after(() => card.leafer.destroy());
  await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
  const sample = (x, y) => pixel(card.leafer.canvas.context, x, y);
  assert.deepEqual(sample(80, 300), [255, 0, 0, 255]);
  assert.notDeepEqual(sample(330, 530), [255, 0, 0, 255]);
  assert.ok(Math.abs(pixel(card.overframeLeaf.stencil.context, 30, 600)[3] - 128) <= 1);
  card.setData({ overframe: { ...layer, full: false, src: await solidArt() } });
  await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
  assert.deepEqual(sample(600, 700), [255, 0, 255, 255]);
});
