// Хранит форму замера в телефоне, чтобы она открывалась без интернета.
// Форма сразу открывается из памяти, а свежая версия загружается следом и видна при следующем открытии.
const NAME = 'zamer-1', PAGE = new URL('./', self.registration.scope).href;
// сохраняется только сама форма, а не страница ошибки или входа в чужой Wi-Fi
async function load() {
  const r = await fetch(PAGE, {cache: 'no-cache'});
  if (r.ok && !r.redirected && (await r.clone().text()).includes("'bp-zamer'")) {
    await (await caches.open(NAME)).put(PAGE, r.clone());
    return {r, saved: true};
  }
  return {r, saved: false};
}
self.addEventListener('install', e => e.waitUntil((async () => {
  if (!(await load()).saved) throw new Error('форма не загрузилась');
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('zamer-') && k !== NAME) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || ![PAGE, PAGE + 'index.html'].includes(u.origin + u.pathname)) return;
  const fresh = load();
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => (await (await caches.open(NAME)).match(PAGE)) || (await fresh).r)());
});
