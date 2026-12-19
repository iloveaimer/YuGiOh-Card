import test from 'node:test';
import assert from 'node:assert/strict';
import { artworkCrop } from '../artwork-crop.js';

const landscape = { naturalWidth: 2400, naturalHeight: 1600 };

test('正方形卡图默认取居中区域，大图仅在导出时等比缩小', () => {
  assert.deepEqual(artworkCrop(landscape, 1), {
    x: 400, y: 0, width: 1600, height: 1600, zoom: 1,
    cx: 1200, cy: 800, outputWidth: 1200, outputHeight: 1200,
  });
});

test('按卡框比例裁剪竖图，小尺寸卡图不放大', () => {
  const crop = artworkCrop({ naturalWidth: 450, naturalHeight: 900 }, 990 / 1100);
  assert.equal(crop.x, 0);
  assert.equal(crop.y, 200);
  assert.equal(crop.outputWidth, 450);
  assert.equal(crop.outputHeight, 500);
});

test('拖动越界时吸附到边缘，缩放后保持中心且不会露白', () => {
  const edge = artworkCrop(landscape, 1, 2, { cx: -100, cy: 4000 });
  assert.equal(edge.x, 0);
  assert.equal(edge.y, 800);
  const zoomed = artworkCrop(landscape, 1, 4, edge);
  assert.equal(zoomed.cx, edge.cx);
  assert.equal(zoomed.cy, edge.cy);
  const restored = artworkCrop(landscape, 1, 1, zoomed);
  assert.equal(restored.x, 0);
  assert.equal(restored.y, 0);
});

test('场地中心卡的长边受限，输出尺寸至少为一个像素', () => {
  const crop = artworkCrop(landscape, 1308 / 1907);
  assert.equal(crop.outputWidth, Math.round(1200 * 1308 / 1907));
  assert.equal(crop.outputHeight, 1200);
  const tiny = artworkCrop({ naturalWidth: 1, naturalHeight: 1 }, 1, 4);
  assert.equal(tiny.outputWidth, 1);
  assert.equal(tiny.outputHeight, 1);
});
