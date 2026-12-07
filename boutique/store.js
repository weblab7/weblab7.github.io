/* بوتيك تريند: الكاشير، تخزين محلي أولاً ثم رفع الطلبات لقاعدة البيانات */
(function(g){'use strict';
var SB_URL='https://odlxydomlcjihlfxxbzi.supabase.co';
var SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kbHh5ZG9tbGNqaWhsZnh4YnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTk4OTksImV4cCI6MjExMTczNTg5OX0.p8IPwidCKRWeQwoAwaPp_l9BAIEONR_STMGyt4M7Cls';
var K={orders:'trend.orders.v1',queue:'trend.queue.v1',shift:'trend.shift.v1',shifts:'trend.shifts.v1',shiftQueue:'trend.shiftq.v1',seq:'trend.seq.v1'};
function rd(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function uid(){if(g.crypto&&crypto.randomUUID)return crypto.randomUUID();var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=b[6]&15|64;b[8]=b[8]&63|128;var h=Array.prototype.map.call(b,function(x){return (x+256).toString(16).slice(1)}).join('');return h.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5')}
function req(path,o){o=o||{};var c=new AbortController(),t=setTimeout(function(){c.abort()},o.timeout||6000);
 var h={apikey:SB_KEY,Authorization:'Bearer '+SB_KEY};if(o.body)h['Content-Type']='application/json';if(o.headers)for(var k in o.headers)h[k]=o.headers[k];
 return fetch(SB_URL+'/rest/v1/'+path,{method:o.method||'GET',headers:h,body:o.body,cache:'no-store',signal:c.signal}).then(function(r){clearTimeout(t);if(!r.ok){var e=new Error('HTTP '+r.status);e.status=r.status;throw e}return r},function(e){clearTimeout(t);throw e})}
var Store={net:'unknown',pending:0,syncing:false,_subs:[],
 onStatus:function(cb){this._subs.push(cb)},
 _emit:function(){var s={net:this.net,pending:this.pending,syncing:this.syncing};this._subs.forEach(function(cb){try{cb(s)}catch(e){}})},
 init:function(){this.pending=rd(K.queue,[]).length;var self=this;
  g.addEventListener('online',function(){self.heartbeat()});g.addEventListener('offline',function(){self.net='down';self._emit()});
  setInterval(function(){self.heartbeat()},4000);this.heartbeat();return this},
 heartbeat:function(){var self=this;if(self.syncing)return;
  if(rd(K.queue,[]).length||rd(K.shiftQueue,[]).length){return self.sync()}
  return req('boutique_items?select=id&limit=1',{timeout:4000}).then(function(){self.net='ok';self._emit()},function(){self.net='down';self._emit()})},
 nextNo:function(){var s=rd(K.seq,{day:'',n:0}),d=dkey();if(s.day!==d)s={day:d,n:0};return s.n+1},
 commitNo:function(){var s=rd(K.seq,{day:'',n:0}),d=dkey();if(s.day!==d)s={day:d,n:0};s.n++;wr(K.seq,s);return s.n},
 placeOrder:function(cart,o){var sub=0;cart.forEach(function(l){sub+=l.price*l.qty});var disc=Math.max(0,Math.min(Math.round(o.discount||0),sub));
  var sh=rd(K.shift,null);
  var ord={id:uid(),order_no:this.commitNo(),day:dkey(),created_at:new Date().toISOString(),subtotal:sub,discount:disc,total:sub-disc,payment:o.payment,
   lines:cart.map(function(l){return {id:l.id,name:l.name,price:l.price,qty:l.qty}}),shift_id:sh?sh.id:null,device:'cashier'};
  var l=rd(K.orders,[]);l.unshift(ord);wr(K.orders,l.slice(0,3000));
  var q=rd(K.queue,[]);q.push(ord);wr(K.queue,q);this.pending=q.length;this._emit();this.sync();return ord},
 sync:function(){var self=this;if(self.syncing)return Promise.resolve();
  var q=rd(K.queue,[]),sq=rd(K.shiftQueue,[]);self.pending=q.length;
  if(!q.length&&!sq.length){self._emit();return Promise.resolve()}
  self.syncing=true;self._emit();
  var H={Prefer:'resolution=ignore-duplicates,return=minimal'},ok=true;
  var p=Promise.resolve();
  if(q.length)p=p.then(function(){return req('boutique_orders?on_conflict=id',{method:'POST',headers:H,body:JSON.stringify(q),timeout:12000})}).then(function(){
    var ids={};q.forEach(function(o){ids[o.id]=1});wr(K.queue,rd(K.queue,[]).filter(function(o){return !ids[o.id]}))});
  p=p.then(function(){if(!sq.length)return;return req('boutique_shifts?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(sq),timeout:12000}).then(function(){
    var ids={};sq.forEach(function(s){ids[s.id]=1});wr(K.shiftQueue,rd(K.shiftQueue,[]).filter(function(s){return !ids[s.id]}))})});
  return p.then(function(){},function(){ok=false}).then(function(){self.pending=rd(K.queue,[]).length;self.net=ok?'ok':'down';self.syncing=false;self._emit()})},
 shift:function(){return rd(K.shift,null)},
 openShift:function(){var s={id:uid(),opened_at:new Date().toISOString(),closed_at:null,status:'open',orders_count:0,total:0,cash_total:0,vodafone_total:0,visa_total:0,best_item:'',device:'cashier'};wr(K.shift,s);return s},
 stats:function(){var s=rd(K.shift,null);if(!s)return {orders:0,total:0,cash:0,vodafone:0,visa:0,best:''};
  var os=rd(K.orders,[]).filter(function(o){return o.shift_id===s.id}),r={orders:os.length,total:0,cash:0,vodafone:0,visa:0,best:''},m={};
  os.forEach(function(o){r.total+=o.total;r[o.payment]=(r[o.payment]||0)+o.total;o.lines.forEach(function(l){m[l.name]=(m[l.name]||0)+l.qty})});
  var bn=0;Object.keys(m).forEach(function(n){if(m[n]>bn){bn=m[n];r.best=n}});return r},
 closeShift:function(){var s=rd(K.shift,null);if(!s)return null;var st=this.stats();
  var c={id:s.id,opened_at:s.opened_at,closed_at:new Date().toISOString(),status:'closed',orders_count:st.orders,total:st.total,cash_total:st.cash,vodafone_total:st.vodafone,visa_total:st.visa,best_item:st.best,device:'cashier'};
  var h=rd(K.shifts,[]);h.unshift(c);wr(K.shifts,h.slice(0,200));wr(K.shift,null);var sq=rd(K.shiftQueue,[]);sq.push(c);wr(K.shiftQueue,sq);this.sync();return c},
 localOrders:function(){return rd(K.orders,[])}};
g.Store=Store})(window);
