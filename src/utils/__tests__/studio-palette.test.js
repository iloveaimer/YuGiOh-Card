import assert from 'node:assert/strict';
import test from 'node:test';
import { contrast, defaultAccent, studioPalette, validAccent } from '../studio-palette.js';

test('设置中的颜色必须是六位十六进制值，无效输入回退默认蓝', () => {
  assert.ok(validAccent('#ABCdef'));
  for (const value of [undefined, null, '#000', 1677, {}, '#01234567', 'transparent']) {
    assert.equal(validAccent(value), false);
    assert.deepEqual(studioPalette(value, false), studioPalette(defaultAccent, false));
  }
});

test('黑白和高亮主题色在浅深两种模式下保持按钮与强调文字的可读性', () => {
  assert.equal(contrast('#ffffff', '#000000'), 21);
  for (const dark of [false, true]) {
    const bg = dark ? '#1b222e' : '#ffffff';
    for (const color of ['#000000', '#ffffff', '#808080', '#fff200', '#00ff00', '#0000ff', '#aa11aa', '#1677ff']) {
      const palette = studioPalette(color, dark);
      const text = palette['--el-color-primary-dark-2'];
      assert.ok(contrast(palette['--action-blue'], '#ffffff') >= 4.5);
      assert.ok(contrast(palette['--action-hover'], '#ffffff') >= 4.5);
      assert.ok(contrast(palette['--el-color-primary'], bg) >= 3);
      assert.ok(contrast(text, bg) >= 4.5);
      assert.ok(contrast(text, palette['--el-color-primary-light-8']) >= 4.5);
      assert.ok(contrast(text, palette['--el-color-primary-light-9']) >= 4.5);
    }
  }
});
