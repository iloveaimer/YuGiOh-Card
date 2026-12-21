import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { cardSize, cardsPerPage, printSlot, sheet } from '../print-layout.js';
import { makePdf, makeZip } from '../set-output.js';

test('每张 A4 纸放置九张标准卡，裁切线保持在纸面内且不穿过任何卡片', () => {
  assert.deepEqual(cardSize, { width: 59, height: 86 });
  assert.equal(cardsPerPage, 9);
  const slots = Array.from({ length: cardsPerPage }, (_, i) => printSlot(i, true));
  assert.deepEqual(slots[0], printSlot(9, true));
  assert.deepEqual(printSlot(0, false), { x: 11.5, y: 14.5, marks: [] });
  assert.equal(slots.at(-1).x + cardSize.width, sheet.width - slots[0].x);
  assert.equal(slots.at(-1).y + cardSize.height, sheet.height - slots[0].y);
  for (const { marks } of slots) {
    assert.equal(marks.length, 8);
    for (const [x1, y1, x2, y2] of marks) {
      assert.ok(Math.min(x1, x2) > 0 && Math.max(x1, x2) < sheet.width);
      assert.ok(Math.min(y1, y2) > 0 && Math.max(y1, y2) < sheet.height);
      for (const { x, y } of slots) {
        assert.ok(Math.max(x1, x2) < x || Math.min(x1, x2) > x + cardSize.width ||
          Math.max(y1, y2) < y || Math.min(y1, y2) > y + cardSize.height);
      }
    }
  }
});

test('ZIP 依卡序编号，重名和含路径分隔符的卡片独立保存', async () => {
  const images = [new Blob(['one']), new Blob(['two'])];
  const archive = await makeZip(images.map((image, index) => ({ image, index, name: '青/眼' })));
  const entries = unzipSync(new Uint8Array(await archive.arrayBuffer()));
  assert.equal(archive.type, 'application/zip');
  assert.deepEqual(Object.keys(entries), ['001-青-眼.png', '002-青-眼.png']);
  assert.equal(new TextDecoder().decode(entries['002-青-眼.png']), 'two');
});

test('PDF 保留毫米尺寸、卡片顺序和末页余数，裁切线开关仅影响标记', async () => {
  const image = new Blob([await readFile(new URL('../../assets/image/blue-eyes-old.jpg', import.meta.url))]);
  const cards = Array.from({ length: 10 }, (_, index) => ({ index, image }));
  const pdf = await makePdf(cards, '示例', true);
  assert.equal(pdf.type, 'application/pdf');
  const doc = await PDFDocument.load(await pdf.arrayBuffer());
  assert.equal(doc.getTitle(), '示例');
  assert.equal(doc.getPageCount(), 2);
  const pageContent = page => inflateSync(page.doc.context.lookup(page.node.Contents().get(0)).contents).toString();
  const toMM = pt => Number((pt * 25.4 / 72).toFixed(2));
  for (const [index, page] of doc.getPages().entries()) {
    const { width, height } = page.getSize();
    assert.deepEqual([toMM(width), toMM(height)], [210, 297]);
    const commands = pageContent(page);
    const count = index ? 1 : 9;
    assert.equal(commands.match(/ Do\n/g).length, count);
    assert.equal(commands.match(/\nS\n/g).length, 8 * count);
    const sizes = [...commands.matchAll(/^([0-9.]+) 0 0 ([0-9.]+) 0 0 cm$/gm)]
      .filter(([, w]) => Number(w) > 1);
    assert.equal(sizes.length, count);
    for (const [, w, h] of sizes) assert.deepEqual([toMM(w), toMM(h)], [59, 86]);
  }
  const plain = await makePdf(cards.slice(0, 1), '示例', false);
  const noMarks = await PDFDocument.load(await plain.arrayBuffer());
  assert.doesNotMatch(pageContent(noMarks.getPage(0)), /\nS\n/);
});
