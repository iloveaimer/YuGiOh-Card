import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import skia from 'skia-canvas';
import { YugiohCard } from '../../../index.js';
import { edgeStyles } from '../../yugioh-card/overframe-edge.js';

const resourcePath = path.resolve('src/assets/yugioh-card');
const full = {
  enabled: true, full: true, src: '', ratio: 1, zoom: 1.5, x: 0, y: 256,
  frameOpacity: 0, opacity: 0.8, strokes: [],
};
const pixel = (ctx, x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);

test('外沿跟随卡型，前景和涂出的部分盖住外沿，旧卡与关闭超框保留原样', async t => {
  const art = new skia.Canvas(4, 4);
  const ctx = art.getContext('2d');
  ctx.fillStyle = '#f0f';
  ctx.fillRect(0, 0, 4, 4);
  const image = await art.toDataURL('png');
  const card = new YugiohCard({ skia, resourcePath, data: { image, cardType: 'normal' } });
  t.after(() => card.leafer.destroy());
  const sample = async (overframe, type = 'monster') => {
    card.setData({ overframe, type });
    await new Promise(resolve => card.leafer.waitViewCompleted(resolve));
    return pixel(card.leafer.canvas.context, 23, 800);
  };
  const original = await sample(null);
  const magenta = [255, 0, 255, 255];
  assert.deepEqual(await sample(full), magenta);
  const colors = new Set();
  for (const edge of edgeStyles) {
    colors.add(String(await sample({ ...full, edge })));
    assert.deepEqual(pixel(card.leafer.canvas.context, 680, 800), magenta);
    assert.equal(pixel(card.leafer.canvas.context, 0, 0)[3], 0);
  }
  assert.equal(colors.size, edgeStyles.length);
  const prism = { ...full, edge: 'prism' };
  const normal = await sample(prism);
  assert.notDeepEqual(await sample(prism, 'spell'), normal);
  assert.deepEqual(await sample({ ...prism, src: image }), magenta);
  const subject = { points: [0.178, 0.397], size: 0.06, erase: false };
  assert.deepEqual(await sample({ ...prism, strokes: [subject] }), magenta);
  assert.deepEqual(await sample({ ...prism, enabled: false }), original);
  assert.deepEqual(await sample(full), magenta);
});

test('两种模式均可柔化底图边缘，保留效果框透明度、金属线与独立前景', t => {
  const image = path.resolve('src/assets/image/blue-eyes-old.jpg');
  const card = new YugiohCard({ skia, resourcePath, data: { image } });
  t.after(() => card.leafer.destroy());
  for (const type of ['monster', 'pendulum']) {
    const layer = { ...full, frameOpacity: 1, softFrame: true };
    card.setData({ type, overframe: layer });
    const alpha = (x, y) => pixel(card.overframeLeaf.stencil.context, x, y)[3];
    assert.equal(alpha(695, 350), 255);
    assert.equal(alpha(695, 180), 0);
    assert.ok(alpha(695, 260) > 0 && alpha(695, 260) < 255);
    assert.equal(alpha(695, 1510), 0);
    assert.equal(alpha(695, 1600), 51);
    card.setData({ overframe: { ...layer, full: false, frameOpacity: 0.42 } });
    assert.ok(Math.abs(alpha(695, 350) - 148) <= 1);
    assert.equal(alpha(695, 390), 255);
    assert.equal(alpha(695, 1600), 0);
    card.setData({ overframe: { ...layer, full: false, softFrame: false } });
    assert.equal(alpha(695, 350), 0);
    card.setData({ overframe: { ...layer, src: image } });
    assert.equal(alpha(695, 350), 0);
  }
});

test('缩小方图时只收淡露出的图边，勾出的主体仍可越过渐变，投影不进入效果栏', t => {
  const image = path.resolve('src/assets/image/blue-eyes-old.jpg');
  const card = new YugiohCard({ skia, resourcePath, data: { image } });
  t.after(() => card.leafer.destroy());
  // 原图位置 x = 100，y = 319，右边与底边都延伸过插画窗。
  const layer = { ...full, x: 100, zoom: 1, softFrame: true };
  card.setData({ overframe: layer });
  const alpha = (x, y) => pixel(card.overframeLeaf.stencil.context, x, y)[3];
  assert.equal(alpha(695, 318), 0);
  assert.ok(alpha(695, 340) > 0 && alpha(695, 340) < 255);
  assert.ok(alpha(109, 800) > 0 && alpha(109, 800) < 255);
  assert.equal(alpha(170, 375), 255);
  assert.equal(alpha(1223, 1428), 255);
  assert.equal(alpha(695, 1714), 0);
  const strokes = [
    { points: [0.4, 0, 0.6, 0, 0.6, 0.2, 0.4, 0.2], polygon: true, erase: false },
    { points: [-0.05, 0.2], size: 0.02, erase: false },
    { points: [0.5, 0.85], size: 0.1, erase: false },
  ];
  card.setData({ overframe: { ...layer, strokes } });
  assert.equal(alpha(695, 340), 255);
  const relief = (x, y) => pixel(card.overframeLeaf.relief.context, x, y)[3];
  assert.ok(relief(696, 317) > 0);
  assert.equal(relief(696, 337), 0);
  assert.equal(relief(30, 615), 0);
  assert.equal(relief(797, 1575), 0);
  card.setData({ overframe: layer });
  assert.equal(card.overframeLeaf.relief.visible, false);
});
