/* الكاشير: تخزين محلي أولاً، ثم رفع الفواتير تلقائيًا */
(function(g){'use strict';
var T=g.TC,rd=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},wr=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var K={orders:'trend.orders.v2',queue:'trend.queue.v2',shift:'trend.shift.v2',shifts:'trend.shifts.v2',shiftQueue:'trend.shiftq.v2',seq:'trend.seq.v2',items:'trend.items.v2',settings:'trend.settings.v2',ver:'trend.ver.v2',cust:'trend.cust.v3',custq:'trend.custq.v3'};
var dkey=T.dkey;
var Store={net:'unknown',pending:0,syncing:false,_subs:[],_cat:[],
 onStatus:function(cb){this._subs.push(cb)},onCatalog:function(cb){this._cat.push(cb)},
 _emit:function(){var s={net:this.net,pending:this.pending,syncing:this.syncing};this._subs.forEach(function(cb){try{cb(s)}catch(e){}})},
 items:function(){return rd(K.items,[])},settings:function(){var s=rd(K.settings,{name:'',logo:''});s.name=T.shopName;return s},
 init:function(){this.pending=rd(K.queue,[]).length;var self=this;
  g.addEventListener('online',function(){self.heartbeat()});g.addEventListener('offline',function(){self.net='down';self._emit()});
  setInterval(function(){self.heartbeat()},4000);this.heartbeat();return this},
 refreshCatalog:function(){var self=this;return Promise.all([T.rpc('boutique_get_items',{}),T.rpc('boutique_get_settings',{})]).then(function(r){wr(K.items,r[0]||[]);wr(K.settings,r[1]||{name:'',logo:''});self._cat.forEach(function(cb){try{cb()}catch(e){}})})},
 heartbeat:function(){var self=this;if(self.syncing)return;
  if(rd(K.queue,[]).length||rd(K.shiftQueue,[]).length||rd(K.custq,[]).length)self.sync();
  return T.rpc('boutique_version',{},4000).then(function(v){self.net='ok';self._emit();if(v!==rd(K.ver,null))return self.refreshCatalog().then(function(){wr(K.ver,v)})},function(){self.net='down';self._emit()})},
 nextNo:function(){var s=rd(K.seq,{day:'',n:0}),d=dkey();if(s.day!==d)s={day:d,n:0};return s.n+1},
 commitNo:function(){var s=rd(K.seq,{day:'',n:0}),d=dkey();if(s.day!==d)s={day:d,n:0};s.n++;wr(K.seq,s);return s.n},
 customers:function(){return rd(K.cust,[])},
 _saveCust:function(c){var a=rd(K.cust,[]),i=a.findIndex(function(x){return x.phone===c.phone});if(i>-1)a[i]=c;else a.unshift(c);wr(K.cust,a)},
 findLocal:function(q){q=String(q||'').trim();if(!q)return this.customers().slice(0,8);var n=T.normPhone(q);return this.customers().filter(function(c){return c.name.indexOf(q)>-1||(n.length>2&&c.phone.indexOf(n)>-1)}).slice(0,8)},
 addCustomer:function(name,phone){var c={phone:T.normPhone(phone),name:String(name||'').trim()};this._saveCust(c);var q=rd(K.custq,[]);q.push(c);wr(K.custq,q);this.sync();return c},
 lookupRemote:function(phone){var self=this,n=T.normPhone(phone);return T.rpc('boutique_find_customer',{ph:n},5000).then(function(r){if(r&&r.phone){self._saveCust({phone:r.phone,name:r.name||''});return r}return null})},
 placeOrder:function(lines,o){var sub=0;lines.forEach(function(l){sub+=l.price*l.qty});var disc=Math.max(0,Math.min(Math.round(o.discount||0),sub));var sh=rd(K.shift,null);
  var ord={id:T.uid(),order_no:this.commitNo(),day:dkey(),created_at:new Date().toISOString(),subtotal:sub,discount:disc,total:sub-disc,payment:o.payment,
   lines:lines.map(function(l){return {id:l.id,name:l.name,size:l.size||'',price:l.price,qty:l.qty}}),shift_id:sh?sh.id:null,device:'cashier',customer_phone:o.customer?o.customer.phone:null,customer_name:o.customer?o.customer.name:null};
  var l=rd(K.orders,[]);l.unshift(ord);wr(K.orders,l.slice(0,3000));
  var q=rd(K.queue,[]);q.push(ord);wr(K.queue,q);this.pending=q.length;this._emit();this.sync();return ord},
 sync:function(){var self=this;if(self.syncing)return Promise.resolve();
  var q=rd(K.queue,[]),sq=rd(K.shiftQueue,[]),cq=rd(K.custq,[]);self.pending=q.length;
  if(!q.length&&!sq.length&&!cq.length){self._emit();return Promise.resolve()}
  self.syncing=true;self._emit();var ok=true,p=Promise.resolve();
  if(cq.length)p=p.then(function(){return T.rpc('boutique_add_customers',{p:cq},15000)}).then(function(){var ph={};cq.forEach(function(c){ph[c.phone]=1});wr(K.custq,rd(K.custq,[]).filter(function(c){return !ph[c.phone]}))});
  if(q.length)p=p.then(function(){return T.rpc('boutique_add_orders',{p:q},15000)}).then(function(){var ids={};q.forEach(function(o){ids[o.id]=1});wr(K.queue,rd(K.queue,[]).filter(function(o){return !ids[o.id]}))});
  p=p.then(function(){if(!sq.length)return;return T.rpc('boutique_add_shifts',{p:sq},15000).then(function(){var ids={};sq.forEach(function(s){ids[s.id]=1});wr(K.shiftQueue,rd(K.shiftQueue,[]).filter(function(s){return !ids[s.id]}))})});
  return p.then(function(){},function(){ok=false}).then(function(){self.pending=rd(K.queue,[]).length;self.net=ok?'ok':'down';self.syncing=false;self._emit()})},
 shift:function(){return rd(K.shift,null)},
 openShift:function(){var s={id:T.uid(),opened_at:new Date().toISOString(),closed_at:null,status:'open',orders_count:0,total:0,cash_total:0,vodafone_total:0,visa_total:0,best_item:'',device:'cashier'};wr(K.shift,s);return s},
 stats:function(){var s=rd(K.shift,null);if(!s)return {orders:0,total:0,cash:0,vodafone:0,visa:0,best:''};
  var os=rd(K.orders,[]).filter(function(o){return o.shift_id===s.id}),r={orders:os.length,total:0,cash:0,vodafone:0,visa:0,best:''},m={};
  os.forEach(function(o){r.total+=o.total;r[o.payment]=(r[o.payment]||0)+o.total;o.lines.forEach(function(l){m[l.name]=(m[l.name]||0)+l.qty})});
  var bn=0;Object.keys(m).forEach(function(n){if(m[n]>bn){bn=m[n];r.best=n}});return r},
 closeShift:function(){var s=rd(K.shift,null);if(!s)return null;var st=this.stats();
  var c={id:s.id,opened_at:s.opened_at,closed_at:new Date().toISOString(),status:'closed',orders_count:st.orders,total:st.total,cash_total:st.cash,vodafone_total:st.vodafone,visa_total:st.visa,best_item:st.best,device:'cashier'};
  var h=rd(K.shifts,[]);h.unshift(c);wr(K.shifts,h.slice(0,200));wr(K.shift,null);var sq=rd(K.shiftQueue,[]);sq.push(c);wr(K.shiftQueue,sq);this.sync();return c}};
g.Store=Store})(window);
