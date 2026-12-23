import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import skia from 'skia-canvas';
import { YugiohCard } from '../../../index.js';

const resourcePath = path.resolve('src/assets/yugioh-card');
const image = path.resolve('src/assets/image/blue-eyes-old.jpg');
const full = {
  enabled: true, full: true, src: '', ratio: 1, zoom: 1.5, x: 0, y: 256,
  frameOpacity: 1, opacity: 0, strokes: [],
};

function createCard(t, type) {
  const card = new YugiohCard({ skia, resourcePath, data: { type, image, overframe: full } });
  t.after(() => card.leafer.destroy());
  const ctx = card.overframeLeaf.stencil.context;
  return { card, alpha: (x, y) => ctx.getImageData(x, y, 1, 1).data[3] };
}

test('灵摆图案贴合上栏金属边，两个正文区只受效果栏不透明度控制', t => {
  const { card, alpha } = createCard(t, 'pendulum');
  assert.equal(alpha(697, 1263), 255);
  assert.equal(alpha(697, 1264), 0);
  for (const frameOpacity of [1, 0.5, 0]) {
    for (const opacity of [0, 0.5, 1]) {
      card.setData({ overframe: { ...full, frameOpacity, opacity } });
      for (const y of [1277, 1350, 1504, 1518, 1700, 1910]) {
        assert.ok(Math.abs(alpha(697, y) - (1 - opacity) * 255) <= 1, `正文区 y=${y}`);
      }
    }
  }
});

test('局部涂满并开启辅助预览时，保留文字框角钉、灵摆刻度和金属分隔线', t => {
  const { card, alpha } = createCard(t, 'monster');
  const overframe = {
    ...full, full: false,
    strokes: [{ polygon: true, erase: false, points: [0, 0, 1, 0, 1, 1, 0, 1] }],
  };
  for (const type of ['monster', 'pendulum']) {
    card.setData({ type, overframe });
    card.drawOverframe(true);
    const pendulum = type === 'pendulum';
    for (const x of [102, 1291]) {
      assert.equal(alpha(x, pendulum ? 1523 : 1529), 0);
      assert.equal(alpha(x, 1900), 0);
      assert.equal(alpha(x, 1720), 255);
    }
    for (const y of [1505, 1517, 1911]) assert.equal(alpha(697, y), 0);
    if (pendulum) {
      for (const x of [102, 1291]) assert.equal(alpha(x, 1260), 0);
      for (const x of [145, 206, 1186, 1249]) assert.equal(alpha(x, 1350), 0);
      assert.equal(alpha(697, 1274), 0);
      assert.equal(alpha(697, 1350), 255);
    }
  }
});
