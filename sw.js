// Ressourcenkarte Münnerstadt – Service Worker (Prototyp 0.85)
// Hält Seite, Leaflet und Relief als Vorrat im Gerät, damit die Karte ohne Netz startet.
var V="karte-v0.95";
var RELIEF="karte-relief-v1",BASE="karte-base-v1",EXT="karte-ext-v1",EXT_MAX=4000;
var CORE=["./","index.html","leaflet.js","leaflet.css","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png",
 "images/layers.png","images/layers-2x.png","images/marker-icon.png","images/marker-icon-2x.png","images/marker-shadow.png","relief_tiles.json","basemap_tiles.json","quests.json"];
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

// Notfallmodus: Die Seite meldet den Modus, er wird im Gerät gemerkt.
var MODE=null;
function getMode(){if(MODE!==null)return Promise.resolve(MODE);
 return caches.open("karte-state").then(function(c){return c.match("__mode")}).then(function(r){return r?r.text():"normal"}).then(function(t){MODE=t;return t}).catch(function(){return "normal"})}
self.addEventListener("message",function(e){
 if(e.data&&e.data.t==="mode"){MODE=e.data.notfall?"notfall":"normal";
  e.waitUntil(caches.open("karte-state").then(function(c){return c.put("__mode",new Response(MODE))}))}
});
function offlineOnly(req,u){
 if(u.origin===self.location.origin&&(req.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname)))
  return caches.open(V).then(function(c){return c.match("index.html")}).then(function(r){return r||new Response("Nicht im Vorrat",{status:503})});
 return caches.match(req,{ignoreSearch:true}).then(function(r){return r||caches.match(req.url)}).then(function(r){return r||new Response("",{status:503,statusText:"Notfallmodus"})});
}
function normal(req,u){
 if(u.origin===self.location.origin){
  if(u.pathname.indexOf("/relief_tiles/")>-1)return cacheFirst(req,RELIEF);
  if(u.pathname.indexOf("/basemap_tiles/")>-1)return cacheFirst(req,BASE);
  if(req.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname))return pageNetworkFirst(req);
  return cacheFirst(req,V);
 }
 if(TILEHOSTS.indexOf(u.hostname)>-1)return extTile(req);
 return fetch(req);
}
self.addEventListener("fetch",function(e){
 var req=e.request;if(req.method!=="GET")return;
 var u=new URL(req.url);if(u.protocol!=="http:"&&u.protocol!=="https:")return;
 e.respondWith(getMode().then(function(m){return m==="notfall"?offlineOnly(req,u):normal(req,u)}));
});
