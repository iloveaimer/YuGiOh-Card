import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { createCardHandler } from '../card-handler.js';

const png = Buffer.from('89504e470d0a1a0a', 'hex');

async function serve(t, render, timeout) {
  const server = http.createServer(createCardHandler(render, timeout));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  return (path = '/card.png', options) => fetch(base + path, options);
}

test('页面、无效路径和不支持的方法不触发渲染', async t => {
  const render = t.mock.fn();
  const request = await serve(t, render);
  assert.match(await (await request('/')).text(), /src="\.\/card\.png"/);
  assert.equal((await request('/missing')).status, 404);
  assert.equal((await request('/card.png', { method: 'POST' })).status, 405);
  assert.equal(render.mock.callCount(), 0);
});

test('并发请求只绘制一次，缓存支持 HEAD 和条件 GET', async t => {
  const render = t.mock.fn(async () => {
    await new Promise(resolve => setTimeout(resolve, 30));
    return png;
  });
  const request = await serve(t, render);
  const images = await Promise.all(Array.from({ length: 5 }, () => request()));
  for (const image of images) {
    assert.equal(image.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
  }
  const head = await request('/card.png?v=2', { method: 'HEAD' });
  assert.equal(head.headers.get('content-length'), String(png.length));
  assert.equal(await head.text(), '');
  const tag = head.headers.get('etag');
  assert.ok(tag);
  const cached = await request('/card.png', { headers: { 'If-None-Match': `"other", W/${tag}` } });
  assert.equal(cached.status, 304);
  assert.equal(await cached.text(), '');
  assert.equal(render.mock.callCount(), 1);
});

test('空结果、渲染错误和超时不进入缓存，后续请求可重试', async t => {
  t.mock.method(console, 'error', () => {});
  let attempt = 0;
  let timedOut;
  const request = await serve(t, signal => {
    attempt++;
    if (attempt === 1) return Buffer.alloc(0);
    if (attempt === 2) throw new Error('failed');
    if (attempt === 3) {
      timedOut = signal;
      return new Promise(() => {});
    }
    return png;
  }, 40);
  assert.equal((await request()).status, 500);
  assert.equal((await request()).status, 500);
  assert.equal((await request()).status, 504);
  assert.equal(timedOut.aborted, true);
  assert.equal((await request()).status, 200);
  assert.equal((await request()).status, 200);
  assert.equal(attempt, 4);
});
