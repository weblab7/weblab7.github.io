(function(){'use strict';
var T=TC,$=function(s){return document.getElementById(s)},esc=T.esc,fmt=T.fmt;
T.Auth.store=localStorage;
function saveSharedToken(t){try{localStorage.setItem('trend.otok',t)}catch(e){}}
var cat='all',q='',cart={},dMode='pct',dVal=0,lastOrder=null,cust=null,pts=0,usePts=false;
var HANGER='<svg viewBox="0 0 64 64" width="22" height="22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg>';
function items(){return Store.items()}
var catList=[];function loadCats(){T.rpc('boutique_categories_list',{}).then(function(cs){catList=(cs||[]).map(function(c){return c.name});chips()},function(){})}
function cats(){var a=catList.slice();items().forEach(function(i){if(i.cat&&a.indexOf(i.cat)<0)a.push(i.cat)});return a}
function cnt(){var n=0;for(var k in cart)n+=cart[k].qty;return n}
function totals(){var s=0,ld=0;for(var k in cart){var l=cart[k],g=l.price*l.qty;s+=g;ld+=Math.max(0,Math.min(l.disc||0,g))}var base=s-ld;var d=dMode==='pct'?Math.round(base*Math.min(dVal,100)/100):Math.round(dVal);d=Math.max(0,Math.min(d,base));var pt=(usePts&&cust)?Math.max(0,Math.min(Math.floor(pts),base-d)):0;return {s:s,ld:ld,d:d,pt:pt,t:base-d-pt}}
function brand(){var s=Store.settings();$('shopName').textContent=s.name||'الكاشير';document.title=(s.name?s.name+' · ':'')+'الكاشير';
 $('mk').innerHTML=s.logo?'<img src="'+s.logo+'" alt="">':(s.name?esc(s.name.charAt(0)):HANGER)}
function chips(){var cs=cats();if(cat!=='all'&&cs.indexOf(cat)<0)cat='all';$('chips').innerHTML=cs.length?['all'].concat(cs).map(function(c){return '<button class="chip'+(cat===c?' on':'')+'" data-c="'+esc(c)+'">'+(c==='all'?'الكل':esc(c))+'</button>'}).join(''):''}
function thumb(it){return it.img?'<img src="'+it.img+'" alt="'+esc(it.name)+'">':'<span class="nph">'+esc(it.name.charAt(0))+'</span>'}
function qtyOf(id){var n=0;for(var k in cart)if(cart[k].id===id)n+=cart[k].qty;return n}
function grid(){var all=items();
 if(!all.length){$('grid').innerHTML='<div class="gwel"><div class="welcome"><div class="wi"><svg viewBox="0 0 64 64"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg></div><h3>الكاشير جاهز ليك</h3><p>ضيف أول صنف بصورته وسعره، وبعدها تبدأ تبيع على طول. كل الأصناف بتظهر هنا وعلى موبايل المالك.</p><button class="btn pri big" id="firstItem">ضيف أول صنف</button></div></div>';return}
 var a=all.filter(function(p){return (cat==='all'||p.cat===cat)&&(!q||p.name.indexOf(q)>-1||(p.barcode&&p.barcode===q))});
 $('grid').innerHTML=a.map(function(p){var n=qtyOf(p.id);return '<button class="prod'+(n?' in':'')+'" data-p="'+esc(p.id)+'"><div class="art">'+thumb(p)+'<span class="tg">'+esc(p.cat)+'</span><span class="qn">'+n+'</span></div><div class="b"><div class="n">'+esc(p.name)+'</div><div class="m"><span class="p">'+fmt(p.price)+' <small>ج.م</small></span><span class="add">+</span></div>'+((p.sizes||[]).length?'<div class="sz">'+esc(p.sizes.join(' · '))+'</div>':'')+'</div></button>'}).join('')||'<div class="empty gempty">مفيش أصناف بالاسم ده</div>'}
function cartHtml(){var t=totals(),keys=Object.keys(cart),n=cnt();
 return '<div class="hd"><div><b>الفاتورة الحالية</b><br><span>'+n+' قطعة</span></div><div class="hdact"><button class="lnk" data-holds="1">معلّقة</button>'+(n?'<button class="lnk" data-hold="1">تعليق</button>':'')+'</div><span>فاتورة #'+Store.nextNo()+'</span></div>'+
 '<div class="cu">'+(cust?'<div class="cuc"><span class="av">'+esc((cust.name||'؟').charAt(0))+'</span><div><b>'+esc(cust.name)+'</b><small dir="ltr">'+esc(cust.phone)+'</small></div><button data-cx title="شيل العميل">✕</button></div>':'<button class="cua" id="cuBtn">+ ربط عميل بالفاتورة</button>')+'</div>'+
 ((cust&&pts>0)?'<div class="disc"><span>النقاط</span><button class="dc'+(usePts?' on':'')+'" data-pts="1">استخدام '+fmt(Math.min(pts,totals().s))+' نقطة</button><span>متاح '+fmt(pts)+'</span></div>':'')+'<div class="lines" id="lines">'+(keys.length?keys.map(function(k){var l=cart[k];return '<div class="ln"><div class="thumb">'+(l.img?'<img src="'+l.img+'" alt="">':'')+'</div><div class="i"><b>'+esc(l.name)+'</b><span>'+fmt(l.price)+' ج.م'+(l.size?' · مقاس '+esc(l.size):'')+'</span><button class="ldb" data-ld="'+esc(k)+'">'+(l.disc?'خصم '+fmt(l.disc)+' ج.م':'خصم على الصنف')+'</button></div><div class="qty"><button data-m="'+esc(k)+'">−</button><b>'+l.qty+'</b><button data-a="'+esc(k)+'">+</button></div><div class="s">'+fmt(l.price*l.qty-(l.disc||0))+'</div></div>'}).join(''):'<div class="empty">اضغط على أي صنف عشان يتضاف للفاتورة</div>')+'</div>'+
 '<div class="disc"><span>خصم</span>'+[0,5,10,15].map(function(v){return '<button class="dc'+(dMode==='pct'&&dVal===v?' on':'')+'" data-dp="'+v+'">'+(v?v+'٪':'بدون')+'</button>'}).join('')+'<input id="dAmt" type="number" min="0" inputmode="numeric" placeholder="مبلغ" value="'+(dMode==='amt'&&dVal?dVal:'')+'"><span>ج.م</span></div>'+
 '<div class="tot"><div class="r"><span>المجموع</span><span>'+fmt(t.s)+' ج.م</span></div>'+(t.ld?'<div class="r"><span>خصم أصناف</span><span>− '+fmt(t.ld)+' ج.م</span></div>':'')+'<div class="r"><span>الخصم</span><span>'+(t.d?'− '+fmt(t.d)+' ج.م':'—')+'</span></div>'+(t.pt?'<div class="r"><span>خصم نقاط</span><span>\u2212 '+fmt(t.pt)+' ج.م</span></div>':'')+'<div class="g"><span>الإجمالي</span><b>'+fmt(t.t)+' <small>ج.م</small></b></div></div>'+
 '<div class="pay"><button data-pay="cash"'+(n?'':' disabled')+'>نقدي</button><button data-pay="vodafone"'+(n?'':' disabled')+'>فودافون كاش</button><button data-pay="visa"'+(n?'':' disabled')+'>فيزا</button></div>'+(n?'<button class="clr" id="clr">مسح الفاتورة</button>':'')}
function render(){grid();var keep=document.activeElement&&document.activeElement.id==='dAmt';var ls=$('lines')?$('lines').scrollTop:0;$('cartbox').innerHTML=cartHtml();if($('lines'))$('lines').scrollTop=ls;if(keep){var e=$('dAmt');e.focus();var v=e.value;e.value='';e.value=v}}
function variantsOf(id){return Store.variants().filter(function(v){return v.item_id===id})}
function inCart(vid){var n=0;for(var k in cart)if(cart[k].variant_id===vid)n+=cart[k].qty;return n}
function addItem(it,v){var k=it.id+'|'+(v?v.id:'');if(!cart[k])cart[k]={id:it.id,name:it.name,price:(v&&Number(v.price)>0)?Number(v.price):it.price,size:v?v.size:'',color:(v&&v.color)||'',variant_id:v?v.id:null,img:it.img||'',qty:0};
 var cap=v?(v.stock||0):999;if(cart[k].qty>=cap){T.toast('المخزون خلص من '+esc(it.name)+(v&&v.size?' مقاس '+esc(v.size):''));return}
 cart[k].qty++;render()}
function pick(id){var it=items().filter(function(x){return x.id===id})[0];if(!it)return;
 var vs=variantsOf(id);
 if(!vs.length){addItem(it,null);return}
 var m=T.modal('<h2>اختار المقاس</h2><p class="sub">'+esc(it.name)+' · '+fmt(it.price)+' ج.م</p><div class="szs">'+
  vs.map(function(v){var left=(v.stock||0)-inCart(v.id);return '<button data-v="'+esc(v.id)+'"'+(left<=0?' disabled':'')+'>'+esc(v.size||'مقاس واحد')+(v.color?' · '+esc(v.color):'')+' <em style="font-style:normal;opacity:.55">'+left+'</em></button>'}).join('')+
  '</div><button class="lnk" id="szx">إلغاء</button>','narrow');
 m.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){var v=vs.filter(function(x){return x.id===b.dataset.v})[0];m.close();if(v)addItem(it,v)}});
 m.querySelector('#szx').onclick=m.close}
