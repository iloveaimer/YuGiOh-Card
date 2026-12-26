import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import skia from 'skia-canvas';
import { YugiohCard } from '../../../index.js';

test('超框卡根据字色选择描边，渐变卡名和单色注音各自保持对比', t => {
  const overframe = {
    enabled: true, full: false, src: '', ratio: 1, zoom: 1, x: 0, y: 0, opacity: 0.8, strokes: [],
  };
  const card = new YugiohCard({
    skia, resourcePath: path.resolve('src/assets/yugioh-card'),
    data: {
      language: 'jp', name: '[青眼(ブルーアイズ)]の[白龍(ホワイト・ドラゴン)]',
      image: path.resolve('src/assets/image/blue-eyes-old.jpg'), overframe,
    },
  });
  t.after(() => card.leafer.destroy());
  const leaf = card.nameLeaf;
  const title = () => leaf.rubyList[0].rubyLeaf;
  const reading = () => leaf.flatItemList[0].rt.rtLeaf;
  const original = { ...leaf.bounds };
  assert.equal(title().stroke, '#231917');
  for (const color of ['black', '#123', '#1D2357', 'rgb(28,48,96)', 'navy']) {
    card.setData({ color });
    assert.equal(title().fill, color);
    assert.equal(title().stroke, '#fff');
    assert.equal(reading().stroke, '#fff');
  }
  card.setData({ color: '#ffdb09', gradient: true, gradientColor1: '#001', gradientColor2: '#193352' });
  assert.equal(title().fill.type, 'linear');
  assert.equal(title().stroke, '#fff');
  assert.equal(reading().fill, '#ffdb09');
  assert.equal(reading().stroke, '#231917');
  card.setData({ gradientColor2: '#ffeecc' });
  assert.equal(title().stroke, '#231917');
  assert.deepEqual(leaf.bounds, original);
  card.setData({ overframe: null });
  assert.equal(title().stroke, 'rgba(0, 0, 0, 0.6)');
  assert.equal(reading().strokeWidth, 0);
  card.setData({ gradient: false });
  assert.equal(title().strokeWidth, 0);
});
