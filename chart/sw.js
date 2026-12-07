/* 차트 만들기 설치판 — 오프라인용 (새 판이 있으면 먼저 받고, 인터넷이 없으면 저장본)
   12-07 레드팀 Y6: 파일을 하나씩 저장(하나가 없어도 설치됨) · 마스크 아이콘 포함 · 물음표 값은 떼고 저장 · 화면이 아닌 요청에는 앱 화면을 주지 않음 */
const C = "chart-app-v1.1-12071800-safe";
const FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", "icon-512-mask.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("chart-app-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith("/jesa_tools/chart/")) return;
  const key = u.origin + u.pathname, nav = e.request.mode === "navigate";
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; })
    .catch(() => caches.match(key).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || (nav ? caches.match("./") : Response.error())))); });
