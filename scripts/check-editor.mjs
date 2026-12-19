// 在构建产物上执行。默认使用本机 Chrome，第三方卡库和图片请求以本地数据代替。
// pnpm build && node scripts/check-editor.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({
  build: { outDir: process.argv[2] || 'docs' },
  preview: { host: '127.0.0.1' },
});
let browser;
try {
  const executablePath = process.env.AGENT_BROWSER_EXECUTABLE_PATH;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  const page = await browser.newPage({ deviceScaleFactor: 1.25, serviceWorkers: 'block' });
  page.setDefaultTimeout(15000);
  const errors = [];
  const queries = [];
  page.on('pageerror', error => errors.push(error));
  const capture = async name => {
    if (process.env.EDITOR_SCREENSHOTS) {
      await page.screenshot({ path: `output/editor-${name}.png`, scale: 'css' });
    }
  };
  await page.route('**://ygocdb.com/**', async route => {
    const url = route.request().url();
    queries.push(url);
    if (new URL(url).searchParams.get('search') === '测试') {
      return route.fulfill({ json: { result: [
        { id: 11111111, cn_name: '测试甲' },
        { id: 22222222, cn_name: '测试乙' },
      ] } });
    }
    if (url.includes('search=')) {
      // 故意让按卡名搜索的响应晚于按卡密搜索。
      await page.getByText('查询结果', { exact: true }).waitFor();
      return route.fulfill({ json: { result: [{ id: 11111111 }] } });
    }
    return route.fulfill({
      json: {
        data: { type: 0x800021, level: 7, race: 8192 },
        cn_name: url.includes('22222222') ? '查询结果' : '已过期',
        jp_name: '検索結果',
        cid: 21,
      },
    });
  });
  await page.route('**://www.ygotoken.com/**', route => route.fulfill({
    path: 'src/assets/image/blue-eyes.jpg',
    headers: { 'access-control-allow-origin': '*' },
  }));
  const button = name => page.getByRole('button', { name, exact: true }).first();
  const download = async name => {
    const [file] = await Promise.all([page.waitForEvent('download'), button(name).click()]);
    return readFile(await file.path());
  };

  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' });
  for (const width of [390, 768, 940, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForFunction(() => {
      const preview = document.querySelector('.card-canvas').getBoundingClientRect();
      const card = document.querySelector('.card-view canvas').getBoundingClientRect();
      const button = document.querySelector('.export-controls .el-button').getBoundingClientRect();
      return card.width > 0 && card.left >= preview.left && card.right <= preview.right &&
        card.top >= preview.top && card.bottom <= preview.bottom && button.right <= preview.right;
    });
    await capture(width);
  }
  await page.locator('.el-radio-button').getByText('灵摆').click();
  await page.getByText('灵摆刻度', { exact: true }).waitFor();
  await page.locator('.el-radio-button').getByText('怪兽').click();
  await button('放大').click();
  await page.locator('.preview-toolbar .el-select').click();
  await page.getByRole('option', { name: '1x', exact: true }).click();
  const png = await download('导出图片');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1394, 2031]);
  assert.equal(await page.locator('.png-size').innerText(), '1394 × 2031 px');
  assert.ok(png.length > 1000000, '导出结果应包含卡图');

  const original = await page.locator('#card-name').inputValue();
  const batch = [{ name: 'first', language: 'sc' }, { name: 'second', language: 'en' }];
  const files = [];
  const secondDownload = page.waitForEvent('download', file => {
    files.push(file.suggestedFilename());
    return files.length === 2;
  });
  await page.locator('input[multiple]').setInputFiles({
    name: 'batch.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(batch)),
  });
  await secondDownload;
  assert.deepEqual(files, ['first.png', 'second.png']);
  assert.equal(await page.locator('#card-name').inputValue(), original);
  assert.equal(queries.length, 0);

  const keyword = page.locator('#card-nameSearch');
  const password = page.locator('#card-password');
  await password.fill('1234');
  await page.locator('.password-row .el-button').first().click();
  await page.getByText('卡密应为 6-8 位数字').waitFor();
  await keyword.fill('旧卡');
  const started = page.waitForRequest('**/api/v0/?search=*');
  await keyword.press('Enter');
  await started;
  await password.fill('22222222');
  await page.locator('.password-row .el-button').first().click();
  await page.getByText('查询结果', { exact: true }).waitFor();
  await page.waitForLoadState('networkidle');
  const rank = page.locator('#card-level');
  assert.equal(await rank.inputValue(), '7');
  await rank.fill('5');
  await rank.press('Tab');
  const card = JSON.parse(await download('导出'));
  assert.equal(card.name, '查询结果');
  assert.equal(card.rank, 5);
  assert.equal(card.level, 0);
  assert.equal(queries.length, 2);
  await page.locator('.json-section summary').click();
  await page.locator('.cm-content').waitFor();
  await page.locator('#card-name').fill('新卡名');
  await page.locator('.cm-content').getByText('新卡名', { exact: false }).first().waitFor();
  await page.locator('.json-section summary').click();
  await button('重置').click();
  const select = async (id, label) => {
    await page.locator('.el-select').filter({ has: page.locator('#' + id) }).click();
    await page.getByRole('option', { name: label, exact: true }).click();
  };
  await select('card-language', '英语');
  await page.getByRole('slider', { name: '卡名字号' }).press('ArrowRight');
  await page.getByRole('slider', { name: '类型字号' }).press('ArrowLeft');
  const english = JSON.parse(await download('导出'));
  assert.equal(english.nameZoom, 1.05);
  assert.equal(english.typeZoom, 0.95);
  await button('重置').click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button('导入').click()]);
  await chooser.setFiles({
    name: 'english.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(english)),
  });
  await page.getByRole('slider', { name: '卡名字号' }).waitFor();
  assert.deepEqual(JSON.parse(await download('导出')), english);
  await select('card-language', '星光体');
  assert.equal(await page.locator('#card-monsterType').inputValue(), 'ドラゴンゾク/ツウジョウ');
  assert.equal(queries.length, 2);
  await button('2期').click();
  await select('card-cardType', '天空龙');
  await button('ATK X000').click();
  const atk = page.locator('#card-atk');
  assert.equal(await atk.getAttribute('placeholder'), 'X000');
  assert.equal(await atk.inputValue(), '');
  await atk.fill('2500');
  await atk.press('Tab');
  assert.equal(await atk.inputValue(), '2500');
  assert.equal(JSON.parse(await download('导出')).atk, 2500);
  await button('ATK X000').click();
  await button('DEF X000').click();
  const series = JSON.parse(await download('导出'));
  assert.equal(series.cardType, 'sky-dragon');
  assert.equal(series.atk, -2);
  assert.equal(series.def, -2);

  // 切换模板保留当前页面内的草稿，重置只影响当前模板。
  await button('游戏王').click();
  assert.equal(await page.locator('#card-monsterType').inputValue(), 'ドラゴンゾク/ツウジョウ');
  await button('重置').click();
  await button('2期').click();
  assert.deepEqual(JSON.parse(await download('导出')), series);
  await button('游戏王').click();
  await keyword.fill('测试');
  await keyword.press('Enter');
  const choice = page.locator('.matches-list button').filter({ hasText: '测试乙' });
  await choice.waitFor();
  assert.equal(await page.locator('#card-name').inputValue(), original);
  assert.equal(queries.length, 3);
  await choice.click();
  await page.getByText('查询结果', { exact: true }).waitFor();
  assert.equal(await password.inputValue(), '22222222');
  assert.equal(await page.locator('.matches-list').count(), 0);
  await page.locator('#card-name').fill('我的卡名');
  await page.locator('#card-level').fill('3');
  await page.locator('#card-level').press('Tab');
  await button('移除卡图').click();
  await select('card-language', '日语');
  await page.waitForFunction(() => document.querySelector('#card-monsterType')?.value.includes('エクシーズ'));
  assert.equal(await page.locator('#card-name').inputValue(), '我的卡名');
  assert.equal(await page.locator('#card-level').inputValue(), '3');
  assert.equal(await page.locator('.image-preview img').count(), 0);
  await button('重置').click();

  await page.getByRole('radio', { name: '暗', exact: true }).check();
  await button('选择种族').click();
  await page.getByRole('menuitem', { name: '战士族', exact: true }).click();
  assert.equal(await page.locator('#card-monsterType').inputValue(), '战士族/通常');
  await page.locator('.el-radio-button').getByText('灵摆').click();
  const rightScale = page.locator('#card-pendulumScaleRight');
  assert.equal(await rightScale.isDisabled(), true);
  await page.locator('#card-pendulumScale').fill('4');
  await page.locator('#card-pendulumScale').press('Tab');
  assert.equal(await rightScale.inputValue(), '4');
  await button('联动左右刻度').click();
  await rightScale.fill('0');
  await rightScale.press('Tab');
  await button('文字').click();
  const pendulum = page.locator('#card-pendulumDescription');
  await pendulum.fill('抽卡');
  await pendulum.selectText();
  await button('用括号包住选中文本 「」').click();
  assert.equal(await pendulum.inputValue(), '「抽卡」');
  await pendulum.press('Home');
  await button('插入符号 ①').click();
  await page.keyboard.type('A');
  assert.equal(await pendulum.inputValue(), '①A「抽卡」');
  await page.getByRole('slider', { name: '灵摆字号' }).press('ArrowRight');
  await capture('text');
  const custom = JSON.parse(await download('导出'));
  assert.equal(custom.attribute, 'dark');
  assert.equal(custom.pendulumScale, 4);
  assert.equal(custom.pendulumScaleRight, 0);
  assert.equal(custom.pendulumDescriptionZoom, 1.02);
  assert.equal(custom.descriptionZoom, 1);
  assert.equal(custom.pendulumDescription, '①A「抽卡」');
  await button('跟随效果字号').click();
  await button('联动左右刻度').click();
  const linked = JSON.parse(await download('导出'));
  assert.equal(linked.pendulumScaleRight, null);
  assert.equal(linked.pendulumDescriptionZoom, null);

  await button('卡图').click();
  const thumbnail = page.locator('.image-preview img');
  const before = await thumbnail.getAttribute('src');
  await button('调整构图').click();
  const zoom = page.locator('dialog[open] input[type=range]');
  await zoom.press('End');
  await page.locator('.crop-stage').press('Shift+ArrowLeft');
  await capture('crop');
  await button('应用').click();
  const cropped = await thumbnail.getAttribute('src');
  assert.match(cropped, /^data:image\//);
  assert.equal(JSON.parse(await download('导出')).image, cropped);
  await button('调整构图').click();
  await button('复位').click();
  await button('取消').click();
  assert.equal(await thumbnail.getAttribute('src'), cropped);
  await button('恢复原图').click();
  assert.equal(await thumbnail.getAttribute('src'), before);

  // 使用本地画布产生拖放、粘贴的测试数据，不读取系统剪贴板。
  const transfer = await page.evaluateHandle(async () => {
    const canvas = document.createElement('canvas');
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    const data = new DataTransfer();
    data.items.add(new File([blob], 'test.png', { type: 'image/png' }));
    return data;
  });
  const preview = page.locator('.card-canvas');
  await preview.dispatchEvent('dragover', { dataTransfer: transfer });
  await page.locator('.drop-overlay').waitFor();
  await preview.dispatchEvent('drop', { dataTransfer: transfer });
  await page.locator('.image-preview img[src^="data:image/png"]').waitFor();
  await button('移除卡图').click();
  await preview.evaluate((element, clipboardData) => {
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData });
    if (element.dispatchEvent(event)) throw new Error('未处理剪贴板图片');
  }, transfer);
  await page.locator('.image-preview img[src^="data:image/png"]').waitFor();
  await transfer.dispose();
  await button('场地').click();
  await button('调整构图').click();
  const bounds = await page.locator('dialog[open] .crop-stage').boundingBox();
  assert.ok(Math.abs(bounds.width / bounds.height - 1308 / 1907) < 0.01);
  await button('取消').click();
  await page.getByRole('switch', { name: '卡背模式' }).press('Space');
  await page.locator('.artwork-input').waitFor({ state: 'hidden' });
  await button('卡背').click();
  assert.equal(await button('随机一卡').count(), 0);
  assert.equal(await page.locator('#card-name').count(), 0);
  await select('card-type', '天空龙');

  await button('游戏王').click();
  await page.locator('.preview-toolbar .el-select').click();
  await page.getByRole('option', { name: '0.5x', exact: true }).click();
  const [shortcutFile] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  const half = await readFile(await shortcutFile.path());
  assert.equal(await page.locator('.png-size').innerText(), `${half.readUInt32BE(16)} × ${half.readUInt32BE(20)} px`);
  await page.locator('.preview-toolbar .el-select').click();
  await page.getByRole('option', { name: '5x', exact: true }).click();
  await page.locator('.png-size.limited').waitFor();
  await page.setViewportSize({ width: 390, height: 800 });
  await button('文字').click();
  await capture('mobile-text');
  await button('卡图').click();
  await capture('mobile-image');
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
  await button('返回卡面预览').click();
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await button('超速决斗').click();
  await password.fill('22222222');
  await password.press('Enter');
  await page.getByText('当前模板没有对应的卡框', { exact: false }).waitFor();
  assert.equal(await page.locator('#card-name').inputValue(), original);
  await select('card-cardType', '融合');
  await select('card-rare', 'SR');
  const rush = JSON.parse(await download('导出'));
  assert.equal(rush.cardType, 'fusion');
  assert.equal(rush.rare, 'sr');
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [locale, section] of [['English', 'Artwork'], ['日本語', '画像']]) {
    await page.locator('.param-header .el-dropdown').click();
    await page.getByRole('menuitem', { name: locale }).click();
    await button(section).click();
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 360);
    await capture(locale);
  }
  assert.deepEqual(errors, []);
  console.log('预览布局、导出、检索、JSON 同步、五种模板、草稿、灵摆、符号和卡图裁剪检查通过');
} finally {
  await browser?.close();
  await server.close();
}
