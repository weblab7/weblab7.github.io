/* الكاشير: تخزين محلي أولاً، ثم رفع الفواتير تلقائيًا */
(function(g){'use strict';
var T=g.TC,rd=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},wr=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var K={orders:'trend.orders.v2',queue:'trend.queue.v2',shift:'trend.shift.v2',shifts:'trend.shifts.v2',shiftQueue:'trend.shiftq.v2',seq:'trend.seq.v2',items:'trend.items.v2',variants:'trend.variants.v1',perms:'trend.perms.v1',settings:'trend.settings.v2',ver:'trend.ver.v2',cust:'trend.cust.v3',custq:'trend.custq.v3'};
var dkey=T.dkey;
function authed(name,args,ms){args=args||{};try{args.t=T.Auth.get()}catch(e){args.t=''}return T.rpc(name,args,ms)}
var Store={net:'unknown',pending:0,syncing:false,_subs:[],_cat:[],
 onStatus:function(cb){this._subs.push(cb)},onCatalog:function(cb){this._cat.push(cb)},
 _emit:function(){var s={net:this.net,pending:this.pending,syncing:this.syncing};this._subs.forEach(function(cb){try{cb(s)}catch(e){}})},
 items:function(){return rd(K.items,[])},
 variants:function(){return rd(K.variants,[])},
 setVariants:function(v){wr(K.variants,v||[])},
 stockOf:function(vid){var v=rd(K.variants,[]).filter(function(x){return x.id===vid})[0];return v?v.stock:0},
 adjustStock:function(vid,d){var a=rd(K.variants,[]);a.forEach(function(v){if(v.id===vid)v.stock=(v.stock||0)+d});wr(K.variants,a)},perms:function(){var p=rd(K.perms,{})||{};return {profit:p.profit!==false,cancel:p.cancel!==false,del:p.del!==false,price:p.price!==false}},
 setPerms:function(p){wr(K.perms,p||{})},
 holds:function(){return authed('boutique_holds_list',{})},
 holdSave:function(h){return authed('boutique_hold_save',{h:h})},
 holdDelete:function(hid){return authed('boutique_hold_delete',{hid:hid})},
 cancelOrder:function(oid,reason){return authed('boutique_cancel_order',{oid:oid,reason:reason||''})},
 deleteOrder:function(oid,reason){return authed('boutique_delete_order',{oid:oid,reason:reason||''})},
 settings:function(){var s=rd(K.settings,{name:'',logo:'',phone:'',addr:'',tax_no:'',tax_rate:0,footer:'',paper:'80'});if(!s.paper)s.paper='80';s.name=s.name||T.shopName;s.currency=s.currency||'ج.م';return s},
 init:function(){var sd=g.BOUTIQUE_SEED;if(sd&&sd.items&&sd.items.length&&!rd(K.items,[]).length){wr(K.items,sd.items);if(sd.settings)wr(K.settings,sd.settings)}this.pending=rd(K.queue,[]).length;var self=this;
  g.addEventListener('online',function(){self.heartbeat()});g.addEventListener('offline',function(){self.net='down';self._emit()});
  setInterval(function(){self.heartbeat()},4000);this.heartbeat();return this},
 refreshCatalog:function(){var self=this;return Promise.all([T.rpc('boutique_get_items',{}),T.rpc('boutique_get_settings',{}),T.rpc('boutique_variants_list',{}),T.rpc('boutique_get_perms',{})]).then(function(r){wr(K.items,r[0]||[]);wr(K.settings,r[1]||{name:'',logo:''});wr(K.variants,r[2]||[]);wr(K.perms,r[3]||{});self._cat.forEach(function(cb){try{cb()}catch(e){}})})},
 heartbeat:function(){var self=this;if(self.syncing)return;
  if(rd(K.queue,[]).length||rd(K.shiftQueue,[]).length||rd(K.custq,[]).length)self.sync();
  return T.rpc('boutique_version',{},4000).then(function(v){self.net='ok';self._emit();if(v!==rd(K.ver,null)||!rd(K.items,[]).length)return self.refreshCatalog().then(function(){wr(K.ver,v)})},function(){self.net='down';self._emit()})},
 nextNo:function(){var s=rd(K.seq,{n:0});return (Number(s.n)||0)+1},
 reserveNo:function(){var self=this;if(self.net!=='ok')return Promise.resolve(self.commitNo());return authed('boutique_next_no',{}).then(function(n){n=Number(n)||0;if(n>0){wr(K.seq,{n:n});return n}return self.commitNo()},function(){return self.commitNo()})},
 commitNo:function(){var s=rd(K.seq,{n:0});s.n=(Number(s.n)||0)+1;wr(K.seq,s);return s.n},
 customers:function(){return rd(K.cust,[])},
 _saveCust:function(c){var a=rd(K.cust,[]),i=a.findIndex(function(x){return x.phone===c.phone});if(i>-1)a[i]=c;else a.unshift(c);wr(K.cust,a)},
 findLocal:function(q){q=String(q||'').trim();if(!q)return this.customers().slice(0,8);var n=T.normPhone(q);return this.customers().filter(function(c){return c.name.indexOf(q)>-1||(n.length>2&&c.phone.indexOf(n)>-1)}).slice(0,8)},
 addCustomer:function(name,phone){var c={phone:T.normPhone(phone),name:String(name||'').trim()};this._saveCust(c);var q=rd(K.custq,[]);q.push(c);wr(K.custq,q);this.sync();return c},
 lookupRemote:function(phone){var self=this,n=T.normPhone(phone);return T.rpc('boutique_find_customer',{ph:n},5000).then(function(r){if(r&&r.phone){self._saveCust({phone:r.phone,name:r.name||''});return r}return null})},
 placeOrder:function(lines,o,no){var sub=0,idisc=0;lines.forEach(function(l){sub+=l.price*l.qty;idisc+=Math.max(0,Math.min(l.disc||0,l.price*l.qty))});var disc=Math.max(0,Math.min(Math.round(o.discount||0),sub-idisc));var sh=rd(K.shift,null);
  var u=rd('trend.user.v1',null);
  var ord={id:T.uid(),order_no:Number(no)||this.commitNo(),day:dkey(),created_at:new Date().toISOString(),subtotal:sub,discount:disc+idisc,total:sub-idisc-disc,payment:o.payment,
   cash_amount:o.cash_amount==null?null:Number(o.cash_amount),visa_amount:o.visa_amount==null?null:Number(o.visa_amount),
   change_amount:o.change_amount==null?null:Number(o.change_amount),
   cashier:o.cashier||(u&&u.username)||'',
   lines:lines.map(function(l){return {id:l.id,name:l.name,size:l.size||'',color:l.color||'',price:l.price,qty:l.qty,variant_id:l.variant_id||null,disc:Math.round(l.disc||0)}}),
   shift_id:sh?sh.id:null,device:'cashier',customer_phone:o.customer?o.customer.phone:null,customer_name:o.customer?o.customer.name:null,
   points_used:o.points_used||0,points_earned:o.points_earned||0,status:'done'};
  var l=rd(K.orders,[]);l.unshift(ord);wr(K.orders,l.slice(0,3000));
  var q=rd(K.queue,[]);q.push(ord);wr(K.queue,q);this.pending=q.length;
  lines.forEach(function(l2){if(l2.variant_id)Store.adjustStock(l2.variant_id,-l2.qty)});
  this._emit();this.sync();return ord},
 sync:function(){var self=this;if(self.syncing)return Promise.resolve();
  var q=rd(K.queue,[]),sq=rd(K.shiftQueue,[]),cq=rd(K.custq,[]),rq=rd('trend.refq.v1',[]),eq=rd('trend.expq.v1',[]);self.pending=q.length;
  if(!q.length&&!sq.length&&!cq.length&&!rq.length&&!eq.length){self._emit();return Promise.resolve()}
  self.syncing=true;self._emit();var ok=true,p=Promise.resolve();
  if(cq.length)p=p.then(function(){return T.rpc('boutique_add_customers',{p:cq},15000)}).then(function(){var ph={};cq.forEach(function(c){ph[c.phone]=1});wr(K.custq,rd(K.custq,[]).filter(function(c){return !ph[c.phone]}))});
  if(q.length)p=p.then(function(){return authed('boutique_add_orders2',{p:q},20000)}).then(function(r){var ids={};q.forEach(function(o){ids[o.id]=1});
   if(r&&r.nos){var l=rd(K.orders,[]),ch=false,mx=0;l.forEach(function(o){var nn=r.nos[o.id];if(nn!=null){if(nn>mx)mx=nn;if(o.order_no!==nn){o.order_no=nn;ch=true}}});if(ch)wr(K.orders,l);
    if(mx){var s=rd(K.seq,{n:0});if((Number(s.n)||0)<mx){s.n=mx;wr(K.seq,s)}}}
   wr(K.queue,rd(K.queue,[]).filter(function(o){return !ids[o.id]}))});
  if(eq.length)p=p.then(function(){return T.rpc('boutique_add_expenses',{p:eq},15000)}).then(function(){var ids={};eq.forEach(function(o){ids[o.id]=1});try{localStorage.setItem('trend.expq.v1',JSON.stringify(rd('trend.expq.v1',[]).filter(function(o){return !ids[o.id]})))}catch(e){}});
  if(rq.length)p=p.then(function(){return authed('boutique_add_refunds',{p:rq},15000)}).then(function(n){if(typeof n!=='number')throw new Error('refunds not saved');var ids={};rq.slice(0,n||0).forEach(function(o){ids[o.id]=1});try{localStorage.setItem('trend.refq.v1',JSON.stringify(rd('trend.refq.v1',[]).filter(function(o){return !ids[o.id]})))}catch(e){}});
  p=p.then(function(){if(!sq.length)return;return T.rpc('boutique_add_shifts',{p:sq},15000).then(function(){var ids={};sq.forEach(function(s){ids[s.id]=1});wr(K.shiftQueue,rd(K.shiftQueue,[]).filter(function(s){return !ids[s.id]}))})});
  return p.then(function(){},function(){ok=false}).then(function(){self.pending=rd(K.queue,[]).length;self.net=ok?'ok':'down';self.syncing=false;self._emit()})},
 shift:function(){return rd(K.shift,null)},
 user:function(){return rd('trend.user.v1',null)},
 setUser:function(u){if(u)wr('trend.user.v1',u);else try{localStorage.removeItem('trend.user.v1')}catch(e){}},
 openShift:function(opening){var u=rd('trend.user.v1',null)||{};var s={id:T.uid(),cashier:u.username||'',opening_cash:Math.max(0,Number(opening)||0),opened_at:new Date().toISOString(),closed_at:null,status:'open',orders_count:0,total:0,cash_total:0,vodafone_total:0,visa_total:0,best_item:'',device:'cashier'};wr(K.shift,s);return s},
 stats:function(){var s=rd(K.shift,null);if(!s)return {orders:0,total:0,cash:0,vodafone:0,visa:0,best:'',expenses:0,opening:0,expected:0,refunds:0};
  var all=rd(K.orders,[]),os=all.filter(function(o){return o.shift_id===s.id}),r={orders:os.length,total:0,cash:0,vodafone:0,visa:0,best:''},m={},byId={};
  all.forEach(function(o){byId[o.id]=o});
  os.forEach(function(o){var t=Number(o.total)||0,m2=T.paySplit(o);r.total+=t;r.cash+=m2.cash||0;r.vodafone+=m2.vodafone||0;r.visa+=m2.visa||0;(o.lines||[]).forEach(function(l){m[l.name]=(m[l.name]||0)+l.qty})});
  r.refunds=0;rd('trend.refunds.v1',[]).filter(function(f){return f.shift_id===s.id}).forEach(function(f){var m3=T.payRefund(f,byId);r.total-=f.amount;r.cash-=m3.cash||0;r.vodafone-=m3.vodafone||0;r.visa-=m3.visa||0;r.refunds+=f.amount});
  r.expenses=0;rd('trend.exp.v1',[]).filter(function(x){return x.shift_id===s.id}).forEach(function(x){r.expenses+=x.amount});r.opening=s.opening_cash||0;r.expected=r.opening+r.cash-r.expenses;
  var bn=0;Object.keys(m).forEach(function(n){if(m[n]>bn){bn=m[n];r.best=n}});return r},
 addExpense:function(a,note){var s=rd(K.shift,null);var x={id:T.uid(),shift_id:s?s.id:null,created_at:new Date().toISOString(),day:dkey(),amount:a,note:note||'',device:'cashier'};var l=rd('trend.exp.v1',[]);l.unshift(x);wr('trend.exp.v1',l.slice(0,3000));var q=rd('trend.expq.v1',[]);q.push(x);wr('trend.expq.v1',q);this.sync();return x},
 closeShift:function(counted){var s=rd(K.shift,null);if(!s)return null;var st=this.stats();
  var c={id:s.id,opened_at:s.opened_at,closed_at:new Date().toISOString(),status:'closed',orders_count:st.orders,total:st.total,cash_total:st.cash,vodafone_total:st.vodafone,visa_total:st.visa,cashier:(s.cashier||''),best_item:st.best,device:'cashier',opening_cash:st.opening,expenses_total:st.expenses,refunds_total:st.refunds,counted_cash:(counted==null?null:counted),cash_diff:(counted==null?null:counted-st.expected)};
  var h=rd(K.shifts,[]);h.unshift(c);wr(K.shifts,h.slice(0,200));wr(K.shift,null);var sq=rd(K.shiftQueue,[]);sq.push(c);wr(K.shiftQueue,sq);this.sync();return c}};
g.Store=Store})(window);
