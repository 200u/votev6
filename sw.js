const CACHE_NAME = "votesystem-offline-v4";
const ASSETS = [
  "./vote_full_color_cards.html",
  "./sw.js",
  "./photos/akane.jpg",
  "./photos/hamamero.jpg",
  "./photos/reina.jpg",
  "./photos/sorara.jpg",
  "./photos/yusepi.jpg",
  "./photos/ruta.jpg",
  "./photos/hina.jpg"
];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(ASSETS);
    }).then(function(){
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(key){
        if(key !== CACHE_NAME) return caches.delete(key);
        return Promise.resolve();
      }));
    }).then(function(){
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function(event){
  if(event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).then(function(response){
      const copy = response.clone();
      caches.open(CACHE_NAME).then(function(cache){
        cache.put(event.request, copy);
      });
      return response;
    }).catch(function(){
      return caches.match(event.request).then(function(cached){
        if(cached) return cached;
        if(event.request.mode === "navigate"){
          return caches.match("./vote_full_color_cards.html");
        }
        return undefined;
      });
    })
  );
});