function lineDiscSheet(k){var l=cart[k];if(!l)return;var cap=l.price*l.qty;
 var m=T.modal('<h2>خصم على الصنف</h2><p class="sub">'+esc(l.name)+(l.size?' · مقاس '+esc(l.size):'')+' · '+fmt(cap)+' ج.م</p>'+
  '<div class="disc"><span>خصم</span>'+[0,10,20].map(function(v){return '<button class="dc" data-pc="'+v+'">'+(v?v+'٪':'بدون')+'</button>'}).join('')+'<input id="ldAmt" type="number" min="0" inputmode="numeric" placeholder="مبلغ" value="'+(l.disc||'')+'"><span>ج.م</span></div>'+
  '<button class="btn pri block" id="ldOk">تم</button>','narrow');
 var inp=m.querySelector('#ldAmt');
 m.querySelectorAll('[data-pc]').forEach(function(b){b.onclick=function(){var v=+b.dataset.pc;if(v)cart[k].disc=Math.round(cap*v/100);else delete cart[k].disc;m.close();render()}});
 m.querySelector('#ldOk').onclick=function(){var v=Math.max(0,Math.min(cap,Math.round(Number(inp.value)||0)));if(v)cart[k].disc=v;else delete cart[k].disc;m.close();render()}}
function step(k,d){if(!cart[k])return;cart[k].qty+=d;if(cart[k].qty<=0)delete cart[k];render()}
function lock(){var s=Store.shift(),has=items().length>0;$('lockbox').classList.toggle('on',!s&&has);$('shState').textContent=s?'مفتوحة':'مقفولة';var st=Store.stats();$('shN').textContent=st.orders;$('shC').textContent=fmt(st.cash);$('shV').textContent=fmt(st.vodafone);$('shZ').textContent=fmt(st.visa);$('shBtn').style.display=s?'':'none'}
function taxOf(s,total){var r=Number(s.tax_rate)||0;return r>0?Math.round(total-total/(1+r/100)):0}
function shopMeta(s){var l=[];if(s.addr)l.push(esc(s.addr));if(s.phone)l.push('<span dir="ltr">'+esc(s.phone)+'</span>');if(s.tax_no)l.push('الرقم الضريبي: <span dir="ltr">'+esc(s.tax_no)+'</span>');return l.join(' · ')}
function setPaper(){var p=String((Store.settings()||{}).paper||'80').toLowerCase();
 var sz=p==='58'?'58mm':(p==='a4'||p==='a4mm'?'A4':'80mm');
 var el=document.getElementById('pstyle');if(!el){el=document.createElement('style');el.id='pstyle';document.head.appendChild(el)}
 el.textContent='@media print{@page{size:'+sz+' auto;margin:'+(sz==='A4'?'8mm':'0')+'}'+(sz==='A4'?' .rsheet{width:186mm!important}':(p==='58'?' .rsheet{width:58mm!important;max-width:58mm!important}.rc{padding:3mm 3mm!important}.rl{font-size:9pt!important}.rlg{width:16mm!important;height:16mm!important}h2{font-size:14pt!important}.rt{font-size:13pt!important}':'') )+'}';
 document.body.className=document.body.className.replace(/\bpaper-\S+/g,'').trim()+' paper-'+p}

