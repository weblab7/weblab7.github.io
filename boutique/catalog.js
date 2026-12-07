/* بوتيك تريند: الأصناف والأقسام */
var SHOP_NAME='بوتيك تريند';
var CATS=[['all','الكل','#0b1f4a'],['tee','تيشيرتات','#2563eb'],['hood','هوديز وجاكيتات','#7c3aed'],['pants','بناطيل','#0d9488'],['knit','تريكو','#0f766e'],['dress','فساتين','#db2777'],['shoe','أحذية','#ea580c'],['acc','إكسسوار','#d97706']];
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
{id:'p14',n:'شنطة جلد',p:780,c:'acc',img:'bag-leather'}];
function catName(c){var x=CATS.filter(function(k){return k[0]===c})[0];return x?x[1]:c}
function catColor(c){var x=CATS.filter(function(k){return k[0]===c})[0];return x?x[2]:'#0b1f4a'}
function fmt(n){return Math.round(Number(n)||0).toLocaleString('en-US')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pname(x){return x==='cash'?'نقدي':x==='vodafone'?'فودافون كاش':'فيزا'}
function z2(n){return n<10?'0'+n:''+n}
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+z2(d.getMonth()+1)+'-'+z2(d.getDate())}
function hm(iso){var d=new Date(iso),h=d.getHours(),m=h>=12?'م':'ص';h=h%12||12;return h+':'+z2(d.getMinutes())+' '+m}
function dmy(iso){var d=new Date(iso);return z2(d.getDate())+'/'+z2(d.getMonth()+1)+'/'+d.getFullYear()}
