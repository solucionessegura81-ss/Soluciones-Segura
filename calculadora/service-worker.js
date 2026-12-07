
const CACHE_NAME = "soluciones-segura-calculadora-v2";

const ARCHIVOS = [
    "./",
    "./index.html",
    "./styles.css",
    "./app.js",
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


// ACTIVACIÓN Y LIMPIEZA SEGURA

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key =>
                        key.startsWith("soluciones-segura-calculadora-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))

            );

        })

    );

    self.clients.claim();

});


// GESTIÓN DE SOLICITUDES

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // No interceptar recursos externos

    if (url.origin !== self.location.origin) return;

    // Trabajar únicamente dentro de la calculadora

    if (!url.pathname.startsWith(new URL("./", self.registration.scope).pathname)) {
        return;
    }

    // Páginas: primero intentar obtener la versión actualizada

    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request)
                .then(response => {

                    if (response.ok) {

                        const copia = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put("./index.html", copia);
                        });

                    }

                    return response;

                })
                .catch(async () => {

                    const cache = await caches.open(CACHE_NAME);

                    return await cache.match("./index.html");

                })

        );

        return;

    }


    // Archivos de la aplicación: caché primero

    event.respondWith(

        caches.match(request).then(async cached => {

            if (cached) return cached;

            try {

                const response = await fetch(request);

                if (response.ok) {

                    const cache = await caches.open(CACHE_NAME);

                    await cache.put(request, response.clone());

                }

                return response;

            } catch (error) {

                return new Response(
                    "No hay conexión disponible.",
                    {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain; charset=utf-8"
                        }
                    }
                );

            }

        })

    );

});
