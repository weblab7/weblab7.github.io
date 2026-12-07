(function(){'use strict';
var T=TC,$=function(s){return document.getElementById(s)},esc=T.esc,fmt=T.fmt;
T.Auth.store=sessionStorage;
var cat='all',q='',cart={},dMode='pct',dVal=0,lastOrder=null,cust=null;
var HANGER='<svg viewBox="0 0 64 64" width="22" height="22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg>';
function items(){return Store.items()}
function cats(){var a=[];items().forEach(function(i){if(a.indexOf(i.cat)<0)a.push(i.cat)});return a}
function cnt(){var n=0;for(var k in cart)n+=cart[k].qty;return n}
function totals(){var s=0;for(var k in cart)s+=cart[k].price*cart[k].qty;var d=dMode==='pct'?Math.round(s*Math.min(dVal,100)/100):Math.round(dVal);d=Math.max(0,Math.min(d,s));return {s:s,d:d,t:s-d}}
function brand(){var s=Store.settings();$('shopName').textContent=s.name||'الكاشير';document.title=(s.name?s.name+' · ':'')+'الكاشير';
 $('mk').innerHTML=s.logo?'<img src="'+s.logo+'" alt="">':(s.name?esc(s.name.charAt(0)):HANGER)}
function chips(){var cs=cats();if(cat!=='all'&&cs.indexOf(cat)<0)cat='all';$('chips').innerHTML=cs.length?['all'].concat(cs).map(function(c){return '<button class="chip'+(cat===c?' on':'')+'" data-c="'+esc(c)+'">'+(c==='all'?'الكل':esc(c))+'</button>'}).join(''):''}
function thumb(it){return it.img?'<img src="'+it.img+'" alt="'+esc(it.name)+'">':'<span class="nph">'+esc(it.name.charAt(0))+'</span>'}
function qtyOf(id){var n=0;for(var k in cart)if(cart[k].id===id)n+=cart[k].qty;return n}
function grid(){var all=items();
 if(!all.length){$('grid').innerHTML='<div class="gwel"><div class="welcome"><div class="wi"><svg viewBox="0 0 64 64"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg></div><h3>الكاشير جاهز ليك</h3><p>ضيف أول صنف بصورته وسعره، وبعدها تبدأ تبيع على طول. كل الأصناف بتظهر هنا وعلى موبايل المالك.</p><button class="btn pri big" id="firstItem">ضيف أول صنف</button></div></div>';return}
 var a=all.filter(function(p){return (cat==='all'||p.cat===cat)&&(!q||p.name.indexOf(q)>-1)});
 $('grid').innerHTML=a.map(function(p){var n=qtyOf(p.id);return '<button class="prod'+(n?' in':'')+'" data-p="'+esc(p.id)+'"><div class="art">'+thumb(p)+'<span class="tg">'+esc(p.cat)+'</span><span class="qn">'+n+'</span></div><div class="b"><div class="n">'+esc(p.name)+'</div><div class="m"><span class="p">'+fmt(p.price)+' <small>ج.م</small></span><span class="add">+</span></div>'+((p.sizes||[]).length?'<div class="sz">'+esc(p.sizes.join(' · '))+'</div>':'')+'</div></button>'}).join('')||'<div class="empty gempty">مفيش أصناف بالاسم ده</div>'}
function cartHtml(){var t=totals(),keys=Object.keys(cart),n=cnt();
 return '<div class="hd"><div><b>الفاتورة الحالية</b><br><span>'+n+' قطعة</span></div><span>فاتورة #'+Store.nextNo()+'</span></div>'+
 '<div class="cu">'+(cust?'<div class="cuc"><span class="av">'+esc((cust.name||'؟').charAt(0))+'</span><div><b>'+esc(cust.name)+'</b><small dir="ltr">'+esc(cust.phone)+'</small></div><button data-cx title="شيل العميل">✕</button></div>':'<button class="cua" id="cuBtn">+ ربط عميل بالفاتورة</button>')+'</div>'+
 '<div class="lines" id="lines">'+(keys.length?keys.map(function(k){var l=cart[k];return '<div class="ln"><div class="thumb">'+(l.img?'<img src="'+l.img+'" alt="">':'')+'</div><div class="i"><b>'+esc(l.name)+'</b><span>'+fmt(l.price)+' ج.م'+(l.size?' · مقاس '+esc(l.size):'')+'</span></div><div class="qty"><button data-m="'+esc(k)+'">−</button><b>'+l.qty+'</b><button data-a="'+esc(k)+'">+</button></div><div class="s">'+fmt(l.price*l.qty)+'</div></div>'}).join(''):'<div class="empty">اضغط على أي صنف عشان يتضاف للفاتورة</div>')+'</div>'+
 '<div class="disc"><span>خصم</span>'+[0,5,10,15].map(function(v){return '<button class="dc'+(dMode==='pct'&&dVal===v?' on':'')+'" data-dp="'+v+'">'+(v?v+'٪':'بدون')+'</button>'}).join('')+'<input id="dAmt" type="number" min="0" inputmode="numeric" placeholder="مبلغ" value="'+(dMode==='amt'&&dVal?dVal:'')+'"><span>ج.م</span></div>'+
 '<div class="tot"><div class="r"><span>المجموع</span><span>'+fmt(t.s)+' ج.م</span></div><div class="r"><span>الخصم</span><span>'+(t.d?'− '+fmt(t.d)+' ج.م':'—')+'</span></div><div class="g"><span>الإجمالي</span><b>'+fmt(t.t)+' <small>ج.م</small></b></div></div>'+
 '<div class="pay"><button data-pay="cash"'+(n?'':' disabled')+'>نقدي</button><button data-pay="vodafone"'+(n?'':' disabled')+'>فودافون كاش</button><button data-pay="visa"'+(n?'':' disabled')+'>فيزا</button></div>'+(n?'<button class="clr" id="clr">مسح الفاتورة</button>':'')}
function render(){grid();var keep=document.activeElement&&document.activeElement.id==='dAmt';var ls=$('lines')?$('lines').scrollTop:0;$('cartbox').innerHTML=cartHtml();if($('lines'))$('lines').scrollTop=ls;if(keep){var e=$('dAmt');e.focus();var v=e.value;e.value='';e.value=v}}
function addItem(it,size){var k=it.id+'|'+(size||'');if(!cart[k])cart[k]={id:it.id,name:it.name,price:it.price,size:size||'',img:it.img||'',qty:0};cart[k].qty++;render()}
function pick(id){var it=items().filter(function(x){return x.id===id})[0];if(!it)return;
 if((it.sizes||[]).length){var m=T.modal('<h2>اختار المقاس</h2><p class="sub">'+esc(it.name)+' · '+fmt(it.price)+' ج.م</p><div class="szs">'+it.sizes.map(function(s){return '<button data-s="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'</div><button class="lnk" id="szx">إلغاء</button>','narrow');
  m.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){m.close();addItem(it,b.dataset.s)}});m.querySelector('#szx').onclick=m.close}
 else addItem(it,'')}
function step(k,d){if(!cart[k])return;cart[k].qty+=d;if(cart[k].qty<=0)delete cart[k];render()}
function lock(){var s=Store.shift(),has=items().length>0;$('lockbox').classList.toggle('on',!s&&has);$('shState').textContent=s?'مفتوحة':'مقفولة';var st=Store.stats();$('shN').textContent=st.orders;$('shT').textContent=fmt(st.total);$('shBtn').style.display=s?'':'none'}
function receipt(o){var s=Store.settings();return '<div class="rl"><div class="rlg">'+(s.logo?'<img src="'+s.logo+'" alt="">':(s.name?esc(s.name.charAt(0)):HANGER)).replace(/stroke="#fff"/,'stroke="#fff"')+'</div></div>'+(s.name?'<h2>'+esc(s.name)+'</h2>':'')+'<div class="sub">فاتورة #'+o.order_no+' · '+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+'</div><div class="rule"></div>'+o.lines.map(function(l){return '<div class="rw"><span class="a">'+esc(l.name)+(l.size?'<span class="sz2">('+esc(l.size)+')</span>':'')+' × '+l.qty+'</span><span class="lead"></span><span class="z">'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'<div class="rule d"></div><div class="rw"><span class="a">المجموع</span><span class="lead"></span><span class="z">'+fmt(o.subtotal)+'</span></div>'+(o.discount?'<div class="rw"><span class="a">خصم</span><span class="lead"></span><span class="z">− '+fmt(o.discount)+'</span></div>':'')+'<div class="rule"></div>'+(o.customer_name?'<div class="rw"><span class="a">العميل</span><span class="lead"></span><span class="z">'+esc(o.customer_name)+'</span></div>':'')+'<div class="rt"><span>الإجمالي</span><span>'+fmt(o.total)+' ج.م</span></div><div class="rw" style="margin-top:6px"><span class="a">الدفع</span><span class="lead"></span><span class="z">'+T.pname(o.payment)+'</span></div><div class="bar"></div><div class="ty">شكرًا لزيارتكم</div><div class="ok">تم تسجيل الفاتورة</div><div class="btns"><button class="btn sec" id="rnew">فاتورة جديدة</button><button class="btn pri" id="rprint">طباعة الفاتورة</button></div>'}
function checkout(py){if(!cnt()||!Store.shift())return;var t=totals();
 var o=Store.placeOrder(Object.keys(cart).map(function(k){return cart[k]}),{discount:t.d,payment:py,customer:cust});lastOrder=o;cust=null;cart={};dMode='pct';dVal=0;render();lock();
 $('rcbody').innerHTML=receipt(o);$('mRc').classList.add('on')}
function shiftSummary(){var s=Store.shift(),st=Store.stats();
 $('shbody').innerHTML='<h2>قفل الوردية</h2><p class="sub">فتحت '+T.hm(s.opened_at)+' · '+T.dmy(s.opened_at)+'</p><div class="rw"><span class="a">فواتير</span><span class="lead"></span><span class="z">'+st.orders+'</span></div><div class="rw"><span class="a">إجمالي المبيعات</span><span class="lead"></span><span class="z">'+fmt(st.total)+'</span></div><div class="rw"><span class="a">نقدي</span><span class="lead"></span><span class="z">'+fmt(st.cash)+'</span></div><div class="rw"><span class="a">فودافون كاش</span><span class="lead"></span><span class="z">'+fmt(st.vodafone)+'</span></div><div class="rw"><span class="a">فيزا</span><span class="lead"></span><span class="z">'+fmt(st.visa)+'</span></div><div class="rw"><span class="a">الأكثر مبيعًا</span><span class="lead"></span><span class="z">'+(st.best?esc(st.best):'—')+'</span></div><div class="row2"><button class="btn sec" id="shno">رجوع</button><button class="btn pri" id="shyes">قفل الوردية</button></div>';
 $('mSh').classList.add('on')}
function pickCust(){
 var m=T.modal('<h2>عميل الفاتورة</h2><p class="sub">دوّر بالاسم أو رقم الموبايل، أو سجّل عميل جديد.</p><input id="cs" placeholder="اسم أو رقم موبايل" autocomplete="off"><div class="clist" id="cr"></div><div class="cnew"><b>عميل جديد</b><div class="two"><label>الاسم<input id="cn"></label><label>رقم الموبايل<input id="cph" type="tel" dir="ltr" inputmode="tel"></label></div><div class="err" id="cerr"></div><button class="btn pri block" id="csave">حفظ وربط بالفاتورة</button></div><button class="lnk" id="cx2">إلغاء</button>');
 var tmr=null;
 function rows(list,extra){$('cr').innerHTML=(list.concat(extra||[])).map(function(c,i){return '<button class="crow" data-i="'+i+'"><span class="av">'+esc((c.name||'؟').charAt(0))+'</span><div><b>'+esc(c.name||'بدون اسم')+'</b><small dir="ltr">'+esc(c.phone)+'</small></div></button>'}).join('')||'<div class="empty-note">'+(Store.customers().length?'مفيش عميل بالاسم ده':'لسه مفيش عملاء متسجلين على الجهاز ده')+'</div>';
  var all=list.concat(extra||[]);m.querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){cust=all[+b.dataset.i];m.close();render()}})}
 function search(){var v=$('cs').value,l=Store.findLocal(v),n=T.normPhone(v);rows(l);
  if(n.length>=10&&!l.some(function(c){return c.phone===n})){clearTimeout(tmr);tmr=setTimeout(function(){Store.lookupRemote(n).then(function(r){if(r&&$('cs')&&T.normPhone($('cs').value)===n)rows(Store.findLocal(v))},function(){})},300)}}
 $('cs').oninput=search;search();
 $('csave').onclick=function(){var n=$('cn').value.trim(),p=T.normPhone($('cph').value);if(!n){$('cerr').textContent='اكتب اسم العميل';return}if(p.length<7||p.length>15){$('cerr').textContent='رقم الموبايل مش مظبوط';return}
  cust=Store.addCustomer(n,p);m.close();render()};
 $('cx2').onclick=m.close}
function records(){T.Auth.ensure(function(){
 var m=document.createElement('div');m.className='recov';m.innerHTML='<div class="rbar"><b>السجلات</b><span>العملاء · الفواتير · التقارير</span><button id="rclose">رجوع للكاشير</button></div><iframe id="rfr" title="السجلات" src="owner/?embed=1"></iframe>';document.body.appendChild(m);
 m.querySelector('#rclose').onclick=function(){m.remove();Store.refreshCatalog().then(function(){onCat()})}})}
function manage(addNow){T.Auth.ensure(function(){
 var m=T.modal('<h2>إدارة الأصناف</h2><p class="sub">اللي بتضيفه أو بتعدله هنا بيظهر في الكاشير وعلى موبايل المالك.</p><div id="mbox"></div><button class="btn sec block" id="mclose" style="margin-top:14px">تمام</button>');
 $('mclose').onclick=function(){m.close();Store.refreshCatalog().then(function(){onCat()})};
 var h=T.ItemsUI.mount(m.querySelector('#mbox'),{onChange:function(){Store.refreshCatalog().then(function(){onCat()})},onAuthLost:function(){m.close();manage(false)}});
 if(addNow)h.add()})}
function onCat(){brand();chips();render();lock()}
document.addEventListener('click',function(e){var t;
 if(t=e.target.closest('[data-c]')){cat=t.dataset.c;chips();grid();return}
 if(t=e.target.closest('[data-p]')){pick(t.dataset.p);return}
 if(t=e.target.closest('[data-a]')){step(t.dataset.a,1);return}
 if(t=e.target.closest('[data-m]')){step(t.dataset.m,-1);return}
 if(t=e.target.closest('[data-dp]')){dMode='pct';dVal=+t.dataset.dp;render();return}
 if(t=e.target.closest('[data-pay]')){checkout(t.dataset.pay);return}
 if(e.target.closest('#clr')){cust=null;cart={};dMode='pct';dVal=0;render();return}
 if(e.target.closest('#rnew')){$('mRc').classList.remove('on');return}
 if(e.target.closest('#rprint')){window.print();return}
 if(e.target.closest('#shBtn')){shiftSummary();return}
 if(e.target.closest('#shno')){$('mSh').classList.remove('on');return}
 if(e.target.closest('#shyes')){Store.closeShift();cart={};render();$('mSh').classList.remove('on');lock();return}
 if(e.target.closest('#openSh')){Store.openShift();lock();render();return}
 if(e.target.closest('#cuBtn')){pickCust();return}
 if(e.target.closest('[data-cx]')){cust=null;render();return}
 if(e.target.closest('#firstItem')){manage(true);return}
 if(e.target.closest('#recBtn')){records();return}if(e.target.closest('#mgBtn')){manage(false);return}});
document.addEventListener('input',function(e){if(e.target.id==='dAmt'){dMode='amt';dVal=Math.max(0,+e.target.value||0);render()}});
$('q').oninput=function(){q=this.value.trim();grid()};
var lk=document.createElement('div');lk.id='lockbox';lk.className='lock';lk.innerHTML='<div><h3>الوردية مقفولة</h3><p>افتح وردية جديدة عشان تبدأ تسجّل الفواتير</p><button class="btn pri big" id="openSh">فتح الوردية</button></div>';document.body.appendChild(lk);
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
Store.init();onCat();
})();

try{if('serviceWorker' in navigator)navigator.serviceWorker.register('owner/sw.js',{scope:'owner/'}).catch(function(){})}catch(e){}
