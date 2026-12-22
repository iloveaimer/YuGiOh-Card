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
        cid: url.includes('22222222') ? 21 : 22,
      },
    });
  });
  const slowImage = Promise.withResolvers();
  await page.route('**://images.weserv.nl/**', async route => {
    if (route.request().url().endsWith('/22.webp')) await slowImage.promise;
    return route.fulfill({
      path: 'src/assets/image/blue-eyes.jpg',
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  const button = name => page.getByRole('button', { name, exact: true }).first();
  const download = async name => {
    const [file] = await Promise.all([page.waitForEvent('download'), button(name).click()]);
    return readFile(await file.path());
  };

  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' });
  const hotspot = id => page.locator(`.card-hotspots [data-field="${id}"]`);
  const entry = index => page.locator('.card-entry').nth(index);
  const readCard = async () => JSON.parse(await download('导出'));
  const readSet = async () => JSON.parse(await download('保存套卡'));
  const modes = page.locator('.mode-switch button');
  const toolbar = page.locator('.card-canvas + .preview-toolbar');
  const exportScale = toolbar.locator('.export-controls .el-select');
  const checkToolbar = async (studio = false) => {
    const expected = ['随机一卡', '注音', '导入', '导出', ...(studio ? ['批量导出'] : []), '重置'];
    const labels = await toolbar.locator('.action-toolbar button').allInnerTexts();
    assert.deepEqual(labels.map(label => label.trim()), expected);
    assert.equal(await page.getByRole('button', { name: '批量导出', exact: true }).count(), studio ? 1 : 0);
    const canvas = await page.locator('.card-canvas').boundingBox();
    const zoom = await toolbar.locator('.zoom-controls').boundingBox();
    const boxes = await toolbar.locator('.action-toolbar button, .export-controls .el-select, .export-controls button').evaluateAll(buttons =>
      buttons.map(button => button.getBoundingClientRect().toJSON()));
    assert.equal(boxes.length, expected.length + 2);
    assert.ok(zoom.x - canvas.x <= 16);
    assert.ok(canvas.x + canvas.width - boxes.at(-1).right <= 16);
    boxes.forEach((box, i) => {
      assert.ok(box.width > 0 && box.height > 0);
      assert.ok(box.top >= canvas.y + canvas.height && box.right <= canvas.x + canvas.width);
      if (i) assert.ok(box.top >= boxes[i - 1].bottom || box.left >= boxes[i - 1].right);
    });
    if (canvas.width >= 880) {
      assert.ok(boxes.every(box => Math.abs(box.top - boxes[0].top) <= 1));
      assert.ok(boxes.slice(1).every((box, i) => box.left - boxes[i].right <= 8));
    }
  };
  const chooseType = label => page.locator('.type-buttons').getByText(label, { exact: true }).click();
  const symbols = page.locator('#card-icon');
  const checkIcons = async (template, type) => {
    await hotspot('icon').click();
    assert.equal(await page.evaluate(() => document.activeElement.name), 'icon');
    const expected = type === 'spell'
      ? ['', 'continuous', 'equip', 'field', 'quick-play', 'ritual']
      : ['', 'continuous', 'counter'];
    const values = await symbols.getByRole('radio').evaluateAll(radios => radios.map(radio => radio.value));
    assert.deepEqual(values.sort(), expected);
    assert.equal(await symbols.getByRole('radio', { name: /通常/ }).inputValue(), '');
    assert.equal(await symbols.locator('img').count(), expected.length - 1);
    await page.waitForFunction(() => [...document.querySelectorAll('#card-icon img, .type-buttons img')]
      .every(image => image.naturalWidth > 0));
    for (const value of expected) {
      const icon = symbols.locator('label').filter({ has: page.locator(`input[value="${value}"]`) }).locator('img');
      if (value) assert.ok((await icon.getAttribute('src')).endsWith(`/${template}/image/icon-${value}.png`));
      else assert.equal(await icon.count(), 0);
    }
  };
  // 单卡切换怪兽、魔法和陷阱只改类别与适用图标，保留正在编辑的内容。
  assert.deepEqual((await modes.allInnerTexts()).map(label => label.trim()), ['单卡编辑', '套卡制作']);
  assert.equal(await modes.first().getAttribute('aria-pressed'), 'true');
  assert.equal(await button('游戏王').getAttribute('aria-pressed'), 'true');
  await checkToolbar();
  const nameInput = page.locator('#card-name');
  assert.equal(await nameInput.inputValue(), '青眼白龙');
  const blueEyes = await readCard();
  assert.match(blueEyes.image, /\/blue-eyes-old(?:-[\w-]+)?\.jpg$/);
  await nameInput.fill('怪兽草稿');
  await page.locator('#card-atk').fill('2500');
  await page.locator('#card-effect').fill('切换类别时保留这段文字');
  const draft = await readCard();
  assert.equal(draft.atk, 2500);
  assert.equal(draft.description, '切换类别时保留这段文字');
  for (const [label, type, icon] of [
    ['魔法', 'spell', '速攻'],
    ['陷阱', 'trap', '反击'],
  ]) {
    await chooseType(label);
    assert.equal(await nameInput.inputValue(), '怪兽草稿');
    assert.deepEqual(await readCard(), { ...draft, type });
    await checkIcons('yugioh', type);
    assert.ok(await symbols.getByRole('radio', { name: /通常/ }).isChecked());
    await symbols.getByRole('radio', { name: icon }).check();
  }
  await chooseType('怪兽');
  assert.equal(await symbols.count(), 0);
  assert.deepEqual(await readCard(), draft);
  for (const label of ['连接', '通常']) {
    await page.locator('.el-select').filter({ has: page.locator('#card-cardType') }).click();
    await page.getByRole('option', { name: label, exact: true }).click();
  }
  assert.deepEqual(await readCard(), draft);
  const [invalidFile] = await Promise.all([page.waitForEvent('filechooser'), button('导入').click()]);
  await invalidFile.setFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await page.getByText('未识别到卡片数据', { exact: false }).waitFor();
  assert.deepEqual(await readCard(), draft);
  await button('重置').click();
  assert.deepEqual(await readCard(), blueEyes);
  await button('撤销替换').click();
  assert.deepEqual(await readCard(), draft);
  assert.equal(await button('撤销替换').count(), 0);

  // 首次进入套卡时展示三张独立示例，不能从单卡工作区带入草稿。
  await button('套卡制作').click();
  const review = page.locator('.set-dialog');
  const changeName = async (name, linked) => {
    await hotspot('name').click();
    await review.locator('input[required]').fill(name);
    await review.getByRole('checkbox').setChecked(linked);
    assert.equal(await review.locator('.changes li').count(), 2);
    await capture('rename');
    await button('应用改名').click();
  };
  for (const width of [360, 768, 940, 1280]) {
    await page.setViewportSize({ width, height: 830 });
    await page.waitForFunction(() => {
      const view = document.querySelector('.card-view canvas')?.getBoundingClientRect();
      const parent = document.querySelector('.card-canvas')?.getBoundingClientRect();
      return view?.width > 0 && view.left >= parent.left && view.right <= parent.right &&
        view.top >= parent.top && view.bottom <= parent.bottom;
    });
    await capture('studio-' + width);
    await checkToolbar(true);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
  }
  assert.equal(await page.locator('.card-entry').count(), 3);
  const classic = await readSet();
  assert.deepEqual(classic.cards.map(({ type, name }) => [type, name]), [
    ['monster', '青眼白龙'],
    ['spell', '强欲之壶'],
    ['trap', '神圣防护罩 - 反射镜力'],
  ]);
  assert.deepEqual(classic.cards[0], blueEyes);
  assert.equal(await entry(0).getAttribute('aria-current'), 'true');
  for (const [index, current] of classic.cards.entries()) {
    await entry(index).click();
    assert.deepEqual(await readCard(), current);
  }
  await chooseType('魔法');
  assert.deepEqual(await readCard(), { ...classic.cards[2], type: 'spell' });
  await button('重置').click();
  assert.deepEqual(await readCard(), classic.cards[2]);
  await page.locator('#card-effect').fill('保存时的文字');
  await readSet();
  await page.locator('#card-effect').fill('后来修改的文字');
  await entry(0).click();
  await entry(2).click();
  await button('重置').click();
  assert.equal((await readCard()).description, '保存时的文字');
  await button('撤销替换').click();
  assert.equal((await readCard()).description, '后来修改的文字');
  await button('示例套卡').click();
  await review.getByRole('button', { name: '雾港航线', exact: true }).click();
  const startSet = await readSet();
  assert.equal(startSet.cards[0].name, '雾港灯塔');
  assert.ok(startSet.cards.every(item => item.image.startsWith('data:image/svg+xml')));
  await checkIcons('yugioh', 'spell');
  await symbols.getByRole('radio', { name: '速攻' }).check();
  assert.equal(JSON.parse(await download('导出')).icon, 'quick-play');
  await entry(2).click();
  await checkIcons('yugioh', 'trap');
  await symbols.getByRole('radio', { name: '反击' }).check();
  assert.equal(JSON.parse(await download('导出')).icon, 'counter');
  await button('重置').click();
  await entry(0).click();
  await page.locator('#card-effect').fill('临时测试');
  await button('重置').click();
  assert.deepEqual(await readSet(), startSet);
  assert.deepEqual(JSON.parse(await download('导出')), startSet.cards[0]);
  await changeName('雾港长明灯', true);
  const edited = await readSet();
  assert.ok(edited.cards.slice(1).every(item => item.description.includes('「雾港长明灯」')));
  await entry(1).click();
  await hotspot('atk').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'card-atk');
  await page.locator('#card-atk').fill('2000');
  await page.locator('#card-atk').press('Tab');
  await button('撤销改名').click();
  const reverted = await readSet();
  assert.equal(reverted.cards[1].atk, 2000);
  assert.equal(reverted.cards[1].description, startSet.cards[1].description);
  await entry(0).click();
  await changeName('雾港长明灯', false);
  await page.locator('.review').click();
  assert.equal(await review.locator('.attention').count(), 2);
  await capture('review');
  await review.locator('.attention').first().click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'card-effect');
  assert.equal(await page.evaluate(() => window.getSelection().toString()), '「雾港灯塔」');
  await hotspot('image').click();
  await button('选择图片').waitFor();
  await hotspot('description').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'card-effect');
  await button('复制卡片').click();
  await button('添加卡片').click();
  assert.equal((await readSet()).cards.length, 5);
  const openSet = async project => {
    await page.locator('.set-file-actions input').setInputFiles({
      name: 'project.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)),
    });
  };
  await openSet({ ...edited, cards: [edited.cards[0], null] });
  await page.getByText('无法打开', { exact: false }).waitFor();
  assert.equal((await readSet()).cards.length, 5);
  await openSet(edited);
  await review.getByRole('button', { name: '打开套卡' }).click();
  assert.deepEqual(await readSet(), edited);
  await exportScale.click();
  await page.getByRole('option', { name: '1x', exact: true }).click();
  await button('批量导出').click();
  await review.getByRole('button', { name: '整套导出 PNG', exact: true }).waitFor();
  const images = [];
  const exported = page.waitForEvent('download', file => {
    images.push(file);
    return images.length === edited.cards.length;
  });
  await review.getByRole('button', { name: '整套导出 PNG', exact: true }).click();
  await exported;
  for (const [index, file] of images.entries()) {
    assert.equal(file.suggestedFilename(), edited.cards[index].name + '.png');
    const data = await readFile(await file.path());
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1394, 2031]);
  }
  // 从外部文件批量出图不应替换正在编辑的套卡。
  await button('批量导出').click();
  assert.equal(await review.locator('.batch-options select').inputValue(), 'yugioh');
  const [batchChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    review.locator('.batch-options').getByRole('button').last().click(),
  ]);
  assert.ok(batchChooser.isMultiple());
  const batch = [{ name: 'first', language: 'sc' }, { name: 'second', language: 'en' }];
  const files = [];
  const secondDownload = page.waitForEvent('download', file => {
    files.push(file.suggestedFilename());
    return files.length === 2;
  });
  await batchChooser.setFiles({
    name: 'batch.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(batch)),
  });
  await secondDownload;
  assert.deepEqual(files, ['first.png', 'second.png']);
  assert.deepEqual(await readSet(), edited);
  await button('新建套卡').click();
  await review.getByRole('button', { name: '取消' }).click();
  assert.deepEqual(await readSet(), edited);
  await button('新建套卡').click();
  await review.getByRole('button', { name: '新建套卡' }).click();
  const blank = await readSet();
  assert.equal(blank.cards.length, 1);
  assert.equal(blank.cards[0].image, '');
  await openSet(edited);
  await review.getByRole('button', { name: '打开套卡' }).click();
  await page.locator('.site-footer button').click();
  await page.locator('.credits').getByText('Copyright (c) 2023-present kooriookami', { exact: false }).waitFor();
  await page.locator('.credits pre').filter({ hasText: 'GNU AFFERO GENERAL PUBLIC LICENSE' }).waitFor();
  await page.keyboard.press('Escape');
  await button('单卡编辑').click();
  await checkToolbar();
  assert.deepEqual(await readCard(), draft);
  await button('游戏王').click();
  assert.deepEqual(await readCard(), draft);
  await button('重置').click();
  assert.deepEqual(await readCard(), blueEyes);
  const effect = page.locator('#card-effect');
  const longEffect = Array.from({ length: 12 }, (_, i) => (i + 1) + '：抽一张卡。').join('\n');
  await effect.fill(longEffect);
  await page.locator('.fit-note').getByText(/印刷/).waitFor();
  const fittedCard = await readCard();
  assert.equal(fittedCard.description, longEffect);
  assert.equal(fittedCard.descriptionZoom, blueEyes.descriptionZoom);
  await effect.fill(blueEyes.description);
  await page.locator('.fit-note').waitFor({ state: 'hidden' });
  assert.deepEqual(await readCard(), blueEyes);
  for (const [choice, template] of [['超速决斗', 'rush-duel'], ['2期', 'yugioh-series-2']]) {
    await button(choice).click();
    await chooseType('魔法');
    await checkIcons(template, 'spell');
    await chooseType('陷阱');
    await checkIcons(template, 'trap');
    await chooseType('怪兽');
    await button('重置').click();
  }
  await button('游戏王').click();
  await hotspot('name').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'card-name');
  await button('套卡制作').click();
  assert.deepEqual(await readSet(), edited);
  await button('单卡编辑').click();
  assert.deepEqual(await readCard(), blueEyes);
  for (const width of [390, 768, 940, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForFunction(() => {
      const preview = document.querySelector('.card-canvas').getBoundingClientRect();
      const card = document.querySelector('.card-view canvas').getBoundingClientRect();
      const button = document.querySelector('.export-controls .el-button').getBoundingClientRect();
      return card.width > 0 && card.left >= preview.left && card.right <= preview.right &&
        card.top >= preview.top && card.bottom <= preview.bottom && button.right <= preview.right;
    });
    await checkToolbar();
    await capture(width);
  }
  await page.locator('.el-radio-button').getByText('灵摆').click();
  await page.getByText('灵摆刻度', { exact: true }).waitFor();
  await page.locator('.el-radio-button').getByText('怪兽').click();
  await button('放大').click();
  await exportScale.click();
  await page.getByRole('option', { name: '1x', exact: true }).click();
  const png = await download('导出图片');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1394, 2031]);
  assert.equal(await page.locator('.png-size').innerText(), '1394 × 2031 px');
  assert.ok(png.length > 1000000, '导出结果应包含卡图');

  const original = blueEyes.name;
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
  assert.match((await readCard()).image, /\/21\.webp$/);
  assert.ok(await button('撤销替换').isVisible());
  await button('卡图').click();
  await button('异画 1').click();
  assert.match((await readCard()).image, /\/altered\/webp\/21-1\.webp$/);
  await button('移除卡图').click();
  await button('原版').click();
  assert.match((await readCard()).image, /\/21\.webp$/);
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
  assert.equal(await page.locator('.variant-strip').count(), 0);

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
  await exportScale.click();
  await page.getByRole('option', { name: '0.5x', exact: true }).click();
  const [shortcutFile] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  const half = await readFile(await shortcutFile.path());
  assert.equal(await page.locator('.png-size').innerText(), `${half.readUInt32BE(16)} × ${half.readUInt32BE(20)} px`);
  await exportScale.click();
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
  // 套卡查图未完成时新增空白卡，迟到的旧图片和异画都不能写进新卡。
  await modes.last().click();
  await page.locator('details.lookup summary').click();
  await keyword.fill('测试');
  await keyword.press('Enter');
  const probing = page.waitForRequest(request => request.url().endsWith('/22.webp'));
  await page.locator('.matches-list button').filter({ hasText: '测试甲' }).click();
  await probing;
  await button('添加卡片').click();
  slowImage.resolve();
  await page.waitForLoadState('networkidle');
  assert.equal((await readSet()).cards.at(-1).image, '');
  assert.equal(await page.locator('.variant-strip').count(), 0);
  await modes.first().click();
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [locale, section] of [['English', 'Artwork'], ['日本語', '画像']]) {
    await page.locator('.param-header .el-dropdown').click();
    await page.getByRole('menuitem', { name: locale }).click();
    await button(section).click();
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 360);
    await capture(locale);
    await modes.last().click();
    await capture('studio-' + locale);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 360);
    await modes.first().click();
  }
  assert.deepEqual(errors, []);
  console.log('默认示例、魔陷图标、底部工具栏、套卡联动、校对、撤销、卡面定位、预览布局、导出、检索、JSON 同步、五种模板、草稿、灵摆、符号和卡图裁剪检查通过');
} finally {
  await browser?.close();
  await server.close();
}
