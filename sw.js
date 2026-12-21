/* 시안이의 놀이학교 — 오프라인 Service Worker
   APP_VERSION 을 바꾸면 새 캐시가 설치되고, 앱 안 [업데이트] 버튼이
   새 버전이 준비됐을 때 SKIP_WAITING → 새로고침을 실행합니다. */
const APP_VERSION = '2026-12-21-v5-coloring-art';
const CACHE_NAME = 'sian-play-school-' + APP_VERSION;

const PRECACHE = [
  './index.html',
  './style.css',
  './coloring-art.js',
  './app.js',
  './car-town.js',
  './pwa.js',
  './manifest.webmanifest',
  './audio/clips.js',
  './audio/bank-01.js',
  './audio/bank-02.js',
  './audio/bank-03.js',
  './audio/bank-04.js',
  './audio/bank-05.js',
  './audio/bank-06.js',
  './audio/bank-07.js',
  './audio/bank-08.js',
  './audio/bank-09.js',
  './audio/bank-10.js',
  './fonts/Jua-Regular.woff',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

const SCOPE_URL = new URL('./', self.location.href).href;
function cacheUrl(path) { return new URL(path, SCOPE_URL).href; }
const PRECACHE_URLS = PRECACHE.map(cacheUrl);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS.map((u) => new Request(u, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => {
      if (k.startsWith('sian-play-school-') && k !== CACHE_NAME) return caches.delete(k);
      return Promise.resolve();
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (req.mode === 'navigate') {
      const index = await cache.match(cacheUrl('./index.html'), { ignoreSearch: true });
      if (index) return index;
      try { return await fetch(req); } catch (e) { return new Response('오프라인 상태예요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    }
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') {
        try { await cache.put(req, res.clone()); } catch (e) {}
      }
      return res;
    } catch (e) {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
