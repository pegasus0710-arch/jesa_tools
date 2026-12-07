/* 영어 노트 — 설치형(오프라인) · 열 때마다 새 판 확인
   12-06 레드팀 15번: 물음표 값은 떼고 저장(사본이 쌓이지 않게) · 그림 요청에 HTML을 주지 않음 · 3초 안에 응답 없으면 저장본 먼저 · 파일 하나가 없어도 설치는 됨 */
const C = "eng-app-v1.0-12072355-paste";
const FILES = ["./", "./index.html", "./manifest.json", "./jay.html", "./jay.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./favicon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("eng-app-") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const key = u.origin + u.pathname, nav = e.request.mode === "navigate";
  const fallback = () => caches.match(key).then(r => r || (nav ? caches.match(u.pathname.endsWith("jay.html") ? "./jay.html" : "./index.html") : Response.error()));
  const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; });
  e.respondWith(new Promise(res => {
    let done = false; const go = r => { if (!done && r) { done = true; res(r); } };
    const t = setTimeout(() => fallback().then(r => { if (r && r.type !== "error") go(r); }), 3000);
    net.then(r => { clearTimeout(t); go(r); }).catch(() => { clearTimeout(t); fallback().then(r => { done ? 0 : (done = true, res(r || Response.error())); }); });
  }));
});