function cancelSheet(o){if(!o||!o.id)return;
 var rs=['العميل رجع','غلط في الفاتورة','تغيير مقاس','فاتورة مكررة'];
 var m=T.modal('<h2>إلغاء الفاتورة #'+esc(String(o.order_no||''))+'</h2><p class="sub">'+fmt(o.total)+' ج.م · الفاتورة تفضل في السجل وتتحسب مرتجع، ومفيش حاجة بتتمسح.</p>'+
  '<div class="chips" id="crz">'+rs.map(function(r,i){return '<button class="chip'+(i===0?' on':'')+'" data-r="'+esc(r)+'">'+esc(r)+'</button>'}).join('')+'</div>'+
  '<label>سبب تاني (اختياري)<input id="crfree" placeholder="اكتب السبب"></label><div class="err" id="crerr"></div>'+
  '<div class="btns"><button class="btn sec" id="crx">رجوع</button><button class="btn pri" id="crok">تأكيد الإلغاء</button></div>','narrow');
 var reason=rs[0];
 m.querySelector('#crz').onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;
  [].slice.call(this.querySelectorAll('.chip')).forEach(function(x){x.classList.toggle('on',x===b)});reason=b.dataset.r};
 m.querySelector('#crx').onclick=m.close;
 m.querySelector('#crok').onclick=function(){var btn=this;var free=m.querySelector('#crfree').value.trim();var r=free||reason;
  btn.disabled=true;
  Store.cancelOrder(o.id,r).then(function(){m.close();o.status='cancelled';o.cancel_reason=r;
   if(lastOrder&&lastOrder.id===o.id)$('rcbody').innerHTML=receipt(o);
   T.toast('اتلغت · مسجلة في السجل');render()},function(){btn.disabled=false;m.querySelector('#crerr').textContent='مش عارف ألغي دلوقتي، جرّب تاني'})}}

function payRows(o){var p=(o&&o.payment)||'cash',m=T.paySplit(o),out='';
 if(p==='split'){out+='<div class="rw" style="margin-top:6px"><span class="a">الدفع</span><span class="lead"></span><span class="z">مختلط</span></div>';
  ['cash','vodafone','visa'].forEach(function(k){if(m[k]>0)out+='<div class="rw"><span class="a">'+T.pname(k)+'</span><span class="lead"></span><span class="z">'+fmt(m[k])+'</span></div>'})}
 else{out+='<div class="rw" style="margin-top:6px"><span class="a">الدفع</span><span class="lead"></span><span class="z">'+T.pname(p)+'</span></div>'}
 if(p==='cash'&&o.cash_amount!=null&&Number(o.change_amount)>0){
  out+='<div class="rw"><span class="a">المدفوع</span><span class="lead"></span><span class="z">'+fmt(o.cash_amount)+'</span></div>'+
       '<div class="rw"><span class="a">الباقي للعميل</span><span class="lead"></span><span class="z">'+fmt(o.change_amount)+'</span></div>'}
 return out}
