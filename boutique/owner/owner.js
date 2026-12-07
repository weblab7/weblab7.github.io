(function(){'use strict';
var SB_URL='https://odlxydomlcjihlfxxbzi.supabase.co';
var SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kbHh5ZG9tbGNqaWhsZnh4YnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTk4OTksImV4cCI6MjExMTczNTg5OX0.p8IPwidCKRWeQwoAwaPp_l9BAIEONR_STMGyt4M7Cls';
var $=function(s){return document.getElementById(s)};
var rng='today',pick='',term='',orders=[],items=[],lastCount=-1,lastOk=null;
function rd(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function get(path){var c=new AbortController(),t=setTimeout(function(){c.abort()},8000);
 return fetch(SB_URL+'/rest/v1/'+path,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},cache:'no-store',signal:c.signal}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error(r.status);return r.json()},function(e){clearTimeout(t);throw e})}
function img(n){var p=P.filter(function(x){return x.n===n})[0];return p?'<img src="../img/'+p.img+'.jpg?v=14" alt="">':'<img alt="">'}
var DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dlong(d){return DN[d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()}
function inRange(o){var d=o.day;if(pick)return d===pick;var t=dkey();
 if(rng==='today')return d===t;if(rng==='yest'){var y=new Date();y.setDate(y.getDate()-1);return d===dkey(y)}
 if(rng==='7'){var l=new Date();l.setDate(l.getDate()-6);return d>=dkey(l)}return true}
function match(o){if(!term)return true;var t=term.replace('#','').trim();if(!t)return true;if(String(o.order_no)===t)return true;return (o.lines||[]).some(function(l){return String(l.name).indexOf(t)>-1})}
function today(){var t=dkey(),os=orders.filter(function(o){return o.day===t}),s=0,pm={cash:0,vodafone:0,visa:0},m={};
 os.forEach(function(o){s+=+o.total;pm[o.payment]=(pm[o.payment]||0)+(+o.total);(o.lines||[]).forEach(function(l){var x=m[l.name]||(m[l.name]={q:0,r:0});x.q+=+l.qty;x.r+=l.qty*l.price})});
 $('tSales').textContent=fmt(s);$('tN').textContent=os.length;$('tAvg').textContent=os.length?fmt(s/os.length):'0';$('tDate').textContent=dlong(new Date());
 $('pCash').textContent=fmt(pm.cash);$('pVf').textContent=fmt(pm.vodafone);$('pVi').textContent=fmt(pm.visa);
 var top=Object.keys(m).map(function(n){return {n:n,q:m[n].q,r:m[n].r}}).sort(function(a,b){return b.q-a.q||b.r-a.r}).slice(0,5),mx=top.length?top[0].q:1;
 $('best').innerHTML=top.length?top.map(function(x,i){return '<div class="bs"><span class="rk">'+(i+1)+'</span>'+img(x.n)+'<div class="i"><b>'+esc(x.n)+'</b><div class="tr"><i style="width:'+Math.max(10,Math.round(x.q/mx*100))+'%"></i></div></div><div class="q">'+x.q+'<small>'+fmt(x.r)+' ج.م</small></div></div>'}).join(''):'<div class="empty">مفيش مبيعات النهاردة لسه</div>'}
function hist(){var rows=orders.filter(inRange).filter(match),s=rows.reduce(function(a,o){return a+ +o.total},0);
 $('hCount').textContent=rows.length?rows.length+' فاتورة · '+fmt(s)+' ج.م':'مفيش فواتير';
 $('hist').innerHTML=rows.length?rows.slice(0,300).map(function(o){return '<div class="od" data-id="'+o.id+'"><div class="t"><b>فاتورة #'+o.order_no+'</b><em>'+fmt(o.total)+' ج.م</em></div><div class="m"><span>'+dmy(o.created_at)+'</span><span>'+hm(o.created_at)+'</span><span class="tag '+o.payment+'">'+pname(o.payment)+'</span></div>'+(o.lines||[]).map(function(l){return '<div class="l"><span>'+esc(l.name)+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+(+o.discount>0?'<div class="dsc">خصم '+fmt(o.discount)+' ج.م</div>':'')+'</div>'}).join(''):'<div class="empty">مفيش فواتير في الفترة دي</div>'}
function itemsView(){var src=items.length?items:P.map(function(p){return {name:p.n,price:p.p,cat:p.c,img:p.img}});$('iCount').textContent=src.length+' صنف';var h='';
 CATS.slice(1).forEach(function(c){var a=src.filter(function(x){return x.cat===c[0]});if(!a.length)return;h+='<div class="ch">'+c[1]+'</div>'+a.map(function(x){var im=x.img?'<img src="../img/'+String(x.img).replace(/[^a-z-]/g,'')+'.jpg?v=14" alt="">':'<img alt="">';return '<div class="it">'+im+'<div class="i"><b>'+esc(x.name)+'</b><span>'+c[1]+'</span></div><div class="pr">'+fmt(x.price)+' <small>ج.م</small></div></div>'}).join('')});$('itemsList').innerHTML=h}
function status(ok){lastOk=ok;var l=$('live');l.className='live'+(ok?'':' off');$('liveT').textContent=ok?'مباشر · '+hm(new Date().toISOString()):'بدون إنترنت · آخر بيانات محفوظة'}
function paint(){today();hist();itemsView()}
function load(){return get('boutique_orders?select=*&order=created_at.desc&limit=2000').then(function(r){orders=r;wr('trend.owner.orders',r);status(true);
  if(lastCount>=0&&r.length>lastCount){var e=document.querySelector('.hero');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')}lastCount=r.length;paint()},function(){status(false)})}
function loadItems(){return get('boutique_items?select=*&active=eq.true&order=sort.asc').then(function(r){if(r&&r.length){items=r;wr('trend.owner.items',r);itemsView()}},function(){})}
document.addEventListener('click',function(e){var t;
 if(t=e.target.closest('.tabs button')){document.querySelectorAll('.tabs button').forEach(function(b){b.classList.toggle('on',b===t)});document.querySelectorAll('.tab').forEach(function(s){s.classList.toggle('on',s.id==='tab-'+t.dataset.t)});window.scrollTo(0,0);return}
 if(t=e.target.closest('#rng .chip')){rng=t.dataset.r;pick='';$('day').value='';document.querySelectorAll('#rng .chip').forEach(function(b){b.classList.toggle('on',b===t)});hist()}});
$('day').onchange=function(){pick=this.value;document.querySelectorAll('#rng .chip').forEach(function(b){b.classList.remove('on')});hist()};
$('hq').oninput=function(){term=this.value.trim();hist()};
var d0=document.createElement('div');d0.id='itemsList';$('items').appendChild(d0);
orders=rd('trend.owner.orders',[]);items=rd('trend.owner.items',[]);paint();
load();loadItems();
setInterval(function(){if(!document.hidden)load()},4000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});
window.addEventListener('online',load);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});
})();
