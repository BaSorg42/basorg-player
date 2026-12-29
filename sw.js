/* BaSorg Player v11 – Offline-Service-Worker für GitHub Pages */
var CACHE = 'basorg-player-v11';
var CORE = ['./', './index.html', './manifest.webmanifest',
  './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-512-v2.png',
  './apple-touch-icon-v2.png', './favicon-32-v2.png', './favicon.ico'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); })
    .then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('message', function(e){
  if(e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if(url.origin !== self.location.origin) return;
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put('./index.html', copy); });
      return res;
    }).catch(function(){
      return caches.match('./index.html').then(function(r){
        return r || caches.match('./');
      });
    }));
    return;
  }
  var freshFirst = /\.(png|ico|webmanifest)$/.test(url.pathname);
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(function(cached){
    var network = fetch(e.request).then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return res;
    }).catch(function(){ return cached; });
    return freshFirst ? network : (cached || network);
  }));
});