function receipt(o){var s=Store.settings();return '<div class="rl"><div class="rlg">'+(s.logo?'<img src="'+s.logo+'" alt="">':(s.name?esc(s.name.charAt(0)):HANGER)).replace(/stroke="#fff"/,'stroke="#fff"')+'</div></div>'+(s.name?'<h2>'+esc(s.name)+'</h2>':'')+(shopMeta(s)?'<div class="sub">'+shopMeta(s)+'</div>':'')+'<div class="sub">فاتورة #'+o.order_no+' · '+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+'</div>'+T.c39(o.order_no)+'<div class="rule"></div>'+o.lines.map(function(l){return '<div class="rw"><span class="a">'+esc(l.name)+(l.size?'<span class="sz2">('+esc(l.size)+')</span>':'')+' × '+l.qty+'</span><span class="lead"></span><span class="z">'+fmt(l.price*l.qty-(l.disc||0))+'</span></div>'+(l.disc?'<div class="rw"><span class="a" style="opacity:.65">خصم على الصنف</span><span class="lead"></span><span class="z">− '+fmt(l.disc)+'</span></div>':'')}).join('')+'<div class="rule d"></div><div class="rw"><span class="a">المجموع</span><span class="lead"></span><span class="z">'+fmt(o.subtotal)+'</span></div>'+(function(){var ls=0;(o.lines||[]).forEach(function(l){ls+=l.disc||0});var d=(o.discount||0)-ls;return d>0?'<div class="rw"><span class="a">خصم الفاتورة</span><span class="lead"></span><span class="z">− '+fmt(d)+'</span></div>':''})()+'<div class="rule"></div>'+(o.customer_name?'<div class="rw"><span class="a">العميل</span><span class="lead"></span><span class="z">'+esc(o.customer_name)+'</span></div>':'')+(o.points_used?'<div class="rw"><span class="a">نقاط مستخدمة</span><span class="lead"></span><span class="z">- '+o.points_used+'</span></div>':'')+(o.points_earned?'<div class="rw"><span class="a">نقاط مكتسبة</span><span class="lead"></span><span class="z">+ '+o.points_earned+'</span></div>':'')+'<div class="rt"><span>الإجمالي</span><span>'+fmt(o.total)+' ج.م</span></div>'+(taxOf(s,o.total)?'<div class="rw"><span class="a">منها ضريبة القيمة المضافة '+Number(s.tax_rate)+'٪</span><span class="lead"></span><span class="z">'+fmt(taxOf(s,o.total))+'</span></div>':'')+payRows(o)+
(o.cashier?'<div class="rw"><span class="a">الكاشير</span><span class="lead"></span><span class="z">'+esc(o.cashier)+'</span></div>':'')+''+(s.footer?'<div class="ty">'+esc(s.footer)+'</div>':'')+'<div class="ty">شكرًا لزيارتكم</div>'+(o.status==='cancelled'?'<div class="ty" style="color:#b3261e;font-weight:700">فاتورة ملغية'+(o.cancel_reason?' · '+esc(o.cancel_reason):'')+'</div>':'<div class="ok">تم تسجيل الفاتورة</div>')+'<div class="btns">'+(o.status==='cancelled'||!Store.perms().cancel?'':'<button class="lnk" id="rcancel">إلغاء الفاتورة</button>')+'<button class="btn sec" id="rnew">فاتورة جديدة</button><button class="btn pri" id="rprint">طباعة الفاتورة</button></div>'}
function holdSheet(){if(!cnt()){T.toast('مفيش حاجة في الفاتورة');return}
 var h={id:T.uid(),lines:Object.keys(cart).map(function(k){return cart[k]}),total:totals().t,note:'',at:new Date().toISOString()};
 Store.holdSave(h).then(function(){cart={};dMode='pct';dVal=0;render();T.toast('اتعلقت · ترجعها من «معلّقة»')},function(){T.toast('محتاج اتصال عشان تعلّق الفاتورة')})}

function holdsSheet(){Store.holds().then(function(list){
 list=list||[];
 if(!list.length){T.toast('مفيش فواتير معلّقة');return}
 var m=T.modal('<h2>فواتير معلّقة</h2><p class="sub">اختار فاتورة ترجعها للكاشير.</p>'+
  list.map(function(h){return '<div class="hrow"><div><b>'+fmt(h.total)+' ج.م</b><br><span class="sub">'+T.hm(h.created_at||h.at||'')+' · '+((h.lines||[]).length)+' سطر</span></div><button class="btn sm" data-r="'+esc(h.id)+'">استرجاع</button><button class="lnk" data-x="'+esc(h.id)+'">حذف</button></div>'}).join('')+
  '<button class="lnk" id="hx">إغلاق</button>','narrow');
 m.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){var h=list.filter(function(x){return x.id===b.dataset.r})[0];if(!h)return;
  cart={};(h.lines||[]).forEach(function(l){cart[l.id+'|'+(l.variant_id||'')]=l});
  Store.holdDelete(h.id).catch(function(){});m.close();render();T.toast('رجعت للكاشير')}});
 m.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){Store.holdDelete(b.dataset.x).then(function(){m.close();holdsSheet()},function(){T.toast('مش عارف أحذفها')})}});
 m.querySelector('#hx').onclick=m.close},function(){T.toast('محتاج اتصال')})}

function checkout(py,amt){if(!cnt()||!Store.shift())return;var t=totals();amt=amt||{};
 var lines=Object.keys(cart).map(function(k){return cart[k]});
 var opts={discount:t.d,payment:py,customer:cust,
   cash_amount:amt.cash==null?null:amt.cash,visa_amount:amt.visa==null?null:amt.visa,change_amount:amt.change==null?null:amt.change,
   points_used:(usePts?t.pt:0),points_earned:cust?Math.floor(t.t/100):0};
 Store.reserveNo().then(function(no){
  var o=Store.placeOrder(lines,opts,no);
  lastOrder=o;cust=null;pts=0;usePts=false;cart={};dMode='pct';dVal=0;render();lock();
  $('rcbody').innerHTML=receipt(o);$('mRc').classList.add('on')})}

