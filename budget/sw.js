/* 가계부 달력 — 오프라인용 (새 버전이 있으면 먼저 받고, 인터넷이 없으면 저장본)
   12-07 레드팀 17: 파일을 하나씩 저장(마스크 아이콘 포함) · 물음표 값은 떼고 저장 · 화면 요청이 아니면 앱 화면을 주지 않음 · 화면은 3초 안에 응답 없으면 저장본 */
const C = "budget-calendar-v1.1-12072200-safe";
const FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", "icon-512-mask.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("budget-calendar-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const nav = e.request.mode === "navigate", key = u.origin + u.pathname;
  const fb = () => caches.match(key).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || (nav ? caches.match("./") : Response.error()));
  const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; });
  if (!nav) { e.respondWith(net.catch(fb)); return; }
  e.respondWith(new Promise(res => { let done = false; const go = r => { if (!done && r) { done = true; res(r); } };
    const t = setTimeout(() => fb().then(r => { if (r && r.type !== "error") go(r); }), 3000);
    net.then(r => { clearTimeout(t); go(r); }).catch(() => { clearTimeout(t); fb().then(r => { if (!done) { done = true; res(r || Response.error()); } }); }); })); });
