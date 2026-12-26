// 在网页构建产物上核对出框、撤销及套卡切换。使用内置示例和本地透明图片。
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright';
import { Canvas, loadImage } from 'skia-canvas';
import { preview } from 'vite';

const server = await preview({ build: { outDir: process.argv[2] || 'docs' }, preview: { host: '127.0.0.1' } });
const executablePath = process.env.AGENT_BROWSER_EXECUTABLE_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, serviceWorkers: 'block' });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const button = name => page.getByRole('button', { name, exact: true }).first();
  const download = async name => {
    const [file] = await Promise.all([page.waitForEvent('download'), button(name).click()]);
    return readFile(await file.path());
  };
  const readCard = async () => JSON.parse(await download('导出'));
  const dialog = page.locator('dialog.overframe-dialog[open]');
  const click = name => dialog.getByRole('button', { name, exact: true }).click();
  const stage = dialog.locator('.art-stage');
  const open = () => button('超框卡').click();
  const checkArtworkActions = async columns => {
    const actions = page.locator('.image-actions > button');
    assert.deepEqual(await actions.allInnerTexts(), ['选择图片', '调整构图', '对比卡图', '超框卡']);
    const positions = await actions.evaluateAll(buttons => buttons.map(b => ({
      left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth,
    })));
    assert.equal(new Set(positions.map(p => p.left)).size, columns);
    assert.equal(new Set(positions.map(p => p.top)).size, 4 / columns);
    assert.ok(positions.every(p => Math.abs(p.width - positions[0].width) <= 1));
    assert.ok(await page.locator('.artwork-input').evaluate(el => el.scrollWidth <= el.clientWidth));
  };
  const capture = async name => {
    if (process.env.EDITOR_SCREENSHOTS) {
      await page.locator('.card-view').screenshot({ path: 'output/overframe-' + name + '.png' });
    }
  };
  await page.route('**://images.weserv.nl/**', route => route.fulfill({
    path: 'src/assets/image/blue-eyes-old.jpg', headers: { 'access-control-allow-origin': '*' },
  }));
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' });
  await button('卡图').click();
  await checkArtworkActions(4);
  const base = await readCard();
  await open();
  const localFrame = dialog.getByLabel('内框不透明度');
  assert.equal(await localFrame.inputValue(), '42');
  await dialog.getByLabel('柔化内框').uncheck();
  assert.equal(await localFrame.count(), 0);
  await click('虹彩');
  await click('全幅出框');
  assert.equal(await dialog.getByLabel('柔化内框').isChecked(), true);
  const artScale = dialog.getByLabel('插画缩放');
  await click('铺满卡面');
  assert.equal(await artScale.inputValue(), '146');
  await click('保留主体');
  assert.equal(await artScale.inputValue(), '118');
  await dialog.getByLabel('垂直偏移').fill('0');
  await click('居中');
  assert.equal(await dialog.getByLabel('垂直偏移').inputValue(), '256');
  await click('局部出框');
  assert.equal(await dialog.getByLabel('柔化内框').isChecked(), false);
  assert.equal(await dialog.getByRole('button', { name: '虹彩' }).getAttribute('aria-pressed'), 'true');
  await click('取消');
  assert.deepEqual(await readCard(), base);
  await open();
  await click('应用');
  const sample = await readCard();
  assert.equal(sample.overframe.edge, 'prism');
  assert.equal(sample.image, base.image);
  assert.equal(sample.overframe.softFrame, true);
  assert.equal(sample.overframe.strokes.length, 5);
  assert.ok(sample.overframe.strokes.every(stroke => stroke.polygon));
  const image = await download('导出图片');
  assert.ok(image.length > 1000000);
  await capture('sample');
  // 重复链接、坏图和编辑开始后才返回的请求都不应抹掉原来的轮廓。
  const link = page.locator('.image-url input');
  const submitLink = async src => {
    await link.fill(src);
    await link.press('Enter');
  };
  await submitLink(await page.locator('.image-preview img').evaluate(img => img.src));
  assert.equal(await link.inputValue(), '');
  await page.route('**/test-broken.png', route => route.fulfill({ status: 404, body: '' }));
  await submitLink('/test-broken.png');
  await page.locator('.el-message--error').first().waitFor();
  assert.deepEqual(await readCard(), sample);
  const late = Promise.withResolvers();
  await page.route('**/test-late.png', async route => {
    await late.promise;
    await route.fulfill({ path: 'src/assets/yugioh-card/yugioh/image/attribute-light.png' });
  });
  await Promise.all([page.waitForRequest('**/test-late.png'), submitLink('/test-late.png')]);
  await open();
  late.resolve();
  await click('取消');
  assert.deepEqual(await readCard(), sample);
  await link.clear();
  // 预览缩放以视窗中心为锚点，平移视图不移动卡图、不产生笔画。
  await open();
  const viewport = dialog.locator('.viewport');
  const box = await viewport.boundingBox();
  await click('放大');
  await click('放大');
  assert.ok(Math.abs((await stage.boundingBox()).width / box.width - 2) < 0.01);
  await click('勾边');
  await viewport.click({ position: { x: box.width / 2, y: box.height / 2 } });
  const first = await stage.locator('circle').evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
  assert.ok(Math.abs(first[0] - 697) < 4 && Math.abs(first[1] - 1015.5) < 4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 28, box.y + box.height / 2 - 13);
  await page.mouse.up();
  const moved = await stage.locator('circle').evaluate(el => el.cx.baseVal.value);
  assert.ok(Math.abs(moved - 697 - 28 * 1394 / (2 * box.width)) < 4);
  await click('平移');
  const beforePan = await stage.boundingBox();
  await page.mouse.move(box.x + 70, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + 130, box.y + 100);
  await page.mouse.up();
  assert.ok(Math.abs((await stage.boundingBox()).x - beforePan.x - 60) < 2);
  assert.equal(await stage.locator('circle').count(), 1);
  await click('显示整张卡');
  await stage.click({ position: { x: 65, y: 80 } });
  await stage.press('Control+z');
  await click('全幅出框');
  assert.equal(await stage.locator('circle').count(), 0);
  assert.ok(await dialog.getByRole('button', { name: '应用' }).isDisabled());
  await click('局部出框');
  assert.equal(await stage.locator('circle').count(), 1);
  assert.equal(await stage.locator('circle').evaluate(el => el.cx.baseVal.value), moved);
  await stage.press('Control+y');
  assert.equal(await stage.locator('circle').count(), 2);
  await click('清除选点');
  await click('应用');
  assert.deepEqual((await readCard()).overframe, sample.overframe);
  // 擦除选区还未闭合时，用快捷键切换工具也必须保留原来的擦除方向。
  await open();
  await stage.press('l');
  await click('擦除');
  await stage.click({ position: { x: 70, y: 75 } });
  await stage.press('Enter');
  assert.equal(await stage.locator('circle').count(), 1);
  await stage.click({ position: { x: 110, y: 75 } });
  await stage.click({ position: { x: 100, y: 110 } });
  await stage.press('b');
  await stage.hover({ position: { x: 90, y: 95 } });
  const brushWidth = () => stage.locator('i').evaluate(el => el.getBoundingClientRect().width);
  const before = await brushWidth();
  await stage.press(']');
  assert.ok(await brushWidth() > before);
  await dialog.getByLabel('辅助底图').uncheck();
  await click('应用');
  const last = (await readCard()).overframe.strokes.at(-1);
  assert.ok(last.erase && last.polygon);
  await open();
  await click('撤销笔画');
  await click('勾边');
  await stage.click({ position: { x: 70, y: 75 } });
  await dialog.locator('input[type=file]').setInputFiles('src/assets/yugioh-card/yugioh/image/attribute-light.png');
  await click('用当前卡图');
  assert.equal(await stage.locator('circle').count(), 1);
  await click('清除选点');
  assert.ok(await dialog.getByRole('button', { name: '重做笔画' }).isEnabled());
  await click('应用');
  assert.deepEqual(await readCard(), sample);
  await open();
  await click('全幅出框');
  await click('局部出框');
  await click('勾边');
  for (const [x, y] of [[0.2, 0.1], [0.3, 0.12], [0.3, 0.24]]) {
    const box = await stage.boundingBox();
    await stage.click({ position: { x: x * box.width, y: y * box.height } });
  }
  await click('闭合选区');
  await click('画笔');
  await click('擦除');
  await stage.click({ position: { x: 92, y: 86 } });
  await click('撤销笔画');
  await click('重做笔画');
  await click('移动');
  await dialog.getByLabel('水平偏移').fill('21');
  await stage.press('Shift+ArrowDown');
  await click('应用');
  const edited = (await readCard()).overframe;
  assert.equal(edited.x, 21);
  assert.equal(edited.y, sample.overframe.y + 10);
  assert.equal(edited.strokes.length, 7);
  assert.equal(edited.strokes.at(-1).erase, true);
  // 切换、应用、关闭、重开后，两种构图各自保留笔迹和位置，不复制图源。
  await open();
  await click('全幅出框');
  await dialog.getByLabel('水平偏移').fill('-32');
  await click('应用');
  const switched = (await readCard()).overframe;
  assert.equal(switched.x, -32);
  assert.deepEqual(switched.alternate.strokes, edited.strokes);
  assert.equal(switched.alternate.src, undefined);
  await page.locator('.shelf-button[title="已存本机"]').waitFor();
  await page.reload({ waitUntil: 'networkidle' });
  await button('继续上次编辑').click();
  await button('卡图').click();
  assert.deepEqual((await readCard()).overframe, switched);
  await open();
  await click('局部出框');
  assert.equal(await dialog.getByLabel('水平偏移').inputValue(), '21');
  await click('应用');
  const { alternate, ...restored } = (await readCard()).overframe;
  assert.equal(alternate.x, -32);
  assert.deepEqual(restored, edited);
  await page.locator('.overframe-entry .el-switch').click();
  assert.equal((await readCard()).overframe.enabled, false);
  await button('移除超框').click();
  assert.deepEqual(await readCard(), base);

  await open();
  await click('全幅出框');
  await click('珠光');
  await click('应用');
  const full = (await readCard()).overframe;
  assert.ok(full.full && full.softFrame);
  assert.equal(full.strokes.length, 5);
  assert.equal(full.edge, 'pearl');
  await capture('full');
  await button('套卡制作').click();
  await button('插画').click();
  await checkArtworkActions(4);
  assert.equal((await readCard()).overframe, undefined);
  await open();
  await dialog.locator('input[type=file]').setInputFiles('src/assets/yugioh-card/yugioh/image/attribute-light.png');
  await dialog.getByText('用当前卡图').waitFor();
  await click('局部出框');
  await click('银箔');
  await click('应用');
  const art = (await readCard()).overframe;
  assert.equal(art.edge, 'silver');
  assert.match(art.src, /^data:image\/(png|webp);base64,/);
  await page.locator('.card-entry').nth(1).click();
  assert.equal((await readCard()).overframe, undefined);
  await page.locator('.card-entry').first().click();
  assert.deepEqual((await readCard()).overframe, art);
  const set = JSON.parse(await download('保存套卡'));
  assert.deepEqual(set.cards[0].overframe, art);
  assert.equal(set.cards[1].overframe, undefined);
  await page.locator('.export-controls .el-select').click();
  await page.getByRole('option', { name: '0.5x', exact: true }).click();
  const single = await download('导出图片');
  await button('批量导出').click();
  const bundle = unzipSync(await download('打包 PNG 为 ZIP'));
  assert.equal(Object.keys(bundle).length, 3);
  // 检查编码后实际可见的卡面，包括外沿半透明的圆角。
  const pixels = async bytes => {
    const img = await loadImage(Buffer.from(bytes));
    assert.deepEqual([img.width, img.height], [697, 1015]);
    const ctx = new Canvas(img.width, img.height).getContext('2d');
    ctx.drawImage(img, 0, 0);
    return Buffer.from(ctx.getImageData(0, 0, img.width, img.height).data);
  };
  const [one, zipped] = await Promise.all([single, Object.values(bundle)[0]].map(pixels));
  if (process.env.EDITOR_SCREENSHOTS) {
    await writeFile('output/overframe-single.png', single);
    await writeFile('output/overframe-zip.png', Object.values(bundle)[0]);
  }
  assert.ok(one.equals(zipped), '同一张出框卡在单卡和套卡中的 PNG 像素应一致');
  await button('批量导出').click();
  await button('A4 打印 / PDF').click();
  await page.locator('.print-settings svg image').nth(2).waitFor({ state: 'attached' });
  const pdf = await PDFDocument.load(await download('下载 PDF'));
  assert.equal(pdf.getPageCount(), 1);
  await open();
  await click('勾边');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await dialog.evaluate(el => {
      const rect = selector => el.querySelector(selector).getBoundingClientRect();
      return el.scrollWidth <= el.clientWidth && rect('.art-stage').bottom <= rect('.controls').top &&
        rect('.actions').bottom <= el.getBoundingClientRect().bottom;
    }), '手机上画布、操作区和应用按钮应各自可见且不重叠');
  }
  await click('取消');
  await checkArtworkActions(2);
  assert.deepEqual(errors, []);
  console.log('出框构图、卡图链接、缩放与平移、勾边、擦除、撤销重做、刷新恢复、独立前景、套卡隔离、PNG、ZIP 与 PDF 检查通过');
} finally {
  await browser.close();
  await server.close();
}
