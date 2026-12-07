/* WebLab clothing-shop POS demo: till, shift, owner dashboard. Local data only. */
var CATS=[['all','الكل','#0b1f4a'],['tee','تيشيرتات','#2563eb'],['hood','هوديز وجاكيتات','#7c3aed'],['pants','بناطيل','#0d9488'],['knit','تريكو','#0f766e'],['dress','فساتين','#db2777'],['shoe','أحذية','#ea580c'],['acc','إكسسوار','#d97706']];
var CC={};CATS.forEach(function(c){CC[c[0]]=c[2]});
var BG={tee:'#e3ecff',hood:'#efe7ff',pants:'#dcf5f1',dress:'#fde4f0',shoe:'#ffe9d9',acc:'#fff1d0'};
var P=[
{id:'p1',n:'تيشيرت بيسيك قطن أبيض',p:350,c:'tee',img:'tee-white'},
{id:'p2',n:'تيشيرت أوفرسايز روز',p:480,c:'tee',img:'polo-white'},
{id:'p3',n:'تيشيرت سيج جرين',p:390,c:'tee',img:'tee-green'},
{id:'p4',n:'هودي أوفرسايز أبيض',p:950,c:'hood',img:'hoodie-white'},
{id:'p5',n:'تيشيرت بيسيك أسود',p:980,c:'tee',img:'hoodie-black'},
{id:'p6',n:'جاكيت جينز كلاسيك',p:1250,c:'hood',img:'jacket-denim'},
{id:'p7',n:'جينز سليم أزرق',p:899,c:'pants',img:'jeans-blue'},
{id:'p8',n:'بلوفر تريكو مضلع',p:750,c:'knit',img:'pants-beige'},
{id:'p9',n:'بلوفر تريكو بيج',p:1100,c:'knit',img:'dress-black'},
{id:'p10',n:'فستان ساتان أحمر',p:980,c:'dress',img:'dress-red'},
{id:'p11',n:'سنيكرز راننج أبيض',p:1450,c:'shoe',img:'sneaker-white'},
{id:'p12',n:'سنيكرز جلد أزرق',p:1350,c:'shoe',img:'sneaker-blue'},
{id:'p13',n:'كاب بيسيك',p:250,c:'acc',img:'caps'},
{id:'p14',n:'شنطة جلد طبيعي',p:780,c:'acc',img:'bag-leather'}];
function pid(id){return P.filter(function(x){return x.id===id})[0]}
function thumb(p){return '<img class="thumb" src="img/'+p.img+'.jpg?v=13" alt="" loading="lazy">'}
function fmt(n){return Math.round(Number(n)||0).toLocaleString('en-US')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pname(x){return x==='cash'?'نقدي':x==='vodafone'?'فودافون كاش':'فيزا'}
function ptag(x){return '<span class="tag '+(x==='cash'?'cash':x==='vodafone'?'vf':'visa')+'">'+pname(x)+'</span>'}
function hhmm(i){return new Date(i).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}
function dkey(d){d=d||new Date();var z=function(n){return n<10?'0'+n:n};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())}
function dlab(i){return new Date(i).toLocaleDateString('ar-EG',{weekday:'long',day:'2-digit',month:'long'})}
function jg(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function js(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
/* data */
var EPOCH='shop-v1-'+dkey();
function seed(){
 var r=7,rnd=function(){r=(r*9301+49297)%233280;return r/233280};
 var orders=[],shifts=[],no=0,now=new Date();
 function mk(day,hour,shiftId){var n=1+Math.floor(rnd()*3),lines=[],tot=0;for(var i=0;i<n;i++){var p=P[Math.floor(Math.pow(rnd(),1.5)*P.length)];var q=1+(rnd()>.8?1:0);lines.push({id:p.id,name:p.n,price:p.p,qty:q});tot+=p.p*q}
  var py=rnd()<.55?'cash':rnd()<.7?'vodafone':'visa';var t=new Date(day);t.setHours(hour,Math.floor(rnd()*59),0,0);
  return {id:'o'+(++no)+Math.floor(rnd()*1e6),no:0,created_at:t.toISOString(),total:tot,payment:py,lines:lines,shift_id:shiftId,subtotal:tot,discount:0}}
 for(var d=6;d>=1;d--){var day=new Date(now);day.setDate(now.getDate()-d);day.setHours(0,0,0,0);var sid='s'+d,cnt=9+Math.floor(rnd()*10)+(d===2||d===1?4:0),mine=[];
  for(var i=0;i<cnt;i++)mine.push(mk(day,10+Math.floor(i*12/cnt),sid));
  mine.forEach(function(o,i){o.no=i+1;orders.push(o)});
  var tot=0,ca=0,vf=0,vi=0,m={};mine.forEach(function(o){tot+=o.total;if(o.payment==='cash')ca+=o.total;else if(o.payment==='vodafone')vf+=o.total;else vi+=o.total;o.lines.forEach(function(l){m[l.name]=(m[l.name]||0)+l.qty})});
  var best=Object.keys(m).sort(function(a,b){return m[b]-m[a]})[0];
  var o1=new Date(day);o1.setHours(10,0,0,0);var o2=new Date(day);o2.setHours(23,0,0,0);
  shifts.push({id:sid,status:'closed',opened_at:o1.toISOString(),closed_at:o2.toISOString(),count:mine.length,total:tot,cash:ca,vodafone:vf,visa:vi,best:best})}
 var sidt='s0',today=new Date(now);today.setHours(0,0,0,0);
 var open={id:sidt,status:'open',opened_at:new Date(now.getTime()-5*3600e3).toISOString()};
 for(var i=0;i<8;i++){var o=mk(today,9,sidt);o.created_at=new Date(now.getTime()-(5*3600e3-(i+1)*33*60e3)).toISOString();o.no=i+1;orders.push(o)}
 js('wlshop.orders',orders);js('wlshop.shifts',shifts);js('wlshop.open',open);js('wlshop.epoch',EPOCH)}
if(jg('wlshop.epoch','')!==EPOCH)seed();
function orders(){return jg('wlshop.orders',[])}
function shiftsArc(){return jg('wlshop.shifts',[])}
function openShift(){return jg('wlshop.open',null)}
function sum(a,f){return a.reduce(function(s,o){return s+(f?f(o):Number(o.total))},0)}
function pay(a,t){return sum(a.filter(function(o){return o.payment===t}))}
function topItems(a,n){var m={};a.forEach(function(o){o.lines.forEach(function(l){var x=m[l.id]||(m[l.id]={id:l.id,q:0,rev:0});x.q+=l.qty;x.rev+=l.qty*l.price})});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.q-a.q||b.rev-a.rev}).slice(0,n||5)}
function nav(cur){var I={t:'<path d="M3 7h18l-2 12H5L3 7zM8 7a4 4 0 018 0"/>',s:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',d:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'};
 function a(h,k,l){return '<a href="'+h+'" class="'+(cur===k?'on':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+I[k]+'</svg>'+l+'</a>'}
 return '<nav class="nav">'+a('index.html','t','الكاشير')+a('shift.html','s','الوردية')+a('dashboard.html','d','لوحة المالك')+'</nav>'}
function topbar(sub){return '<div class="top"><div class="logo">ت</div><div><b>بوتيك تريند</b><span>'+sub+'</span></div><div class="live"><i></i>مباشر</div></div>'}
