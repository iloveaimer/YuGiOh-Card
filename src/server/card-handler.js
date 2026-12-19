import { createHash } from 'node:crypto';

// 示例卡内容固定，服务重载时重新生成。所有并发请求共享一次渲染和一个超时，
// 仅缓存成功结果，避免请求积压或在失败后永久返回空图。
export function createCardHandler(render, timeout = 10000) {
  let pending;

  const loadImage = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const { signal } = controller;
      const aborted = new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
      const png = await Promise.race([render(signal), aborted]);
      if (!Buffer.isBuffer(png) || !png.length) throw new Error('Empty PNG');
      const etag = '"' + createHash('sha256').update(png).digest('hex') + '"';
      return { png, etag };
    } finally {
      clearTimeout(timer);
    }
  };

  return async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const path = req.url.split('?')[0];
    if (path === '/' || path === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><meta charset="utf-8"><title>YuGiOh-Card</title><img src="./card.png" alt="YuGiOh-Card">');
      return;
    }
    if (path !== '/card.png') {
      res.writeHead(404).end();
      return;
    }

    pending ??= loadImage().catch(error => {
      pending = null;
      console.error('[server] 卡片渲染失败:', error);
      throw error;
    });
    try {
      const { png, etag } = await pending;
      if (res.destroyed) return;
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'no-cache');
      const tags = req.headers['if-none-match']?.split(',').map(tag => tag.trim().replace(/^W\//, ''));
      if (tags?.includes(etag) || tags?.includes('*')) {
        res.writeHead(304).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': png.length });
      res.end(req.method === 'HEAD' ? undefined : png);
    } catch (error) {
      if (res.destroyed) return;
      res.writeHead(error.name === 'AbortError' ? 504 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('card render failed');
    }
  };
}