function paySheet(kind){if(!cnt()||!Store.shift())return;var t=totals(),s=Store.settings(),credit=!!s.allow_credit,paid=kind==='cash'?t.t:(kind==='split'?0:t.t);
 var m=T.modal('<h2>الدفع</h2><p class="sub">الإجمالي <b style="font-size:19px;color:var(--ink)">'+fmt(t.t)+'</b> ج.م</p>'+
  '<div class="chips" id="ptabs">'+[['cash','نقدي'],['visa','فيزا'],['vodafone','فودافون كاش'],['split','مختلط']].map(function(a){return '<button class="chip'+(a[0]===kind?' on':'')+'" data-k="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</div>'+
  '<div id="pbody"></div>','narrow');
 var body=m.querySelector('#pbody');
 m.querySelector('#ptabs').onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;
  [].slice.call(this.querySelectorAll('.chip')).forEach(function(x){x.classList.toggle('on',x===b)});kind=b.dataset.k;draw()};
 function draw(){
  if(kind==='cash'){
   body.innerHTML='<label>المدفوع<input id="pCash" type="number" inputmode="numeric" min="0" value="'+t.t+'"></label><div class="rw"><span>الباقي للعميل</span><b id="pCh">0</b></div><div class="err" id="pErr"></div><button class="btn pri block" id="pOk">تم البيع</button>';
   var inp=body.querySelector('#pCash');
   function upd(){var v=Math.max(0,Number(inp.value)||0);body.querySelector('#pCh').textContent=fmt(Math.max(0,v-t.t));body.querySelector('#pErr').textContent=(v<t.t&&!credit)?'المدفوع أقل من الإجمالي':'';
    body.querySelector('#pOk').disabled=(v<t.t&&!credit)}
   inp.oninput=upd;upd();
   body.querySelector('#pOk').onclick=function(){var v=Math.max(0,Number(inp.value)||0);m.close();checkout('cash',{cash:v,visa:null,change:Math.max(0,v-t.t)})};
  } else if(kind==='split'){
   body.innerHTML='<label>نقدي<input id="pCash" type="number" inputmode="numeric" min="0" value="0"></label><label>فيزا<input id="pVisa" type="number" inputmode="numeric" min="0" value="0"></label><div class="rw"><span>المتبقي</span><b id="pRem">'+fmt(t.t)+'</b></div><div class="err" id="pErr"></div><button class="btn pri block" id="pOk">تم البيع</button>';
   var c=body.querySelector('#pCash'),v2=body.querySelector('#pVisa');
   function upd2(){var a=Math.max(0,Number(c.value)||0),b2=Math.max(0,Number(v2.value)||0),rem=t.t-a-b2;
    body.querySelector('#pRem').textContent=fmt(Math.max(0,rem));
    body.querySelector('#pErr').textContent=(rem>0&&!credit)?'المبلغ أقل من الإجمالي':'';
    body.querySelector('#pOk').disabled=(rem>0&&!credit)}
   c.oninput=upd2;v2.oninput=upd2;upd2();
   body.querySelector('#pOk').onclick=function(){var a=Math.max(0,Number(c.value)||0),b2=Math.max(0,Number(v2.value)||0);m.close();checkout('split',{cash:a,visa:b2,change:0})};
  } else {
   body.innerHTML='<p class="sub">هيتحسب '+fmt(t.t)+' ج.م على '+(kind==='visa'?'الفيزا':'فودافون كاش')+'.</p><button class="btn pri block" id="pOk">تم البيع</button>';
   body.querySelector('#pOk').onclick=function(){m.close();checkout(kind,kind==='visa'?{cash:null,visa:t.t,change:null}:{cash:null,visa:null,change:null})};
  }
 }
 draw();}
function shiftSummary(){var s=Store.shift(),st=Store.stats();function rw(a,z,c){return '<div class="rw'+(c?' '+c:'')+'"><span class="a">'+a+'</span><span class="lead"></span><span class="z">'+z+'</span></div>'}
 $('shbody').innerHTML='<h2>قفل الوردية</h2><p class="sub">فتحت '+T.hm(s.opened_at)+' · '+T.dmy(s.opened_at)+' · '+st.orders+' فاتورة</p><div class="shgrp">'+rw('نقدي',fmt(st.cash))+rw('فودافون كاش',fmt(st.vodafone))+rw('فيزا',fmt(st.visa))+(st.refunds?rw('مرتجعات (متخصومة من الأرقام فوق)',fmt(st.refunds)):'')+'</div><div class="shgrp"><h4>درج النقدي</h4>'+rw('عهدة أول الوردية',fmt(st.opening))+rw('نقدي مبيعات',fmt(st.cash))+rw('مصروفات',fmt(st.expenses))+rw('المفروض يكون في الدرج',fmt(st.expected),'tot')+'<label class="ocl">العد الفعلي للدرج (ج.م)<input id="cnt" type="number" min="0" inputmode="decimal" placeholder="اكتب اللي عديته"></label><div class="diff" id="diff">الفرق في النقدي: —</div></div>'+rw('الأكثر مبيعًا',st.best?esc(st.best):'—','best')+'<div class="row2"><button class="btn sec" id="shno">رجوع</button><button class="btn pri" id="shyes">قفل الوردية</button></div>';
 $('cnt').oninput=function(){this.classList.remove('bad');var v=parseFloat(this.value),d=$('diff');if(isNaN(v)){d.textContent='الفرق في النقدي: —';d.className='diff';return}var x=v-st.expected;d.textContent='الفرق في النقدي: '+(x>0?'+':'')+fmt(x)+' ج.م';d.className='diff '+(x===0?'ok':x>0?'up':'dn')};
 $('mSh').classList.add('on')}
function pickCust(){
 var m=T.modal('<h2>عميل الفاتورة</h2><p class="sub">دوّر بالاسم أو رقم الموبايل، أو سجّل عميل جديد.</p><input id="cs" placeholder="اسم أو رقم موبايل" autocomplete="off"><div class="clist" id="cr"></div><div class="cnew"><b>عميل جديد</b><div class="two"><label>الاسم<input id="cn"></label><label>رقم الموبايل<input id="cph" type="tel" dir="ltr" inputmode="tel"></label></div><div class="err" id="cerr"></div><button class="btn pri block" id="csave">حفظ وربط بالفاتورة</button></div><button class="lnk" id="cx2">إلغاء</button>');
 var tmr=null;
 function rows(list,extra){$('cr').innerHTML=(list.concat(extra||[])).map(function(c,i){return '<button class="crow" data-i="'+i+'"><span class="av">'+esc((c.name||'؟').charAt(0))+'</span><div><b>'+esc(c.name||'بدون اسم')+'</b><small dir="ltr">'+esc(c.phone)+'</small>'+(Number(c.points)>0?'<small>'+c.points+' نقطة</small>':'')+'</div></button>'}).join('')||'<div class="empty-note">'+(Store.customers().length?'مفيش عميل بالاسم ده':'لسه مفيش عملاء متسجلين على الجهاز ده')+'</div>';
  var all=list.concat(extra||[]);m.querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){cust=all[+b.dataset.i];pts=Number(cust.points)||0;usePts=false;m.close();render();var ph=cust&&cust.phone;
   if(ph)T.rpc('boutique_customers_list',{}).then(function(l){var x=(l||[]).filter(function(z){return z.phone===ph})[0];if(x&&cust&&cust.phone===ph){pts=Number(x.points)||0;render()}},function(){})}})}
 function search(){var v=$('cs').value,l=Store.findLocal(v),n=T.normPhone(v);rows(l);
  if(n.length>=10&&!l.some(function(c){return c.phone===n})){clearTimeout(tmr);tmr=setTimeout(function(){Store.lookupRemote(n).then(function(r){if(r&&$('cs')&&T.normPhone($('cs').value)===n)rows(Store.findLocal(v))},function(){})},300)}}
 $('cs').oninput=search;search();
 $('csave').onclick=function(){var n=$('cn').value.trim(),p=T.normPhone($('cph').value);if(!n){$('cerr').textContent='اكتب اسم العميل';return}if(p.length<7||p.length>15){$('cerr').textContent='رقم الموبايل مش مظبوط';return}
  cust=Store.addCustomer(n,p);pts=0;usePts=false;m.close();render()};
 $('cx2').onclick=m.close}
