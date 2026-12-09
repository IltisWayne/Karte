// Ressourcenkarte Münnerstadt – Service Worker (Prototyp 0.7)
// Hält Seite, Leaflet und Relief als Vorrat im Gerät, damit die Karte ohne Netz startet.
var V="karte-v0.7";
var RELIEF="karte-relief-v1",BASE="karte-base-v1",EXT="karte-ext-v1",EXT_MAX=4000;
var CORE=["./","index.html","leaflet.js","leaflet.css","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png",
 "images/layers.png","images/layers-2x.png","images/marker-icon.png","images/marker-icon-2x.png","images/marker-shadow.png","relief_tiles.json","basemap_tiles.json"];
var TILEHOSTS=["server.arcgisonline.com","tile.openstreetmap.org","tile.opentopomap.org","a.tile.opentopomap.org","b.tile.opentopomap.org","c.tile.opentopomap.org"];

self.addEventListener("install",function(e){
 e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("karte-v")===0&&k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});

function cacheFirst(req,name){
 return caches.open(name).then(function(c){return c.match(req,{ignoreSearch:true}).then(function(hit){
  return hit||fetch(req).then(function(r){if(r&&r.ok)c.put(req,r.clone());return r});
 })});
}
function pageNetworkFirst(req){
 return caches.open(V).then(function(c){
  var net=fetch(req).then(function(r){if(r&&r.ok){c.put("index.html",r.clone());return r}throw new Error("http")});
  var fallback=net.catch(function(){return c.match("index.html")});
  var timer=new Promise(function(res){setTimeout(res,4000)}).then(function(){return c.match("index.html")}).then(function(h){return h||fallback});
  return Promise.race([fallback,timer]);
 });
}
var puts=0;
function trimExt(c){c.keys().then(function(ks){var n=ks.length-EXT_MAX;for(var i=0;i<n;i++)c.delete(ks[i])})}
function extTile(req){
 return caches.open(EXT).then(function(c){return c.match(req.url).then(function(hit){
  var net=fetch(req.url,{mode:"cors",credentials:"omit"}).then(function(r){
   if(r&&r.ok){c.put(req.url,r.clone());if(++puts%50===0)trimExt(c)}return r})
   .catch(function(){return hit?null:fetch(req)});
  return hit||net;
 })});
}

self.addEventListener("fetch",function(e){
 var req=e.request;if(req.method!=="GET")return;
 var u=new URL(req.url);
 if(u.origin===self.location.origin){
  if(u.pathname.indexOf("/relief_tiles/")>-1)return e.respondWith(cacheFirst(req,RELIEF));
  if(u.pathname.indexOf("/basemap_tiles/")>-1)return e.respondWith(cacheFirst(req,BASE));
  if(req.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname))return e.respondWith(pageNetworkFirst(req));
  return e.respondWith(cacheFirst(req,V));
 }
 if(TILEHOSTS.indexOf(u.hostname)>-1)return e.respondWith(extTile(req));
});
