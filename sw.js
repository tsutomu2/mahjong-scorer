// 卓上ポンづけ ── オフラインで開けるようにするための担当
//
// 麻雀店や人の家では電波が悪いことがある。アプリの本体と絵・音を先に取っておき、
// 圏外でも今までどおり開けるようにする。対局の記録はもともと端末の中なので、
// ここで用意するのは「アプリそのもの」だけ。
//
// ★ このファイルは手で置いているが、下の2行は build.js が書き替える。
//   VERSION が変わると新しい入れ物に入れ直し、古いものは捨てる。
const VERSION = "2b0ef3b0cba3";
const EXTRA = [];   // React など、外から読み込むもの（build.js が入れる）

const CACHE = "ponzuke-" + VERSION;

// 絵・音・映像。大きいので、アプリを更新しても取り直さずに使い続ける（RUNTIME に入れる）。
// ★ 中身を変えるときは、必ずファイル名も変える（同じ名前のままだと、古いものが使われ続ける）
const KEEP = [
  "./assets/table.jpg",
  "./assets/intro2.jpg",
  "./assets/intro2.mp4",
  "./assets/tiles/wind.webp",
  "./assets/tiles/wind-flip.webp",
  "./assets/tiles/stick.webp",
  "./assets/tiles/table4.webp",
  "./assets/tiles/table3.webp",
  "./assets/sfx/dice.bin",
  "./assets/win/man.webp",
  "./assets/win/gan.webp",
  "./assets/win/hane.webp",
  "./assets/win/bai.webp",
  "./assets/win/san.webp",
  "./assets/win/yaku.webp",
  "./assets/win/man2.webp",
  "./assets/win/fly.webp",
  "./assets/win/hit.mp3",
  "./assets/win/call.mp3",
];

// アプリを開くのに要るもの。音声は数が多いので、使ったときに取っておく方式にする
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./vendor/react.production.min.js",
  "./vendor/react-dom.production.min.js",
];

// 長く取っておく先（KEEP と、あとから取るフォント・音声）。本体とは別の入れ物にして、
// アプリを更新しても消えないようにする
const RUNTIME = "ponzuke-runtime";
const KEEP_URLS = KEEP.map(u => new URL(u, self.location.href).href);

// 1つでも失敗すると全部が入らないので、1件ずつ入れて、失敗は見送る
const addAllSafe = async (cache, urls) => {
  await Promise.all(urls.map(async (u) => {
    try { await cache.add(new Request(u, { cache: "reload" })); } catch {}
  }));
};

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await addAllSafe(cache, SHELL.concat(EXTRA));
    const keep = await caches.open(RUNTIME), miss = [];
    for (const u of KEEP_URLS) if (!(await keep.match(u))) miss.push(u);   // もう持っているものは、取り直さない
    await addAllSafe(keep, miss);
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map(n => {
      if (n === CACHE || n === RUNTIME) return null;
      return caches.delete(n);      // 古い版の入れ物を捨てる
    }));
    // もう使わなくなった絵・音・映像も捨てる（声は、使ったときに取ったものなので残す）
    const keep = await caches.open(RUNTIME);
    await Promise.all((await keep.keys()).map(r => {
      const u = new URL(r.url);
      return u.origin === self.location.origin && u.pathname.includes("/assets/") && !isVoice(u) && !KEEP_URLS.includes(u.href) ? keep.delete(r) : null;
    }));
    await self.clients.claim();
  })());
});

// 画面から「新しい版に切り替えて」と言われたら、待たずに交代する
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

// 取っておいたものがあればそれを返し、無ければ取りに行く。
// 取りに行けたものは次回のために control しておく
const cacheFirst = async (req, cacheName) => {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) { try { await cache.put(req, res.clone()); } catch {} }
  return res;
};

const isFont = (url) =>
  url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
// 音声は数が多いので、鳴らしたものだけ取っておく
const isVoice = (url) => url.pathname.includes("/assets/voice/");

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch { return; }

  // アプリを開くとき。?fr=… が付いていても同じ本体を返す
  if (req.mode === "navigate") {
    // アプリ本体（入口の / と index.html）だけを本体として扱う。
    // プライバシーポリシーなど別のページを本体として取っておくと、圏外で開いたときに
    // アプリの代わりにそのページが出てしまう
    const scopePath = new URL(self.registration.scope).pathname;
    const isApp = url.pathname === scopePath || url.pathname === scopePath + "index.html";
    if (!isApp) {
      e.respondWith(fetch(req).catch(async () => (await caches.match(req)) || Response.error()));
      return;
    }
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      // 新しい版を取りに行きつつ、電波が弱くて3秒待っても来なければ取っておいた本体で開く
      const net = fetch(req).then(async (res) => {
        if (res && res.ok) { try { await cache.put("./index.html", res.clone()); } catch {} }
        return res;
      });
      try {
        const fresh = await Promise.race([net, new Promise((_, ng) => setTimeout(() => ng(new Error("slow")), 3000))]);
        if (fresh && fresh.ok) return fresh;
      } catch {}
      const hit = (await cache.match("./index.html")) || (await cache.match("./"));
      if (hit) return hit;
      try { return await net; } catch { return Response.error(); }
    })());
    return;
  }

  // 自分のところの絵・アイコン・設定ファイル
  if (url.origin === self.location.origin) {
    if (isVoice(url) || KEEP_URLS.includes(url.origin + url.pathname)) { e.respondWith(cacheFirst(req, RUNTIME).catch(() => fetch(req))); return; }
    e.respondWith(cacheFirst(req, CACHE).catch(() => fetch(req)));
    return;
  }

  // 文字の形（Google Fonts）と、EXTRA に挙げた外部の部品
  if (isFont(url) || EXTRA.includes(req.url)) {
    e.respondWith(cacheFirst(req, isFont(url) ? RUNTIME : CACHE).catch(() => fetch(req)));
    return;
  }

  // それ以外（Firebase など）は素通し。圏外なら普通に失敗させる
});
