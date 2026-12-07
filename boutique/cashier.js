(function(){'use strict';
var $=function(s){return document.getElementById(s)};
var cat='all',q='',cart={},dMode='pct',dVal=0,lastOrder=null;
function pid(id){return P.filter(function(x){return x.id===id})[0]}
function cnt(){var n=0;for(var k in cart)n+=cart[k];return n}
function totals(){var s=0;for(var k in cart)s+=pid(k).p*cart[k];var d=dMode==='pct'?Math.round(s*Math.min(dVal,100)/100):Math.round(dVal);d=Math.max(0,Math.min(d,s));return {s:s,d:d,t:s-d}}
function chips(){$('chips').innerHTML=CATS.map(function(c){return '<button class="chip'+(cat===c[0]?' on':'')+'" style="'+(cat===c[0]?'background:'+c[2]:'')+'" data-c="'+c[0]+'">'+c[1]+'</button>'}).join('')}
function grid(){var a=P.filter(function(p){return (cat==='all'||p.c===cat)&&(!q||p.n.indexOf(q)>-1)});
 $('grid').innerHTML=a.map(function(p){return '<button class="prod'+(cart[p.id]?' in':'')+'" data-p="'+p.id+'"><div class="art" style="background:'+BG[p.c]+'"><img class="ph" src="img/'+p.img+'.jpg?v=14" alt="'+esc(p.n)+'" loading="lazy"><span class="tg" style="background:'+catColor(p.c)+'">'+catName(p.c)+'</span><span class="qn">'+(cart[p.id]||'')+'</span></div><div class="b"><div class="n">'+esc(p.n)+'</div><div class="m"><span class="p">'+fmt(p.p)+' <small>ج.م</small></span><span class="add">+</span></div></div></button>'}).join('')||'<div class="empty" style="grid-column:1/-1">مفيش أصناف بالاسم ده</div>'}
function cartHtml(){var t=totals(),keys=Object.keys(cart),n=cnt();
 return '<div class="hd"><div><b>الفاتورة الحالية</b><br><span>'+n+' قطعة</span></div><span>فاتورة #'+Store.nextNo()+'</span></div>'+
 '<div class="lines" id="lines">'+(keys.length?keys.map(function(k){var p=pid(k);return '<div class="ln"><div class="thumb"><img src="img/'+p.img+'.jpg?v=14" alt=""></div><div class="i"><b>'+esc(p.n)+'</b><span>'+fmt(p.p)+' ج.م</span></div><div class="qty"><button data-m="'+k+'">−</button><b>'+cart[k]+'</b><button data-a="'+k+'">+</button></div><div class="s">'+fmt(p.p*cart[k])+'</div></div>'}).join(''):'<div class="empty">اضغط على أي صنف عشان يتضاف للفاتورة</div>')+'</div>'+
 '<div class="disc"><span>خصم</span>'+[0,5,10,15].map(function(v){return '<button class="dc'+(dMode==='pct'&&dVal===v?' on':'')+'" data-dp="'+v+'">'+(v?v+'٪':'بدون')+'</button>'}).join('')+'<input id="dAmt" type="number" min="0" inputmode="numeric" placeholder="مبلغ" value="'+(dMode==='amt'&&dVal?dVal:'')+'"><span>ج.م</span></div>'+
 '<div class="tot"><div class="r"><span>المجموع</span><span>'+fmt(t.s)+' ج.م</span></div><div class="r"><span>الخصم</span><span>'+(t.d?'− '+fmt(t.d)+' ج.م':'—')+'</span></div><div class="g"><span>الإجمالي</span><b>'+fmt(t.t)+' <small>ج.م</small></b></div></div>'+
 '<div class="pay"><button class="c" data-pay="cash"'+(n?'':' disabled')+'>نقدي</button><button class="v" data-pay="vodafone"'+(n?'':' disabled')+'>فودافون كاش</button><button class="z" data-pay="visa"'+(n?'':' disabled')+'>فيزا</button></div>'+(n?'<button class="clr" id="clr">مسح الفاتورة</button>':'')}
function render(){grid();var keep=document.activeElement&&document.activeElement.id==='dAmt';var ls=$('lines')?$('lines').scrollTop:0;$('cartbox').innerHTML=cartHtml();if($('lines'))$('lines').scrollTop=ls;if(keep){var e=$('dAmt');e.focus();var v=e.value;e.value='';e.value=v}}
function add(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];render()}
function lock(){var s=Store.shift();$('lockbox').classList.toggle('on',!s);$('shState').textContent=s?'مفتوحة':'مقفولة';var st=Store.stats();$('shN').textContent=st.orders;$('shT').textContent=fmt(st.total);$('shBtn').style.display=s?'':'none'}
function receipt(o){return '<h2>'+SHOP_NAME+'</h2><div class="sub">فاتورة #'+o.order_no+' · '+dmy(o.created_at)+' · '+hm(o.created_at)+'</div>'+o.lines.map(function(l){return '<div class="rw"><span>'+esc(l.name)+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'<div class="rw"><span>المجموع</span><span>'+fmt(o.subtotal)+'</span></div>'+(o.discount?'<div class="rw"><span>خصم</span><span>− '+fmt(o.discount)+'</span></div>':'')+'<div class="rt"><span>الإجمالي</span><span>'+fmt(o.total)+' ج.م</span></div><div class="rw"><span>الدفع</span><span>'+pname(o.payment)+'</span></div><div class="ty">شكرًا لزيارتكم</div><div class="ok">تم تسجيل الفاتورة</div><div class="btns"><button class="b2" id="rnew">فاتورة جديدة</button><button class="b1" id="rprint">طباعة الفاتورة</button></div>'}
function checkout(py){if(!cnt()||!Store.shift())return;var t=totals();
 var lines=Object.keys(cart).map(function(k){var p=pid(k);return {id:k,name:p.n,price:p.p,qty:cart[k]}});
 var o=Store.placeOrder(lines,{discount:t.d,payment:py});lastOrder=o;cart={};dMode='pct';dVal=0;render();lock();
 $('rcbody').innerHTML=receipt(o);$('mRc').classList.add('on')}
function shiftSummary(){var s=Store.shift(),st=Store.stats();
 $('shbody').innerHTML='<h2>قفل الوردية</h2><div class="sub">فتحت '+hm(s.opened_at)+' · '+dmy(s.opened_at)+'</div><div class="sg"><div><span>فواتير</span><b>'+st.orders+'</b></div><div><span>إجمالي المبيعات</span><b>'+fmt(st.total)+'</b></div><div><span>نقدي</span><b>'+fmt(st.cash)+'</b></div><div><span>فودافون كاش</span><b>'+fmt(st.vodafone)+'</b></div><div><span>فيزا</span><b>'+fmt(st.visa)+'</b></div><div><span>الأكثر مبيعًا</span><b style="font-size:12px">'+(st.best?esc(st.best):'—')+'</b></div></div><div class="btns"><button class="b2" id="shno">رجوع</button><button class="b3" id="shyes">قفل الوردية</button></div>';
 $('mSh').classList.add('on')}
document.addEventListener('click',function(e){var t;
 if(t=e.target.closest('[data-c]')){cat=t.dataset.c;chips();grid();return}
 if(t=e.target.closest('[data-p]')){add(t.dataset.p,1);return}
 if(t=e.target.closest('[data-a]')){add(t.dataset.a,1);return}
 if(t=e.target.closest('[data-m]')){add(t.dataset.m,-1);return}
 if(t=e.target.closest('[data-dp]')){dMode='pct';dVal=+t.dataset.dp;render();return}
 if(t=e.target.closest('[data-pay]')){checkout(t.dataset.pay);return}
 if(e.target.closest('#clr')){cart={};dMode='pct';dVal=0;render();return}
 if(e.target.closest('#rnew')){$('mRc').classList.remove('on');return}
 if(e.target.closest('#rprint')){window.print();return}
 if(e.target.closest('#shBtn')){shiftSummary();return}
 if(e.target.closest('#shno')){$('mSh').classList.remove('on');return}
 if(e.target.closest('#shyes')){Store.closeShift();cart={};render();$('mSh').classList.remove('on');lock();return}
 if(e.target.closest('#openSh')){Store.openShift();lock();render();return}});
document.addEventListener('input',function(e){if(e.target.id==='dAmt'){dMode='amt';dVal=Math.max(0,+e.target.value||0);render()}});
$('q').oninput=function(){q=this.value.trim();grid()};
var lk=document.createElement('div');lk.id='lockbox';lk.className='lock';lk.innerHTML='<div><h3>الوردية مقفولة</h3><p>افتح وردية جديدة عشان تبدأ تسجّل الفواتير</p><button id="openSh">فتح الوردية</button></div>';document.body.appendChild(lk);
function tick(){var d=new Date();$('clk').textContent=hm(d.toISOString())}setInterval(tick,15000);tick();
Store.onStatus(function(s){var p=$('net'),sp=p.querySelector('span');p.className='pill';
 if(s.net==='down'){p.classList.add('off');sp.textContent='بدون إنترنت'+(s.pending?' · '+s.pending+' فاتورة مستنية الرفع':'')}
 else if(s.syncing){p.classList.add('sync');sp.textContent='بيتم رفع '+s.pending+' فاتورة…'}
 else{sp.textContent=s.pending?'متصل · '+s.pending+' فاتورة مستنية الرفع':'متصل'}});
var dip=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dip=e;$('instBtn').hidden=false});
$('instBtn').onclick=function(){if(!dip)return;dip.prompt();dip.userChoice.finally(function(){dip=null;$('instBtn').hidden=true})};
window.addEventListener('appinstalled',function(){$('instBtn').hidden=true});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});
Store.init();chips();render();lock();
})();
