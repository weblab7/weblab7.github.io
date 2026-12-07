/* كاشير بوتيك تريند: تشغيل من غير إنترنت */
var CACHE='trend-cashier-v1';
var SHELL=['./','./index.html','./cashier.css?v=1','./cashier.js?v=1','./store.js?v=1','./catalog.js?v=1','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/favicon-32.png','./fonts/fonts.css','./fonts/cairo-0.ttf','./fonts/cairo-2.ttf','./fonts/cairo-3.ttf','./fonts/cairo-4.ttf','./fonts/cairo-5.ttf','./fonts/cairo-1.ttf'].concat(['tee-white','polo-white','tee-green','hoodie-white','hoodie-black','jacket-denim','jeans-blue','pants-beige','dress-black','dress-red','sneaker-white','sneaker-blue','caps','bag-leather'].map(function(n){return './img/'+n+'.jpg'}));
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.indexOf('/owner/')>-1)return;
 var nf=r.mode==='navigate'||/\.(js|css|json)$/.test(u.pathname)||u.pathname.slice(-1)==='/';
 if(nf){var key=r.mode==='navigate'?'./index.html':r;e.respondWith(new Promise(function(res){var done=false;
  function fb(){caches.match(key,{ignoreSearch:false}).then(function(m){if(!done){done=true;res(m||Response.error())}})}
  var t=setTimeout(fb,3000);
  fetch(r).then(function(x){clearTimeout(t);if(done)return;done=true;if(x&&x.ok){var c=x.clone();caches.open(CACHE).then(function(k){k.put(key,c)})}res(x)},function(){clearTimeout(t);fb()})}));return}
 e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(x){if(x&&x.ok){var c=x.clone();caches.open(CACHE).then(function(k){k.put(r,c)})}return x})}))});
