/* WebLab clothing-shop POS demo: till, shift, owner dashboard. Local data only. */
var CATS=[['all','الكل','#0b1f4a'],['tee','تيشيرتات','#2563eb'],['hood','هوديز وجاكيتات','#7c3aed'],['pants','بناطيل','#0d9488'],['dress','فساتين','#db2777'],['shoe','أحذية','#ea580c'],['acc','إكسسوار','#d97706']];
var CC={};CATS.forEach(function(c){CC[c[0]]=c[2]});
var BG={tee:'#e3ecff',hood:'#efe7ff',pants:'#dcf5f1',dress:'#fde4f0',shoe:'#ffe9d9',acc:'#fff1d0'};
var P=[
{id:'p1',n:'تيشيرت قطن أبيض',p:350,c:'tee',t:'tee',col:'#f8fafc'},
{id:'p2',n:'بولو كحلي',p:480,c:'tee',t:'polo',col:'#1e3a8a'},
{id:'p3',n:'تيشيرت أخضر زيتي',p:390,c:'tee',t:'tee',col:'#4d7c5b'},
{id:'p4',n:'هودي رمادي',p:950,c:'hood',t:'hood',col:'#94a3b8'},
{id:'p5',n:'جاكيت جينز',p:1250,c:'hood',t:'jacket',col:'#5b8fd1'},
{id:'p6',n:'هودي بنفسجي',p:980,c:'hood',t:'hood',col:'#7c3aed'},
{id:'p7',n:'جينز أزرق',p:899,c:'pants',t:'jeans',col:'#2f5fa8'},
{id:'p8',n:'بنطلون كحلي',p:750,c:'pants',t:'jeans',col:'#1f2a44'},
{id:'p9',n:'فستان وردي',p:980,c:'dress',t:'dress',col:'#ec6fa6'},
{id:'p10',n:'فستان أسود',p:1100,c:'dress',t:'dress',col:'#1f2937'},
{id:'p11',n:'سنيكرز أبيض',p:1450,c:'shoe',t:'shoe',col:'#f1f5f9'},
{id:'p12',n:'سنيكرز برتقالي',p:1350,c:'shoe',t:'shoe',col:'#f97316'},
{id:'p13',n:'كاب أسود',p:250,c:'acc',t:'cap',col:'#111827'},
{id:'p14',n:'شنطة جلد',p:780,c:'acc',t:'bag',col:'#a0652d'}];
function pid(id){return P.filter(function(x){return x.id===id})[0]}
function shade(h,a){var n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function f(v){return Math.max(0,Math.min(255,Math.round(v+(a<0?v*a:(255-v)*a))))}return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
function art(t,c){var d=shade(c,-.18),l=shade(c,.22),k=shade(c,-.32),s='';
var gid='g'+Math.random().toString(36).slice(2,7);
var defs='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+l+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>';
var F='fill="url(#'+gid+')"';
if(t==='tee')s='<path '+F+' d="M62 30l24-9q14 14 28 0l24 9 32 32-22 20-12-10v100H64V72L52 82 30 62z"/><path d="M86 21q14 14 28 0" fill="none" stroke="'+k+'" stroke-width="3"/><path d="M64 150h72" stroke="'+d+'" stroke-width="2" opacity=".5"/>';
else if(t==='polo')s='<path '+F+' d="M62 30l24-9 14 10 14-10 24 9 32 32-22 20-12-10v100H64V72L52 82 30 62z"/><path d="M86 21l14 20 14-20-8-6-6 8-6-8z" fill="#fff" opacity=".92"/><path d="M100 41v36" stroke="'+k+'" stroke-width="3"/><circle cx="100" cy="52" r="2.4" fill="#fff"/><circle cx="100" cy="64" r="2.4" fill="#fff"/>';
else if(t==='hood')s='<path '+F+' d="M58 40l26-14q16 10 32 0l26 14 30 62-22 14-6-12v66H56v-66l-6 12-22-14z"/><path d="M84 26q16 26 32 0q-2-16-16-16T84 26z" fill="'+d+'"/><path d="M84 26q16 20 32 0" fill="none" stroke="'+k+'" stroke-width="3"/><path d="M72 128h56l8 30H64z" fill="'+d+'" opacity=".55"/><path d="M96 44v24M104 44v24" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
else if(t==='jacket')s='<path '+F+' d="M56 34l26-12 18 14 18-14 26 12 30 66-22 14-6-12v68H54v-68l-6 12-22-14z"/><path d="M100 36v132" stroke="'+k+'" stroke-width="3"/><rect x="66" y="92" width="24" height="26" rx="3" fill="none" stroke="'+k+'" stroke-width="2.4"/><rect x="110" y="92" width="24" height="26" rx="3" fill="none" stroke="'+k+'" stroke-width="2.4"/><circle cx="100" cy="64" r="2.6" fill="#fcd34d"/><circle cx="100" cy="100" r="2.6" fill="#fcd34d"/><circle cx="100" cy="136" r="2.6" fill="#fcd34d"/><path d="M82 22l18 22 18-22" fill="none" stroke="'+k+'" stroke-width="3"/>';
else if(t==='jeans')s='<path '+F+' d="M62 20h76l10 160h-40l-8-92-8 92H52z"/><rect x="62" y="20" width="76" height="12" fill="'+k+'" opacity=".55"/><path d="M100 32v56" stroke="'+k+'" stroke-width="2.4"/><path d="M68 40q10 4 14 18" fill="none" stroke="#fcd34d" stroke-width="2" opacity=".85"/><path d="M132 40q-10 4-14 18" fill="none" stroke="#fcd34d" stroke-width="2" opacity=".85"/>';
else if(t==='dress')s='<path '+F+' d="M78 18l10 22h24l10-22 10 6-8 36 26 124H50l26-124-8-36z"/><path d="M82 70h36" stroke="'+k+'" stroke-width="3"/><path d="M88 40q12 14 24 0" fill="none" stroke="'+k+'" stroke-width="2.4"/><path d="M76 120q24 14 48 0" fill="none" stroke="'+k+'" stroke-width="2" opacity=".5"/>';
else if(t==='shoe')s='<path '+F+' d="M24 128q2-30 14-34l26-4q10-26 28-14 8 14 26 22 30 8 52 22 6 4 4 14H28q-4 0-4-6z"/><path d="M24 142h156v10q0 8-8 8H34q-10 0-10-10z" fill="'+(c==='#f1f5f9'?'#cbd5e1':'#fff')+'"/><path d="M70 92l30 28M84 80l30 28" stroke="'+k+'" stroke-width="3" stroke-linecap="round" opacity=".6"/><path d="M38 128q30-10 70 4" fill="none" stroke="'+k+'" stroke-width="2.4" opacity=".5"/>';
else if(t==='cap')s='<path '+F+' d="M44 120q0-70 62-70 54 0 54 70z"/><path d="M110 118q50-6 78 12-16 14-78 4z" fill="'+d+'"/><path d="M106 50v68" stroke="'+k+'" stroke-width="2.4" opacity=".6"/><circle cx="104" cy="50" r="4" fill="'+k+'"/>';
else if(t==='bag')s='<path d="M72 74q0-38 28-38t28 38" fill="none" stroke="'+k+'" stroke-width="9" stroke-linecap="round"/><rect x="40" y="70" width="120" height="92" rx="16" '+F+'/><path d="M40 98h120" stroke="'+k+'" stroke-width="3" opacity=".6"/><rect x="90" y="92" width="20" height="16" rx="4" fill="#fcd34d"/>';
return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'+defs+s+'</svg>'}
function thumb(p){return '<span class="thumb" style="background:'+BG[p.c]+'">'+art(p.t,p.col)+'</span>'}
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
