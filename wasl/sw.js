const CACHE='choo-wasl-v44';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k!=='cw-push-log'}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}).then(function(){return self.clients.matchAll({type:'window'}).then(function(cs){cs.forEach(function(c){try{c.postMessage({type:'cw-updated'})}catch(err){}})})}))});
self.addEventListener('fetch',function(e){var req=e.request;if(req.method!=='GET')return;var u=new URL(req.url);if(u.origin!==location.origin)return;
/* version.json: دايماً من الشبكة، ومفيش كاش ولا fallback بيفشل التطبيق */
if(u.pathname.endsWith('/version.json')){e.respondWith(fetch(req,{cache:'no-store'}).catch(function(){return new Response('{"min":"0.0.0","latest":"0.0.0"}',{status:200,headers:{'Content-Type':'application/json'}})}));return;}
/* مسار البيتا مايتلمسش من الكاش خالص */
if(u.pathname.indexOf('/beta/')>=0){e.respondWith(fetch(req,{cache:'no-store'}));return;}
var isDoc=(req.mode==='navigate')||(req.destination==='document')||(u.pathname.endsWith('/')||u.pathname.endsWith('index.html'));
if(isDoc){e.respondWith(fetch(req,{cache:'no-store'}).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp)})}return res}).catch(function(){return caches.match(req,{ignoreSearch:true}).then(function(h){return h||caches.match('./index.html')})}));return;}
e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(hit){return hit||fetch(req).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp)})}return res})}));
});

/* ===== الإشعارات (Web Push) ===== */
self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'چو وصل', body: (e.data && e.data.text()) || '' }; }
  var title = d.title ? ('چو وصل · ' + d.title) : 'چو وصل';
  var body = d.body || '';
  var url = d.url || './';
  e.waitUntil((async function(){
    try {
      var c = await caches.open('cw-push-log');
      await c.put('/last', new Response(JSON.stringify({ title: title, body: body, url: url, at: Date.now() }), { headers: { 'Content-Type': 'application/json' } }));
    } catch (err) {}
    await self.registration.showNotification(title, {
      body: body,
      icon: 'https://weblab7.github.io/wasl/icon-192.png',
      badge: 'https://weblab7.github.io/wasl/icon-192.png',
      image: 'https://weblab7.github.io/wasl/icon-192.png',
      tag: d.tag || 'cw',
      dir: 'rtl',
      lang: 'ar',
      data: { url: url }
    });
  })());
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var target = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil((async function(){
    var cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      try { if (c.url.indexOf(target.split('#')[0]) === 0) { c.navigate ? await c.navigate(target) : null; return c.focus(); } } catch (err) {}
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
