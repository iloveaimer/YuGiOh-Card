import test from 'node:test';
import assert from 'node:assert/strict';
import { createCardSearch } from '../card-search.js';

const params = { source: 'password', language: 'sc', query: '89631139', nameSource: 'cn' };
const record = { data: { type: 0x11, level: 8, race: 8192 }, cn_name: '原名', sc_name: '译名', jp_name: '日本語', cid: 42 };
const json = value => Response.json(value);
const signal = new AbortController().signal;

test('同名候选按卡密去重、保留顺序和译名，等待选定后再获取卡片详情', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => json({ result: [
    null, { id: 0 }, { id: 'bad' }, { id: 42, cn_name: '原名', sc_name: '甲' },
    { id: '00000042', cn_name: '重复' }, { id: 99999999, cn_name: '乙' },
  ] }));
  const search = createCardSearch('/fallback');
  const query = { ...params, source: 'name', query: '卡片', nameSource: 'sc' };
  assert.deepEqual(await search(query, signal), { matches: [
    { password: '00000042', name: '甲' },
    { password: '99999999', name: '乙' },
  ] });
  assert.equal(fetch.mock.callCount(), 1);
  fetch.mock.mockImplementationOnce(async () => json({ result: [{ id: '00000000' }] }));
  assert.equal((await search(query, signal)).warning, 'nameNotFound');
});

test('同名候选跨页时继续翻页，命中完全匹配即停止', async t => {
  const pages = [
    { result: [{ id: 11111111, cn_name: '甲', weight: 60 }], next: 2 },
    { result: [{ id: 22222222, cn_name: '乙', weight: 100 }], next: 3 },
    { result: [{ id: 33333333, cn_name: '丙', weight: 10 }], next: 0 },
  ];
  let call = 0;
  const fetch = t.mock.method(globalThis, 'fetch', async () => json(pages[call++]));
  const search = createCardSearch('/fallback');
  const result = await search({ ...params, source: 'name', query: '同名' }, signal);
  assert.deepEqual(result.matches, [
    { password: '11111111', name: '甲' },
    { password: '22222222', name: '乙' },
  ]);
  // 第二页出现 weight 100，不应再请求第三页
  assert.equal(fetch.mock.callCount(), 2);
});

test('首屏已有 40 个有效候选时不再请求下一页', async t => {
  const result = Array.from({ length: 60 }, (_, i) => ({ id: 10000000 + i, cn_name: `卡${i}`, weight: 60 }));
  const fetch = t.mock.method(globalThis, 'fetch', async () => json({ result, next: 60 }));
  const search = createCardSearch('/fallback');
  const out = await search({ ...params, source: 'name', query: '宽泛词' }, signal);
  assert.equal(out.matches.length, 40);
  assert.equal(out.matches.at(-1).password, '10000039');
  assert.equal(fetch.mock.callCount(), 1);
});

test('按有效卡密跨页去重，凑满 40 条后停止翻页', async t => {
  const first = Array.from({ length: 39 }, (_, i) => ({ id: i + 1 }));
  const fetch = t.mock.method(globalThis, 'fetch', async () => json({
    result: [{ id: '00000039' }, { id: 40 }, { id: 41 }], next: 44,
  }));
  fetch.mock.mockImplementationOnce(async () => json({ result: [...first, { id: 0 }, { id: 39 }], next: 41 }));
  const search = createCardSearch('/fallback');
  const out = await search({ ...params, source: 'name', query: '龙' }, signal);
  assert.equal(out.matches.length, 40);
  assert.equal(out.matches.at(-1).password, '00000040');
  assert.equal(fetch.mock.callCount(), 2);
  assert.match(fetch.mock.calls[1].arguments[0], /&start=41$/);
});

test('后续页请求失败时保留多个候选，只有一个候选时不能自动填卡', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const search = createCardSearch('/fallback');
  const query = { ...params, source: 'name', query: '龙' };
  fetch.mock.mockImplementationOnce(async () => json({ result: [{ id: 11 }, { id: 22 }], next: 2 }));
  const { matches } = await search(query, signal);
  assert.deepEqual(matches.map(item => item.password), ['00000011', '00000022']);
  fetch.mock.mockImplementationOnce(async () => json({ result: [{ id: 11 }], next: 1 }));
  await assert.rejects(search(query, signal), { status: 503 });
  assert.equal(fetch.mock.callCount(), 4);
});

test('用户取消翻页时不能返回上一页候选', async t => {
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    controller.abort();
    throw controller.signal.reason;
  });
  fetch.mock.mockImplementationOnce(async () => json({ result: [{ id: 11 }, { id: 22 }], next: 2 }));
  const search = createCardSearch('/fallback');
  await assert.rejects(search({ ...params, source: 'name', query: '龙' }, controller.signal), { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 2);
});

test('只有一个有效候选时继续自动填充', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => json(record));
  fetch.mock.mockImplementationOnce(async () => json({ result: [{ id: 42 }, { id: 42 }] }));
  const result = await createCardSearch('/fallback')({ ...params, source: 'name', query: '原名' }, signal);
  assert.equal(result.data.name, '原名');
  assert.equal(result.data.password, '00000042');
  assert.equal(fetch.mock.callCount(), 2);
});

test('同卡切换语言和译名复用原始记录，生成相互独立的表单字段', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => json(record));
  const search = createCardSearch('/fallback');
  const first = await search(params, signal);
  const translated = await search({ ...params, nameSource: 'sc' }, signal);
  const jp = await search({ ...params, language: 'jp' }, signal);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(first.data.name, '原名');
  assert.equal(translated.data.name, '译名');
  assert.equal(jp.data.name, '日本語');
  assert.equal(jp.cid, 42);
});

test('英文内容和卡图编号并发请求，卡图接口失败不影响内容', async t => {
  let complete;
  const fetch = t.mock.method(globalThis, 'fetch', url => {
    if (url.includes('ygocdb')) return Promise.resolve(new Response(null, { status: 503 }));
    return new Promise(resolve => { complete = resolve; });
  });
  const search = createCardSearch('/fallback');
  const pending = search({ ...params, language: 'en' }, signal);
  assert.equal(fetch.mock.callCount(), 2);
  complete(json({ data: [{ name: 'Example', frameType: 'normal' }] }));
  const result = await pending;
  assert.equal(result.data.name, 'Example');
  assert.equal(result.cid, null);
});

test('随机卡过滤无效编号，保留前导零，复用备用卡图索引', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    if (url === './card-ids.json') return json([0, 12345, 100000000]);
    if (url === '/fallback') return json([{ id: 12345, cid: 19 }]);
    return json({ ...record, cid: null });
  });
  const search = createCardSearch('/fallback');
  for (let i = 0; i < 2; i++) {
    const result = await search({ ...params, source: 'random' }, signal);
    assert.equal(result.data.password, '00012345');
    assert.equal(result.cid, 19);
  }
  assert.equal(fetch.mock.callCount(), 3);
});

test('取消卡名检索后不再请求卡密，错误不会进入缓存', async t => {
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, 'fetch', (url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(options.signal.reason));
  }));
  const search = createCardSearch('/fallback');
  const result = search({ ...params, source: 'name', query: '卡片' }, controller.signal);
  controller.abort();
  await assert.rejects(result, { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 1);
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  assert.equal((await search(params, signal)).warning, 'passwordNotFound');
  fetch.mock.mockImplementationOnce(async () => json(record));
  assert.equal((await search(params, signal)).cid, 42);
});
