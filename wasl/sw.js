const CACHE='choo-wasl-v3';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var req=e.request;if(req.method!=='GET')return;var u=new URL(req.url);if(u.origin!==location.origin)return;
var isDoc=(req.mode==='navigate')||(req.destination==='document')||(u.pathname.endsWith('/')||u.pathname.endsWith('index.html'));
if(isDoc){e.respondWith(fetch(req,{cache:'no-store'}).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp)})}return res}).catch(function(){return caches.match(req,{ignoreSearch:true}).then(function(h){return h||caches.match('./index.html')})}));return;}
e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(hit){return hit||fetch(req).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp)})}return res})}));
});
