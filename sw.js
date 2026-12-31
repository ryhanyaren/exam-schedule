const CACHE = "exam-schedule-v8";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./2027/", "./2027/index.html"];

self.addEventListener("install", function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return Promise.all(ASSETS.map(function (u) {
                return cache.add(u).catch(function () {});
            }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener("fetch", function (event) {
    if (event.request.method !== "GET") return;
    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request).then(function (res) {
                var copy = res.clone();
                caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
                return res;
            }).catch(function () { return caches.match(event.request).then(function (hit) { return hit || caches.match("./index.html"); }); })
        );
        return;
    }
    event.respondWith(
        caches.match(event.request).then(function (hit) {
            if (hit) return hit;
            return fetch(event.request).then(function (res) {
                var copy = res.clone();
                caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
                return res;
            });
        })
    );
});