function expense(){if(!Store.shift()){T.toast('افتح وردية الأول');return}
 var m=T.modal('<h2>تسجيل مصروف</h2><p class="sub">بيتخصم من النقدي اللي في الدرج.</p><label>المبلغ (ج.م)<input id="xa" type="number" min="1" inputmode="decimal"></label><label>البيان<input id="xn" maxlength="120" placeholder="مثلًا: شنط تغليف"></label><div class="err" id="xe"></div><div class="row2"><button class="btn sec" id="xc">إلغاء</button><button class="btn pri" id="xs">حفظ المصروف</button></div>');
 m.querySelector('#xc').onclick=m.close;m.querySelector('#xs').onclick=function(){var a=parseFloat(m.querySelector('#xa').value);if(!(a>0)){m.querySelector('#xe').textContent='اكتب المبلغ';return}Store.addExpense(a,m.querySelector('#xn').value.trim());m.close();lock();T.toast('اتسجل المصروف')}}
function records(){signIn(function(){
 var m=document.createElement('div');m.className='recov';m.innerHTML='<div class="rbar"><b>السجلات</b><span>العملاء · الفواتير · التقارير</span><button id="rclose">رجوع للكاشير</button></div><iframe id="rfr" title="السجلات" src="owner/?embed=1"></iframe>';document.body.appendChild(m);
 m.querySelector('#rclose').onclick=function(){m.remove();Store.refreshCatalog().then(function(){onCat()})}})}
function manage(addNow){signIn(function(){
 var m=T.modal('<h2>إدارة الأصناف</h2><p class="sub">اللي بتضيفه أو بتعدله هنا بيظهر في الكاشير وعلى موبايل المالك.</p><div id="mbox"></div><button class="btn sec block" id="mclose" style="margin-top:14px">تمام</button>');
 $('mclose').onclick=function(){m.close();Store.refreshCatalog().then(function(){onCat()})};
 var h=T.ItemsUI.mount(m.querySelector('#mbox'),{onChange:function(){Store.refreshCatalog().then(function(){onCat()})},onAuthLost:function(){m.close();manage(false)}});
 if(addNow)h.add()})}
function onCat(){brand();chips();render();lock();loadCats()}
document.addEventListener('click',function(e){var t;
 if(t=e.target.closest('[data-c]')){cat=t.dataset.c;chips();grid();return}
 if(t=e.target.closest('[data-p]')){pick(t.dataset.p);return}
 if(t=e.target.closest('[data-ld]')){lineDiscSheet(t.dataset.ld);return}
 if(t=e.target.closest('[data-a]')){step(t.dataset.a,1);return}
 if(t=e.target.closest('[data-m]')){step(t.dataset.m,-1);return}
 if(t=e.target.closest('[data-dp]')){dMode='pct';dVal=+t.dataset.dp;render();return}
 if(t=e.target.closest('[data-hold]')){holdSheet();return}
 if(t=e.target.closest('[data-holds]')){holdsSheet();return}
 if(t=e.target.closest('[data-pay]')){paySheet(t.dataset.pay);return}
 if(e.target.closest('#clr')){cust=null;pts=0;usePts=false;cart={};dMode='pct';dVal=0;render();return}
 if(e.target.closest('#rnew')){$('mRc').classList.remove('on');return}
 if(e.target.closest('#rprint')){setPaper();
  if(window.btPrint){window.btPrint({paper:String((Store.settings()||{}).paper||'80')}).then(function(r){if(r&&r.ok===false)T.toast('الطابعة مش جاهزة')}).catch(function(){T.toast('الطابعة مش جاهزة')})}
  else window.print();return}
 if(e.target.closest('#rcancel')){cancelSheet(lastOrder);return}
 if(e.target.closest('#shBtn')){shiftSummary();return}
 if(e.target.closest('#shno')){$('mSh').classList.remove('on');return}
 if(e.target.closest('#shyes')){var cv=parseFloat($('cnt').value);if(isNaN(cv)){$('cnt').focus();$('cnt').classList.add('bad');return}Store.closeShift(cv);cart={};render();$('mSh').classList.remove('on');lock();return}
 if(e.target.closest('#openSh')){Store.openShift(parseFloat(($('openCash')||{}).value)||0);lock();render();return}
 if(e.target.closest('#cuBtn')){pickCust();return}
 if(e.target.closest('[data-cx]')){cust=null;pts=0;usePts=false;render();return}
 if(e.target.closest('[data-pts]')){usePts=!usePts;render();return}
 if(e.target.closest('#firstItem')){manage(true);return}
 if(e.target.closest('#thmBtn')){TC.toggleTheme();return}if(e.target.closest('#cusBtn')){custPanel();return}if(e.target.closest('#expBtn')){expense();return}if(e.target.closest('#recBtn')){records();return}if(e.target.closest('#mgBtn')){manage(false);return}if(e.target.closest('#setBtn')){TC.Settings.open();return}});
