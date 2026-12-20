// 复用已有离线资源。首页导航优先联网，静态资源继续先给缓存、后台更新。
const CACHE_NAME = 'ygo-card-v1';
const HOME = self.registration.scope;
const INDEX = new URL('index.html', HOME).href;
const APP_SHELL = [HOME, INDEX, new URL('manifest.webmanifest', HOME).href];
const MAX_ENTRIES = 400;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  // Cache Storage 在同源项目间共享。接管后续请求，不清空其他应用的缓存或刷新草稿。
  event.waitUntil(self.clients.claim());
});

// 缓存条目过多时按插入顺序淘汰最早的条目，避免占满配额
const trimCache = async cache => {
  const keys = await cache.keys();
  if (keys.length <= MAX_ENTRIES) {
    return;
  }
  const removable = keys.filter(key => key.url.startsWith(HOME) && !APP_SHELL.includes(key.url));
  await Promise.all(removable.slice(0, keys.length - MAX_ENTRIES).map(key => cache.delete(key)));
};

const offline = () => new Response('离线状态下暂时无法加载该资源', {
  status: 503,
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});

async function loadHome(request) {
  // 保留请求中的查询参数，但所有入口共用一个离线版本，避免带参数访问命中旧页面。
  const fresh = await fetch(request, { cache: 'reload' }).catch(() => null);
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  if (fresh?.ok) {
    // 存储配额耗尽时仍应展示刚取回的页面。
    if (cache) await cache.put(HOME, fresh.clone()).catch(() => {});
    return fresh;
  }
  return await cache?.match(HOME) || await cache?.match(INDEX) || fresh || offline();
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(HOME)) {
    return;
  }
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === HOME || url.href === INDEX)) {
    event.respondWith(loadHome(request));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    const network = fetch(request).then(response => {
      if (response && response.ok) {
        cache.put(request, response.clone()).then(() => trimCache(cache));
      }
      return response;
    }).catch(() => null);
    if (cached) {
      return cached;
    }
    const fresh = await network;
    if (fresh) {
      return fresh;
    }
    return offline();
  })());
});
