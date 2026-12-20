import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8');
const scope = 'https://example.org/YuGiOh-Card/';
const index = scope + 'index.html';

// 在独立上下文中运行实际发布的 Worker，模拟浏览器派发的事件和 Cache Storage。
function createWorker(fetch) {
  const handlers = {};
  const entries = new Map();
  const key = value => typeof value === 'string' ? value : value.url;
  const cache = {
    async match(request) { return entries.get(key(request))?.clone(); },
    async put(request, response) { entries.set(key(request), response); },
    async keys() { return [...entries.keys()].map(url => new Request(url)); },
    async delete(request) { return entries.delete(key(request)); },
  };
  const self = {
    registration: { scope },
    addEventListener(event, handler) { handlers[event] = handler; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  const caches = { open: async () => cache };
  runInNewContext(source, { self, caches, fetch, URL, Request, Response });
  function dispatch(type, request) {
    let result;
    const receive = promise => { result = promise; };
    handlers[type]({ request, respondWith: receive, waitUntil: receive });
    return result;
  }
  const visit = (url, mode = 'navigate', method = 'GET') => dispatch('fetch', { url, mode, method });
  return { visit, dispatch, cache, entries };
}

test('安装更新绕开 HTTP 缓存，激活无需枚举、删除其他项目缓存或刷新窗口', async () => {
  const { dispatch, cache } = createWorker();
  let shell;
  cache.addAll = async requests => { shell = Array.from(requests); };
  await dispatch('install');
  assert.deepEqual(shell.map(req => req.url), [scope, index, scope + 'manifest.webmanifest']);
  assert.ok(shell.every(req => req.cache === 'reload'));
  await dispatch('activate');
});

test('带查询参数的子目录导航优先获取新版，离线时各入口共用最新内容', async () => {
  const requestUrl = index + '?v=2';
  const { visit, entries } = createWorker(async (request, options) => {
    if (request.url !== requestUrl) throw new Error('offline');
    assert.equal(options.cache, 'reload');
    return new Response('latest');
  });
  entries.set(scope, new Response('old home'));
  entries.set(index, new Response('old index'));
  assert.equal(await (await visit(requestUrl)).text(), 'latest');
  assert.equal(entries.has(requestUrl), false);
  for (const url of [scope, index, scope + '?v=3']) {
    assert.equal(await (await visit(url)).text(), 'latest');
  }
});

test('服务器出错不污染离线入口，断网且无缓存时返回 503', async () => {
  const { visit, entries } = createWorker(async () => new Response('error', { status: 502 }));
  entries.set(index, new Response('fallback'));
  assert.equal(await (await visit(scope)).text(), 'fallback');
  assert.equal(entries.has(scope), false);
  const offline = createWorker(async () => { throw new Error('offline'); });
  assert.equal((await offline.visit(scope)).status, 503);
});

test('缓存写入失败不会阻塞在线首页，其他项目、跨域资源与非 GET 请求不拦截', async () => {
  const { visit, cache } = createWorker(async () => new Response('online'));
  cache.put = async () => { throw new Error('quota exceeded'); };
  assert.equal(await (await visit(scope)).text(), 'online');
  assert.equal(visit('https://example.org/another-app/'), undefined);
  assert.equal(visit('https://other.example.org/YuGiOh-Card/'), undefined);
  assert.equal(visit(scope, 'navigate', 'POST'), undefined);
});

test('静态资源仍优先返回缓存，淘汰旧资源时保留离线入口', async () => {
  const { visit, entries } = createWorker(async () => new Response('new'));
  entries.set(scope, new Response('home'));
  for (let i = 0; i < 400; i++) entries.set(scope + i, new Response('old'));
  const resource = scope + '399';
  assert.equal(await (await visit(resource, 'cors')).text(), 'old');
  assert.equal(await entries.get(resource).text(), 'new');
  assert.equal(entries.size, 400);
  assert.ok(entries.has(scope));
});