document.addEventListener('input',function(e){if(e.target.id==='dAmt'){dMode='amt';dVal=Math.max(0,+e.target.value||0);render()}});
$('q').oninput=function(){q=this.value.trim();grid()};
var sbuf='',stmr=null;
document.addEventListener('keydown',function(e){
 if(document.querySelector('.mask.on')||/^(input|select|textarea)$/i.test((e.target&&e.target.tagName)||''))return;
 if(e.key==='Enter'){var v=sbuf;sbuf='';if(v.length>=4){var p=items().filter(function(x){return x.barcode&&String(x.barcode)===v})[0];if(p){e.preventDefault();pick(p.id)}}return}
 if(/^[0-9]$/.test(e.key)){sbuf+=e.key;clearTimeout(stmr);stmr=setTimeout(function(){sbuf=''},900)}
});
$('q').onkeydown=function(e){if(e.key!=='Enter')return;e.preventDefault();var v=this.value.trim();if(!v)return;var m=items().filter(function(p){return p.barcode&&p.barcode===v});if(!m.length){var f=items().filter(function(p){return p.name.indexOf(v)>-1});if(f.length===1)m=f}if(m.length){this.value='';q='';pick(m[0].id);grid();return}T.toast('مفيش صنف بالباركود ده')};
var lk=document.createElement('div');lk.id='lockbox';lk.className='lock';lk.innerHTML='<div><h3>الوردية مقفولة</h3><p>افتح وردية جديدة عشان تبدأ تسجّل الفواتير</p><label class="ocl">النقدي اللي في الدرج دلوقتي (ج.م)<input id="openCash" type="number" min="0" inputmode="decimal" placeholder="0"></label><button class="btn pri big" id="openSh">فتح الوردية</button></div>';document.body.appendChild(lk);
function signIn(done){if(T.Auth.get()){done&&done();return}
 var g=document.createElement('div');g.id='userbox';g.className='lock on';g.innerHTML='<div><h3>تسجيل الدخول</h3><p>سجّل دخولك عشان تبدأ الشغل.</p><label class="ocl">اسم المستخدم<input id="uu" autocapitalize="off" autocomplete="username"></label><label class="ocl">كلمة السر<input id="up" type="password" autocomplete="current-password"></label><div class="err" id="ue"></div><button class="btn pri big" id="ulogin">دخول</button></div>';document.body.appendChild(g);
 function go(){var u=g.querySelector('#uu').value.trim(),p=g.querySelector('#up').value,er=g.querySelector('#ue');if(!u||!p){er.textContent='اكتب الاسم وكلمة السر';return}
  er.textContent='';var b=g.querySelector('#ulogin');b.disabled=true;b.textContent='ثانية واحدة…';
  T.rpc('boutique_login',{u:u,p:p}).then(function(tok){try{localStorage.setItem('trend.uname.v1',u)}catch(e){}try{Store.setUser({username:u})}catch(e){}T.Auth.afterLogin(tok,function(){saveSharedToken(tok);g.remove();lock();render();done&&done()})},function(e){b.disabled=false;b.textContent='دخول';er.textContent=(e&&e.code==='bad_login')?'الاسم أو كلمة السر غلط':(navigator.onLine?'مش عارف أسجل الدخول دلوقتي':'الدخول محتاج نت أول مرة')})}
 g.querySelector('#ulogin').onclick=go;g.querySelector('#up').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go()}}}

function tick(){$('clk').textContent=T.hm(new Date().toISOString())}setInterval(tick,15000);tick();
Store.onStatus(function(s){var p=$('net'),sp=p.querySelector('span');p.className='pill';
 if(s.net==='down'){p.classList.add('off');sp.textContent='بدون إنترنت'+(s.pending?' · '+s.pending+' فاتورة مستنية الرفع':'')}
 else if(s.syncing){p.classList.add('sync');sp.textContent='بيتم رفع '+s.pending+' فاتورة…'}
 else{sp.textContent=s.pending?'متصل · '+s.pending+' فاتورة مستنية الرفع':'متصل'}});
Store.onCatalog(onCat);
var dip=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dip=e;$('instBtn').hidden=false});
$('instBtn').onclick=function(){if(!dip)return;dip.prompt();dip.userChoice.finally(function(){dip=null;$('instBtn').hidden=true})};
window.addEventListener('appinstalled',function(){$('instBtn').hidden=true});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});
var wb=document.createElement('button');wb.className='mg';wb.id='whoBtn';wb.title='تسجيل خروج';wb.textContent='خروج';var tr=document.querySelector('.tr');if(tr)tr.insertBefore(wb,tr.firstChild);
wb.onclick=function(){if(!confirm('تسجيل خروج من الكاشير؟'))return;T.Auth.clear();try{Store.setUser(null);localStorage.removeItem('trend.uname.v1')}catch(e){};try{localStorage.removeItem('trend.otok')}catch(e){};location.reload()};
/* تسجيل الحضور من شاشة الكاشير */
function uname(){try{return localStorage.getItem('trend.uname.v1')||''}catch(e){return ''}}
function setUname(v){try{localStorage.setItem('trend.uname.v1',v)}catch(e){}}
var ckb=document.createElement('button');ckb.className='mg';ckb.id='clockBtn';ckb.textContent='تسجيل حضور';ckb.title='تسجيل الحضور والانصراف';
if(tr)tr.insertBefore(ckb,tr.firstChild);
var attOpen=null;
function paintClock(){if(attOpen){ckb.textContent='انصراف · '+T.hm(attOpen.clock_in);ckb.classList.add('on')}else{ckb.textContent='تسجيل حضور';ckb.classList.remove('on')}}
function attLoad(){var u=uname();if(!u||!T.Auth.get())return;var d=new Date(),from=new Date(d.getFullYear(),d.getMonth(),d.getDate()).toISOString();
 T.Auth.call('boutique_attendance_list',{p_from:from}).then(function(rows){attOpen=(rows||[]).filter(function(r){return r.username===u&&!r.clock_out})[0]||null;paintClock()},function(){})}
