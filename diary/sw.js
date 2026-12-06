/* 일기 노트 — 오프라인용 (새 버전이 있으면 먼저 받고, 인터넷이 없으면 저장본)
   12-06 레드팀 12번: 물음표 값을 떼고 저장 · 그림 등 화면이 아닌 요청에는 앱 화면을 주지 않음 · 아이콘 3개 모두 저장 */
const C = "diary-note-v1.0-12062300-safe";
const FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", "icon-512-mask.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("diary-note-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const nav = e.request.mode === "navigate", key = u.origin + u.pathname;
  e.respondWith(fetch(nav ? new Request(e.request.url, { cache: "no-cache" }) : e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; })
    .catch(() => caches.match(key).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || (nav ? caches.match("./") : Response.error())))); });
