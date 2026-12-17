// Incrementar cuando se publique una actualización para evitar que los
// dispositivos sigan sirviendo app.js y librerías desde una caché anterior.
const CACHE_NAME = "soluciones-segura-calculadora-v46";

const ARCHIVOS = [
    "./",
    "./index.html",
    "./styles.css",
    "./app.js",
    "./html2pdf.bundle.min.js",
    "./jspdf.umd.min.js",
    "./jspdf.plugin.autotable.min.js",
    "./DejaVuSans.ttf",
    "./manifest.json",
    "./logo.png",
    "./favicon.svg",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// INSTALACIÓN
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ARCHIVOS);
        })
    );

    self.skipWaiting();
});


// ACTIVACIÓN
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys
                    .filter(key =>
                        (
                            key === "soluciones-segura-v1" ||
                            key.startsWith("soluciones-segura-calculadora-")
                        ) &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            );

        }).then(() => self.clients.claim())
    );

});


// SOLICITUDES
self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    const basePath = new URL("./", self.registration.scope).pathname;

    if (!url.pathname.startsWith(basePath)) return;

    event.respondWith(
        (async () => {

            const cache = await caches.open(CACHE_NAME);

            if (request.mode === "navigate") {

                try {

                    const response = await fetch(request);

                    if (response.ok) {
                        await cache.put("./index.html", response.clone());
                    }

                    return response;

                } catch {

                    return await cache.match("./index.html");

                }

            }

            // IMPORTANTE: buscar únicamente en la caché actual

            const cached = await cache.match(request);

            if (cached) return cached;

            try {

                const response = await fetch(request);

                if (response.ok) {
                    await cache.put(request, response.clone());
                }

                return response;

            } catch {

                return new Response(
                    "No hay conexión disponible.",
                    { status: 503 }
                );

            }

        })()
    );

});