ckb.onclick=function(){
 var u=uname();
 if(!u){var n=window.prompt('اكتب اسمك عشان يتسجل في الحضور');if(!n||!n.trim())return;u=n.trim();setUname(u)}
 ckb.disabled=true;
 if(attOpen){T.Auth.call('boutique_attendance_close',{aid:attOpen.id}).then(function(){attOpen=null;ckb.disabled=false;paintClock();T.toast('اتسجل الانصراف')},function(e){ckb.disabled=false;T.toast(T.errMsg(e))})}
 else{T.Auth.call('boutique_attendance_clock',{kind:'in',uname:u}).then(function(){ckb.disabled=false;T.toast('اتسجل الحضور');attLoad()},function(e){ckb.disabled=false;T.toast(T.errMsg(e))})}
};
setTimeout(attLoad,1500);
function custPanel(){
 var m=document.createElement('div');m.className='recov';m.id='cpanel';
 m.innerHTML='<div class="rbar"><b>العملاء</b><span id="csum"></span><button id="cnew">عميل جديد</button><button id="cclose">رجوع للكاشير</button></div><div class="cwrap"><input id="cq" class="csearch" placeholder="ابحث بالاسم أو رقم الموبايل" autocomplete="off"><div id="clist" class="clist2"></div></div>';
 document.body.appendChild(m);
 var all=[],qq='';
 m.querySelector('#cclose').onclick=function(){m.remove();render()};
 m.querySelector('#cq').oninput=function(){qq=this.value.trim();draw()};
 m.querySelector('#cnew').onclick=function(){form(null)};
 m.querySelector('#clist').onclick=function(e){var b=e.target.closest('[data-ph]');if(b)detail(b.dataset.ph)};
 function load(){T.rpc('boutique_customers_list',{}).then(function(a){all=a||[];draw()},function(){m.querySelector('#clist').innerHTML='<div class="empty-note">مش قادر أجيب العملاء دلوقتي</div>'})}
 function draw(){var t=m.querySelector('#clist');
  m.querySelector('#csum').textContent=all.length?all.length+' عميل':'';
  if(!all.length){t.innerHTML='<div class="empty-note">لسه مفيش عملاء. اضغط «عميل جديد» وسجّل أول واحد.</div>';return}
  var list=all.filter(function(c){var s=(c.name||'')+' '+(c.phone||'');return !qq||s.indexOf(qq)>-1});
  if(!list.length){t.innerHTML='<div class="empty-note">مفيش عميل بالاسم ده</div>';return}
  t.innerHTML=list.map(function(c){return '<button class="crow2" data-ph="'+esc(c.phone)+'"><span class="av">'+esc((c.name||'؟').charAt(0))+'</span><div class="cinfo"><b>'+esc(c.name||'بدون اسم')+'</b><small dir="ltr">'+esc(c.phone)+'</small></div><div class="cstat"><b>'+fmt(c.spent)+' ج.م</b><small>'+(c.n||0)+' فاتورة</small></div></button>'}).join('')}
 function form(c){
  var f=T.modal('<h2>'+(c?'تعديل العميل':'عميل جديد')+'</h2><label>الاسم<input id="cn2" value="'+esc(c?(c.name||''):'')+'"></label><label>رقم الموبايل<input id="cp2" type="tel" dir="ltr" inputmode="tel" value="'+esc(c?c.phone:'')+'"></label><div class="err" id="ce2"></div><div class="row2"><button class="btn sec" id="cc2">إلغاء</button><button class="btn pri" id="cs2">حفظ</button></div>','narrow');
  f.querySelector('#cc2').onclick=f.close;
  f.querySelector('#cs2').onclick=function(){var nm=f.querySelector('#cn2').value.trim(),ph=T.normPhone(f.querySelector('#cp2').value),er=f.querySelector('#ce2');if(!nm){er.textContent='اكتب اسم العميل';return}if(ph.length<7||ph.length>15){er.textContent='رقم الموبايل مش مظبوط';return}
   T.rpc('boutique_customer_save',{p_old:c?c.phone:'',p_phone:ph,p_name:nm}).then(function(){f.close();T.toast('اتحفظ العميل');load()},function(e){er.textContent=T.errMsg(e)})}}
 function detail(ph){
  var c=all.filter(function(x){return x.phone===ph})[0]||{phone:ph,name:'',n:0,spent:0};
  var d=T.modal('<h2>'+esc(c.name||'بدون اسم')+'</h2><p class="sub" dir="ltr">'+esc(c.phone)+'</p><div class="cbox"><div><b>'+fmt(c.spent)+' ج.م</b><small>إجمالي المشتريات</small></div><div><b>'+(c.n||0)+'</b><small>عدد الفواتير</small></div></div><div id="corders" class="cord"><div class="empty-note">بيتحمّل…</div></div><div class="row2"><button class="btn sec" id="ced">تعديل البيانات</button><button class="btn pri" id="cback">تمام</button></div>','narrow');
  d.querySelector('#cback').onclick=d.close;
  d.querySelector('#ced').onclick=function(){d.close();form(c)};
  T.rpc('boutique_customer_orders',{p_phone:c.phone}).then(function(list){var box=d.querySelector('#corders');
   if(!list||!list.length){box.innerHTML='<div class="empty-note">لسه مفيش مشتريات للعميل ده</div>';return}
   box.innerHTML=list.map(function(o){return '<div class="orow"><div><b>فاتورة #'+o.order_no+'</b><small>'+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+' · '+T.pname(o.payment)+'</small></div><span>'+fmt(o.total)+' ج.م</span></div>'}).join('')},function(){d.querySelector('#corders').innerHTML='<div class="empty-note">مش قادر أجيب المشتريات</div>'})}
 load()}
Store.init();onCat();signIn();
})();

try{if('serviceWorker' in navigator)navigator.serviceWorker.register('owner/sw.js',{scope:'owner/'}).catch(function(){})}catch(e){}
