/* الكاشير ولوحة المالك: أدوات مشتركة، الاتصال بقاعدة البيانات، تسجيل الدخول، إدارة الأصناف */
(function(g){'use strict';
var SB_URL='https://odlxydomlcjihlfxxbzi.supabase.co';
var SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kbHh5ZG9tbGNqaWhsZnh4YnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTk4OTksImV4cCI6MjExMTczNTg5OX0.p8IPwidCKRWeQwoAwaPp_l9BAIEONR_STMGyt4M7Cls';
var $=function(s,r){return (r||document).querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n){return Math.round(Number(n)||0).toLocaleString('en-US')}
function z2(n){return n<10?'0'+n:''+n}
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+z2(d.getMonth()+1)+'-'+z2(d.getDate())}
function hm(iso){var d=new Date(iso),h=d.getHours(),m=h>=12?'م':'ص';h=h%12||12;return h+':'+z2(d.getMinutes())+' '+m}
function dmy(iso){var d=new Date(iso);return z2(d.getDate())+'/'+z2(d.getMonth()+1)+'/'+d.getFullYear()}
function pname(x){return x==='cash'?'نقدي':x==='vodafone'?'فودافون كاش':'فيزا'}
function paySplit(o){var p=(o&&o.payment)||'cash',t=Number(o&&o.total)||0,m={cash:0,vodafone:0,visa:0};
 if(p==='split'){m.cash=Number(o.cash_amount)||0;m.visa=Number(o.visa_amount)||0;if(!(m.cash+m.visa)&&t>0)m.cash=t;return m}
 if(p==='cash'){var ca=(o.cash_amount==null?t:Number(o.cash_amount)||0),ch=Number(o.change_amount)||0;m.cash=Math.max(0,ca-ch);return m}
 m[p]=t;return m}
function payRefund(f,byId){var a=Number(f&&f.amount)||0,p=(f&&f.payment)||'cash',m={cash:0,vodafone:0,visa:0};
 if(p!=='split'){m[p]=(m[p]||0)+a;return m}
 var o=byId&&f.order_id?byId[f.order_id]:null,sp=o?paySplit(o):null,tot=sp?(sp.cash+sp.vodafone+sp.visa):0;
 if(!sp||!(tot>0)){m.cash=a;return m}
 var used=0;['cash','vodafone','visa'].forEach(function(k){var v=Math.round(a*sp[k]/tot);m[k]=v;used+=v});
 var d=a-used;if(d)m[['cash','vodafone','visa'].sort(function(x,y){return sp[y]-sp[x]})[0]]+=d;return m}
var C39={'0':'101001101101','1':'110100101011','2':'101100101011','3':'110110010101','4':'101001101011','5':'110100110101','6':'101100110101','7':'101001011011','8':'110100101101','9':'101100101101','A':'110101001011','B':'101101001011','C':'110110100101','D':'101011001011','E':'110101100101','F':'101101100101','G':'101010011011','H':'110101001101','I':'101101001101','J':'101011001101','K':'110101010011','L':'101101010011','M':'110110101001','N':'101011010011','O':'110101101001','P':'101101101001','Q':'101010110011','R':'110101011001','S':'101101011001','T':'101011011001','U':'110010101011','V':'100110101011','W':'110011010101','X':'100101101011','Y':'110010110101','Z':'100110110101','-':'100101011011','.':'110010101101',' ':'100110101101','$':'100100100101','/':'100100101001','+':'100101001001','%':'101001001001','*':'100101101101'};
function c39(v){var s='*'+String(v==null?'':v).replace(/[^0-9A-Za-z\-. $/+%]/g,'').toUpperCase()+'*',bits='',i;
 for(i=0;i<s.length;i++){bits+=(C39[s.charAt(i)]||C39['-'])+'0'}
 var x='';for(i=0;i<bits.length;i++){if(bits.charAt(i)==='1')x+='<rect x="'+i+'" y="0" width="1" height="40"/>'}
 return '<div class="bc"><svg viewBox="0 0 '+bits.length+' 40" preserveAspectRatio="none" role="img" aria-label="'+esc(v)+'">'+x+'</svg><span>'+esc(v)+'</span></div>'}
function ddmy(day){var p=String(day||'').split('-');return p.length===3&&p[0].length===4?z2(+p[2])+'/'+z2(+p[1])+'/'+p[0]:''}
function dparse(v){var m=String(v||'').trim().match(/^(\d{1,2})\s*[\/\-.\s]\s*(\d{1,2})\s*[\/\-.\s]\s*(\d{4})$/);if(!m)return '';var d=+m[1],mo=+m[2],y=+m[3],t;
 if(mo>12&&d<=12){t=d;d=mo;mo=t}
 if(d<1||d>31||mo<1||mo>12)return '';return y+'-'+z2(mo)+'-'+z2(d)}
function normPhone(p){var n=String(p||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^0-9]/g,'');if(n.length===12&&n.indexOf('20')===0)n='0'+n.slice(2);return n}
function uid(){if(g.crypto&&crypto.randomUUID)return crypto.randomUUID();var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=b[6]&15|64;b[8]=b[8]&63|128;var h=Array.prototype.map.call(b,function(x){return (x+256).toString(16).slice(1)}).join('');return h.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5')}
var PAL=['#111111','#b8452c','#2f5d50','#3b4a8c','#8a6d3b','#7a3b5e','#4a4a4a','#0f6b73'];
function catColor(c){var h=0;String(c).split('').forEach(function(ch){h=(h*31+ch.charCodeAt(0))>>>0});return PAL[h%PAL.length]}
var ERR={bad_login:'اسم المستخدم أو كلمة السر مش مظبوطين',too_many:'محاولات كتير غلط. جرّب تاني بعد ربع ساعة',unauthorized:'الجلسة خلصت، سجّل دخول تاني',bad_password:'كلمة السر الحالية غلط',bad_code:'كود الاسترجاع غلط',invalid:'في بيانات ناقصة أو غلط',exists:'الكود موجود بالفعل'};
function errMsg(e){var m=e&&e.code;return ERR[m]||(e&&e.offline?'مفيش اتصال بالإنترنت دلوقتي':'حصلت مشكلة، جرّب تاني')}
function rpc(name,args,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||8000);
 return fetch(SB_URL+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{}),cache:'no-store',signal:c.signal})
 .then(function(r){clearTimeout(t);return r.text().then(function(tx){var j=null;try{j=tx?JSON.parse(tx):null}catch(e){}
  if(!r.ok){var e=new Error('HTTP '+r.status);e.status=r.status;e.code=j&&j.message;throw e}return j})},function(e){clearTimeout(t);e.offline=true;throw e})}
/* مودال */
function modal(html,cls){var m=document.createElement('div');m.className='mask on';m.innerHTML='<div class="sheet '+(cls||'')+'">'+html+'</div>';document.body.appendChild(m);
 m.close=function(){m.remove()};return m}
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.classList.add('out')},2200);setTimeout(function(){d.remove()},2700)}
/* تسجيل الدخول */
var Auth={store:localStorage,key:'trend.tok',
 get:function(){try{return this.store.getItem(this.key)||''}catch(e){return ''}},
 set:function(t){try{this.store.setItem(this.key,t)}catch(e){}},
 clear:function(){try{this.store.removeItem(this.key)}catch(e){}},
 call:function(name,args,ms){var self=this;args=args||{};args.t=this.get();return rpc(name,args,ms).catch(function(e){if(e.code==='unauthorized')self.clear();throw e})},
 recoveryModal:function(code,done){var m=modal('<h2>كود الاسترجاع بتاعك</h2><p class="sub">لو نسيت كلمة السر ده الطريقة الوحيدة ترجع بيها للنظام. اكتبه أو صوّره واحتفظ بيه في مكان آمن. مش هيتعرض تاني.</p><div class="codebox" id="rcode" dir="ltr">'+esc(code)+'</div><div class="row2"><button class="btn sec" id="rcopy">نسخ الكود</button><button class="btn sec" id="rprint2">طباعة</button></div><label class="chk"><input type="checkbox" id="rsaved"> حفظت الكود في مكان آمن</label><button class="btn pri block" id="rdone" disabled>تمام، كمّل</button>','narrow');
  $('#rsaved',m).onchange=function(){$('#rdone',m).disabled=!this.checked};
  $('#rcopy',m).onclick=function(){try{navigator.clipboard.writeText(code);toast('اتنسخ الكود')}catch(e){toast('انسخه يدوي من الشاشة')}};
  $('#rprint2',m).onclick=function(){var w=window.open('','_blank','width=420,height=520');if(w){w.document.write('<html dir="rtl"><body style="font-family:sans-serif;padding:30px"><h3>كود الاسترجاع</h3><p style="font-size:30px;letter-spacing:3px;font-family:monospace" dir="ltr">'+esc(code)+'</p><p>احتفظ بالورقة في مكان آمن. الكود بيستخدم مرة واحدة.</p></body></html>');w.document.close();w.print()}};
  $('#rdone',m).onclick=function(){m.close();done&&done()}},
 forceChange:function(tok,done){var self=this;var m=modal('<h2>غيّر كلمة السر</h2><p class="sub">ده أول دخول على النسخة دي. اختار كلمة سر جديدة قبل ما تبدأ.</p><label>كلمة السر الجديدة<input id="fp1" type="password" autocomplete="new-password"></label><label>تأكيد كلمة السر<input id="fp2" type="password" autocomplete="new-password"></label><div class="err" id="fpe"></div><button class="btn pri block" id="fps">حفظ ومتابعة</button>','narrow');
  m.querySelector('#fps').onclick=function(){var a=m.querySelector('#fp1').value,b=m.querySelector('#fp2').value,e=m.querySelector('#fpe');if(a.length<4){e.textContent='٤ حروف على الأقل';return}if(a!==b){e.textContent='كلمتين السر مش زي بعض';return}
   var btn=this;btn.disabled=true;rpc('boutique_set_password',{t:tok,new_p:a}).then(function(){m.close();toast('اتغيرت كلمة السر');done()},function(er){btn.disabled=false;e.textContent=errMsg(er)})}},
 afterLogin:function(tok,done){var self=this;self.set(tok);
  rpc('boutique_login_info',{t:tok}).then(function(i){if(i&&i.must_change)return self.forceChange(tok,done);next()},function(){next()});
  function next(){
  rpc('boutique_has_recovery',{t:tok}).then(function(has){if(has)return done();return rpc('boutique_new_recovery',{t:tok,force:false}).then(function(code){self.recoveryModal(code,done)})}).catch(function(){done()})}},
 form:function(box,done){var self=this;
  function login(){box.innerHTML='<form class="lf" autocomplete="on"><label>اسم المستخدم<input id="lu" autocomplete="username" autocapitalize="off" required></label><label>كلمة السر<input id="lp" type="password" autocomplete="current-password" required></label><div class="err" id="le"></div><button class="btn pri block" id="lb">دخول</button><button type="button" class="lnk" id="lforgot">نسيت كلمة السر؟</button></form>';
   $('#lforgot',box).onclick=reset;
   $('form',box).onsubmit=function(ev){ev.preventDefault();var b=$('#lb',box);b.disabled=true;b.textContent='ثانية واحدة…';$('#le',box).textContent='';
    rpc('boutique_login',{u:$('#lu',box).value,p:$('#lp',box).value}).then(function(tok){self.afterLogin(tok,done)},function(e){b.disabled=false;b.textContent='دخول';$('#le',box).textContent=errMsg(e)})}}
  function reset(){box.innerHTML='<form class="lf"><p class="sub">اكتب كود الاسترجاع اللي خدته أول مرة دخلت فيها، وحط كلمة سر جديدة.</p><label>كود الاسترجاع<input id="rc" dir="ltr" placeholder="XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" required></label><label>اسم المستخدم (سيبه فاضي لو مش عايز تغيره)<input id="ru" autocapitalize="off"></label><label>كلمة السر الجديدة<input id="rp" type="password" autocomplete="new-password" required></label><div class="err" id="le"></div><button class="btn pri block" id="lb">تغيير كلمة السر</button><button type="button" class="lnk" id="lback">رجوع لتسجيل الدخول</button></form>';
   $('#lback',box).onclick=login;
   $('form',box).onsubmit=function(ev){ev.preventDefault();var b=$('#lb',box);b.disabled=true;$('#le',box).textContent='';
    rpc('boutique_reset',{code:$('#rc',box).value,new_u:$('#ru',box).value,new_p:$('#rp',box).value}).then(function(r){self.set(r.token);self.recoveryModal(r.code,done)},function(e){b.disabled=false;$('#le',box).textContent=errMsg(e)})}}
  login()},
 ensure:function(cb){var self=this;if(this.get())return cb();var m=modal('<h2>دخول المالك</h2><p class="sub">الخطوة دي للمالك بس.</p><div id="lbox"></div><button class="lnk" id="lx">إلغاء</button>','narrow');
  $('#lx',m).onclick=function(){m.close()};self.form($('#lbox',m),function(){m.close();cb()})}};
/* صور */
function pickImage(file,max,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*s),h=Math.round(im.height*s),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);cb(c.toDataURL('image/jpeg',0.8))};im.onerror=function(){toast('الصورة مش مقروءة')};im.src=r.result};r.readAsDataURL(file)}
/* إدارة الأصناف */
var ItemsUI={mount:function(box,opts){opts=opts||{};var items=[],cats=[],variants=[],bcPrefix='',self=this;
 function genBc(){return bcPrefix?bcPrefix+String(Date.now()).slice(-9):''}
 function load(){return rpc('boutique_get_items',{}).then(function(a){items=a||[];return Auth.call('boutique_get_costs',{}).then(function(c){items.forEach(function(i){i.cost=Number((c||{})[i.id])||0})},function(){}).then(function(){return Promise.all([rpc('boutique_categories_list',{}).catch(function(){return []}),rpc('boutique_variants_list',{}).catch(function(){return []})]).then(function(rr){cats=rr[0]||[];variants=rr[1]||[];return rpc('boutique_get_settings',{}).then(function(st){bcPrefix=(st&&st.barcode_prefix)||''},function(){})})}).then(function(){draw();opts.onChange&&opts.onChange(items)})},function(){if(!items.length)box.innerHTML='<div class="empty-note">مفيش اتصال دلوقتي</div>'})}
 function draw(){
  var totQ=0,totC=0;items.forEach(function(it){var c=Number(it.cost)||0;variants.forEach(function(v){if(v.item_id!==it.id)return;var q=Number(v.stock)||0;totQ+=q;totC+=q*c})});
  var head='<div class="ih"><div><b>'+items.length+'</b> صنف<span style="display:block;font-size:12px;color:#7a6a62;font-weight:700;margin-top:2px">'+fmt(totQ)+' قطعة في المخزون · تكلفة '+fmt(totC)+' ج.م</span></div><div class="row2" style="gap:8px"><button class="btn sec" id="xlsOut">تصدير Excel</button><button class="btn sec" id="xlsIn">استيراد Excel</button><button class="btn sec" id="catsBtn">الأقسام ('+cats.length+')</button><button class="btn pri" id="addI">+ صنف جديد</button><input type="file" id="xlsFile" accept=".xlsx" hidden></div></div><div class="xchips"><button class="chip" id="stSup">الموردين</button><button class="chip" id="stPur">المشتريات</button><button class="chip" id="stMov">حركة المخزون</button><button class="chip" id="stLow">مخزون قليل</button></div>';
  if(!items.length){box.innerHTML='<div class="welcome"><div class="wi"><svg viewBox="0 0 64 64"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg></div><h3>جاهز لأول صنف</h3><p>ضيف الأصناف بصورها وأسعارها، وتظهر في الكاشير وعلى موبايلك على طول.</p><button class="btn pri big" id="addI">ضيف أول صنف</button><button class="btn sec block" id="xlsIn" style="margin-top:10px">استيراد أصناف من Excel</button><input type="file" id="xlsFile" accept=".xlsx" hidden><div class="xchips" style="margin-top:12px"><button class="chip" id="stSup">الموردين</button><button class="chip" id="stPur">المشتريات</button><button class="chip" id="stMov">حركة المخزون</button><button class="chip" id="stLow">مخزون قليل</button></div></div>'}
  else box.innerHTML=head+'<div class="ilist">'+items.map(function(it){return '<div class="irow" data-i="'+esc(it.id)+'"><div class="ith">'+(it.img?'<img src="'+it.img+'" alt="">':'<span>'+esc((it.name||'').charAt(0))+'</span>')+'</div><div class="iin"><b>'+esc(it.name)+'</b><span><i class="dot" style="background:'+catColor(it.cat)+'"></i>'+esc(it.cat)+((it.sizes||[]).length?' · '+esc(it.sizes.join(' ')):'')+stockTxt(it)+'</span></div><div class="ipr">'+fmt(it.price)+'<small>ج.م</small></div><div class="iac"><button class="mini" data-e="'+esc(it.id)+'">تعديل</button><button class="mini dng" data-d="'+esc(it.id)+'">حذف</button></div></div>'}).join('')+'</div>';
  var a=$('#addI',box);if(a)a.onclick=function(){edit(null)};var cb=$('#catsBtn',box);if(cb)cb.onclick=function(){catsModal()};
  var xo=$('#xlsOut',box);if(xo)xo.onclick=expXls;var xi=$('#xlsIn',box),xf=$('#xlsFile',box);
  if(xi)xi.onclick=function(){if(xf)xf.click()};
  if(xf)xf.onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;if(!window.XLSXRead){toast('القراءة مش متاحة هنا');return}impXls(f)};
  function st(k){var b=box.querySelector('#'+k);if(!b||!window.StockUI)return;b.onclick=function(){if(k==='stSup')StockUI.suppliers();else if(k==='stPur')StockUI.purchases(items,variants);else if(k==='stMov')StockUI.moves();else StockUI.low(items,variants)}};
  ['stSup','stPur','stMov','stLow'].forEach(st);
  box.querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){edit(items.filter(function(i){return i.id===b.dataset.e})[0])}});
  box.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){del(items.filter(function(i){return i.id===b.dataset.d})[0])}})}
 function xlRows(){
  var head=['اسم الصنف','القسم','السعر','التكلفة','الباركود','تنبيه المخزون','المقاس','اللون','المخزون','سعر المقاس'];
  var rows=[head];
  items.forEach(function(it){
   var vs=varsOf(it.id),lk=Number(it.low_stock!=null?it.low_stock:3);
   if(!vs.length){rows.push([it.name,it.cat||'',Number(it.price)||0,Number(it.cost)||0,it.barcode||'',lk,'','','','']);return}
   vs.forEach(function(v){rows.push([it.name,it.cat||'',Number(it.price)||0,Number(it.cost)||0,it.barcode||'',lk,v.size||'',v.color||'',Number(v.stock)||0,(v.price==null||v.price==='')?'':Number(v.price)])});
  });
  return rows;
 }
 function expXls(){
  if(!items.length){toast('مفيش أصناف تتصدّر');return}
  if(!window.XLSXBuild){toast('التصدير مش متاح هنا');return}
  try{
   var blob=XLSXBuild(xlRows(),'الأصناف');
   var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='أصناف-'+dkey()+'.xlsx';
   document.body.appendChild(a);a.click();
   setTimeout(function(){URL.revokeObjectURL(a.href);if(a.parentNode)a.parentNode.removeChild(a)},2000);
   toast('اتنزّل ملف الأصناف ('+items.length+' صنف)');
  }catch(e){toast('التصدير فشل')}
 }
 function impXls(file){
  var b=box.querySelector('#xlsIn');if(b){b.disabled=true;b.textContent='بيقرأ…'}
  function done(msg){if(b){b.disabled=false;b.textContent='استيراد Excel'}toast(msg)}
  window.XLSXRead(file).then(function(rows){
   if(!rows||rows.length<2){done('الملف فاضي أو ناقص');return}
   var hdr=(rows[0]||[]).map(function(x){return String(x==null?'':x).trim()});
   function nrm(x){return String(x==null?'':x).replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim()}
   var KN={'اسم الصنف':'name','القسم':'cat','السعر':'price','التكلفة':'cost','الباركود':'bc','تنبيه المخزون':'lk','المقاس':'sz','اللون':'cl','المخزون':'st','سعر المقاس':'vp'};
   var C={name:-1,cat:-1,price:-1,cost:-1,bc:-1,lk:-1,sz:-1,cl:-1,st:-1,vp:-1},unknown=[];
   hdr.forEach(function(h,i){var k=KN[nrm(h)];if(k){if(C[k]<0)C[k]=i}else if(nrm(h))unknown.push(String(h).trim())});
   if(C.name<0){done('مفيش عمود «اسم الصنف». العناوين لازم تكون زي ملف التصدير بالظبط');return}
   var bad=unknown.filter(function(h){return /مخزون|كمي|سعر|تكلف/.test(nrm(h))});
   if(bad.length){done('عمود مش معروف: '+bad.join('، ')+' · استخدم ملف التصدير أو صحّح العنوان');return}
   var hasStock=C.st>=0,hasLk=C.lk>=0;
   var order=[],byName={};
   for(var r=1;r<rows.length;r++){
    var row=rows[r]||[],nm=String(row[C.name]==null?'':row[C.name]).trim();if(!nm)continue;
    if(!byName[nm]){byName[nm]={name:nm,rows:[]};order.push(byName[nm])}
    byName[nm].rows.push(row);
   }
   if(!order.length){done('مفيش أصناف في الملف');return}
   var saved=0,failed=0,chain=Promise.resolve();
   function cell(row,k){return (C[k]>=0&&row[C[k]]!=null)?String(row[C[k]]).trim():''}
   order.forEach(function(g){
    chain=chain.then(function(){
     var f=g.rows[0],price=parseFloat(cell(f,'price')),cost=parseFloat(cell(f,'cost')),lk=parseInt(cell(f,'lk')),bc=cell(f,'bc');
     var ex0=(bc?items.filter(function(i){return (i.barcode||'')===bc})[0]:null)||items.filter(function(i){return i.name===g.name})[0];
     if(!(price>=0))price=ex0?Number(ex0.price)||0:0;
     if(!(cost>=0))cost=ex0?Number(ex0.cost)||0:0;
     if(!(lk>=0))lk=ex0&&ex0.low_stock!=null?Number(ex0.low_stock)||3:3;
     var cat=cell(f,'cat')||'عام';
     var ex=(bc?items.filter(function(i){return (i.barcode||'')===bc})[0]:null)||items.filter(function(i){return i.name===g.name})[0];
     var rowsV=g.rows.map(function(row){
      var sz=cell(row,'sz'),cl=cell(row,'cl'),st=parseInt(cell(row,'st')),vp=cell(row,'vp'),pp=vp===''?'':parseFloat(vp);
      var cur=ex?variants.filter(function(x){return x.item_id===ex.id&&(x.size||'')===sz&&(x.color||'')===cl})[0]:null;
      if(!hasStock)st=cur?Number(cur.stock)||0:0;
      if(!(st>=0))st=cur?Number(cur.stock)||0:0;
      return {id:cur?cur.id:'',size:sz,color:cl,stock:st,price:(pp===''||isNaN(pp))?'':Math.max(0,pp)};
     });
     var sizes=[];rowsV.forEach(function(r){if(r.size&&sizes.indexOf(r.size)<0)sizes.push(r.size)});
     var iid=ex?ex.id:uid();
     var payload={id:iid,name:g.name,price:price,cost:cost,cat:cat,sizes:sizes,img:ex?(ex.img||''):'',barcode:bc||genBc(),low_stock:lk,
      variants:rowsV.map(function(r){return {id:r.id,size:r.size,color:r.color,stock:r.stock,price:r.price}})};
     return rpc('boutique_category_save',{p_id:'',p_name:cat}).catch(function(){}).then(function(){
      return Auth.call('boutique_item_save2',{it:payload});
     }).then(function(){
      return rpc('boutique_variants_list',{}).catch(function(){return []}).then(function(all){
       var jobs=[];
       rowsV.forEach(function(r){if(!r.id)return;var cur=(all||[]).filter(function(v){return v.id===r.id})[0];if(!cur)return;var d=(Number(r.stock)||0)-(Number(cur.stock)||0);
        if(d!==0)jobs.push(Auth.call('boutique_stock_move',{p:{variant_id:r.id,delta:d,reason:'استيراد',device:'owner'}}).catch(function(){}))});
       return Promise.all(jobs);
      }).catch(function(){});
     }).then(function(){saved++},function(){failed++});
    });
   });
   chain.then(function(){load();done(failed?('اتحفظ '+saved+' وفشل '+failed+' صنف'):('اتحفظ '+saved+' صنف من الملف'))});
  },function(e){done('الملف مش مقروء، جرّب ملف Excel تاني')});
 }
 function del(it){var m=modal('<h2>حذف الصنف</h2><p class="sub">هيتشال «'+esc(it.name)+'» من الكاشير. الفواتير القديمة مش هتتأثر.</p><div class="row2"><button class="btn sec" id="dn">رجوع</button><button class="btn dng" id="dy">احذف</button></div>','narrow');
  $('#dn',m).onclick=m.close;$('#dy',m).onclick=function(){Auth.call('boutique_delete_item',{iid:it.id}).then(function(){m.close();load();toast('اتحذف الصنف')},function(e){m.close();fail(e)})}}
 function fail(e){if(e.code==='unauthorized'){toast(errMsg(e));opts.onAuthLost&&opts.onAuthLost()}else toast(errMsg(e))}
 function varsOf(id){return variants.filter(function(v){return v.item_id===id})}
 function stockTxt(it){var vs=varsOf(it.id);if(!vs.length)return '';var n=0;vs.forEach(function(v){n+=Number(v.stock)||0});return ' · مخزون '+n+' · '+vs.length+' مقاس'}
 function edit(it){var img=it?it.img:'',rows=(it?varsOf(it.id):[]).map(function(v){return {id:v.id,size:v.size||'',color:v.color||'',stock:Number(v.stock)||0,price:(v.price==null?'':Number(v.price))}});
  var catNames=[];items.forEach(function(i){if(catNames.indexOf(i.cat)<0)catNames.push(i.cat)});
  var m=modal('<h2>'+(it?'تعديل صنف':'صنف جديد')+'</h2><div class="ed"><div class="ph" id="ph">'+(img?'<img src="'+img+'" alt="">':'<span>+<br>صورة الصنف</span>')+'<input type="file" id="pf" accept="image/*"></div><div class="ef"><label>اسم الصنف<input id="in" value="'+esc(it?it.name:'')+'" placeholder="مثلًا: قميص كتان أبيض"></label><div class="two3"><label>السعر (ج.م)<input id="ip" type="number" min="0" inputmode="decimal" value="'+(it?it.price:'')+'"></label><label>التكلفة (ج.م)<input id="ik" type="number" min="0" inputmode="decimal" value="'+(it&&it.cost?it.cost:'')+'" placeholder="للأرباح بس"></label><label>القسم<select id="ic">'+catNames.map(function(c){return '<option value="'+esc(c)+'"'+(it&&it.cat===c?' selected':'')+'>'+esc(c)+'</option>'}).join('')+((it&&it.cat&&catNames.indexOf(it.cat)<0)?'<option value="'+esc(it.cat)+'" selected>'+esc(it.cat)+'</option>':'')+'<option value="__new">+ قسم جديد</option></select></label></div><label id="icnw" style="display:none">اسم القسم الجديد<input id="icn" placeholder="مثلًا: جاكيتات"></label><div class="two"><label>الباركود (اختياري)<input id="ib" dir="ltr" inputmode="numeric" value="'+(it&&it.barcode?esc(it.barcode):'')+'" placeholder="امسح الباركود أو اكتبه"></label><label>تنبيه المخزون القليل عند<input id="ilk" type="number" min="0" inputmode="numeric" value="'+(it&&it.low_stock!=null?it.low_stock:3)+'"></label></div><div class="vbox"><b>المقاسات والألوان والمخزون</b><p class="sub">كل سطر مقاس ولون بمخزونه وسعره. لو سبت السعر فاضي، الكاشير يبيع بسعر الصنف.</p><div class="two3"><label>المقاسات<input id="is" dir="ltr" value="'+esc(it?(it.sizes||[]).join(' '):'')+'" placeholder="S M L XL"></label><label>الألوان<input id="icl" dir="ltr" value="'+esc(rows.map(function(r){return r.color}).filter(function(c,i,a){return c&&a.indexOf(c)===i}).join(' '))+'" placeholder="أسود بيج أبيض"></label><label>&nbsp;<button type="button" class="btn sec" id="igen">جهّز الأسطر</button></label></div><div class="qs"><button type="button" class="chip" data-s="S M L XL">ملابس</button><button type="button" class="chip" data-s="39 40 41 42 43 44">أحذية</button><button type="button" class="chip" data-s="">من غير مقاسات</button></div><div id="vrows"></div><button type="button" class="mini" id="vadd">+ سطر جديد</button></div></div></div><div class="err" id="ee"></div><div class="row2"><button class="btn sec" id="ec">إلغاء</button><button class="btn pri" id="es">حفظ</button></div>');
  function rewire(){$('#pf',m).onchange=function(){if(this.files[0])pickImage(this.files[0],480,function(d){img=d;$('#ph',m).innerHTML='<img src="'+d+'" alt=""><input type="file" id="pf" accept="image/*">';rewire()})}}
  rewire();
  function drawRows(){var t=$('#vrows',m);t.innerHTML=rows.length?rows.map(function(r,i){return '<div class="vrow" data-i="'+i+'"><input class="vs" dir="ltr" value="'+esc(r.size)+'" placeholder="مقاس"><input class="vc" value="'+esc(r.color)+'" placeholder="لون"><input class="vq" type="number" min="0" inputmode="numeric" value="'+r.stock+'" placeholder="مخزون"><input class="vp" type="number" min="0" inputmode="decimal" value="'+(r.price===''?'':r.price)+'" placeholder="سعر"><button type="button" class="mini dng" data-rm="'+i+'">×</button></div>'}).join(''):'<div class="empty-note">لسه مفيش مقاسات. اكتب المقاسات والألوان واضغط «جهّز الأسطر».</div>';
   t.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){rows.splice(+b.dataset.rm,1);drawRows()}});
   t.querySelectorAll('.vrow').forEach(function(row){var i=+row.dataset.i;row.querySelector('.vs').oninput=function(){rows[i].size=this.value};row.querySelector('.vc').oninput=function(){rows[i].color=this.value};row.querySelector('.vq').oninput=function(){rows[i].stock=Math.max(0,parseInt(this.value)||0)};row.querySelector('.vp').oninput=function(){rows[i].price=this.value===''?'':Math.max(0,parseFloat(this.value)||0)}})}
  drawRows();
  $('#vadd',m).onclick=function(){rows.push({id:null,size:'',color:'',stock:0,price:''});drawRows()};
  $('#igen',m).onclick=function(){var ss=$('#is',m).value.trim().split(/[\s,،]+/).filter(Boolean),cs=$('#icl',m).value.trim().split(/[\s,،]+/).filter(Boolean);
   if(!ss.length&&!cs.length){toast('اكتب المقاسات أو الألوان الأول');return}
   if(!cs.length)cs=[''];
   if(!ss.length)ss=[''];
   var out=[];ss.forEach(function(sz){cs.forEach(function(cl){var old=rows.filter(function(r){return (r.size||'')===sz&&(r.color||'')===cl})[0];out.push(old||{id:null,size:sz,color:cl,stock:0,price:''})})});
   rows=out;drawRows()};
  m.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){$('#is',m).value=b.dataset.s}});
  $('#ic',m).onchange=function(){var w=$('#icnw',m);if(w)w.style.display=this.value==='__new'?'':'none'};
  $('#ec',m).onclick=m.close;
  $('#es',m).onclick=function(){var n=$('#in',m).value.trim(),p=parseFloat($('#ip',m).value),sel=$('#ic',m).value,c=(sel==='__new'?($('#icn',m).value||'').trim():sel);
   if(!n||!(p>=0)||!c){$('#ee',m).textContent='اكتب الاسم والسعر والقسم';return}
   var clean=rows.filter(function(r){return (r.size||'')!==''||(r.color||'')!==''});
   var sizes=[];clean.forEach(function(r){if(r.size&&sizes.indexOf(r.size)<0)sizes.push(r.size)});
   var b=this;b.disabled=true;b.textContent='بيتحفظ…';
   var iid=it?it.id:uid();
   var payload={id:iid,name:n,price:p,cost:Math.max(0,parseFloat($('#ik',m).value)||0),cat:c,sizes:sizes,img:img||'',barcode:($('#ib',m).value||'').trim(),low_stock:Math.max(0,parseInt($('#ilk',m).value)||3),
    variants:clean.map(function(r){return {id:r.id||'',size:r.size||'',color:r.color||'',stock:r.stock||0,price:(r.price===''||r.price==null)?'':r.price}})};
   var pre=(sel==='__new')?rpc('boutique_category_save',{p_id:'',p_name:c}):Promise.resolve();
   pre.then(function(){return Auth.call('boutique_item_save2',{it:payload})}).then(function(){
    return rpc('boutique_variants_list',{}).then(function(all){var now=(all||[]).filter(function(v){return v.item_id===iid}),jobs=[];
     clean.forEach(function(r){if(!r.id)return;var cur=now.filter(function(v){return v.id===r.id})[0];if(!cur)return;var d=(Number(r.stock)||0)-(Number(cur.stock)||0);
      if(d!==0)jobs.push(Auth.call('boutique_stock_move',{p:{variant_id:r.id,delta:d,reason:'جرد',device:'owner'}}).catch(function(){}))});
     return Promise.all(jobs)}).catch(function(){})}).then(function(){m.close();load();toast('اتحفظ الصنف')},function(e){b.disabled=false;b.textContent='حفظ';if(e.code==='unauthorized'){m.close();fail(e)}else $('#ee',m).textContent=errMsg(e)})}}
  function catsModal(){
  var m=modal('<h2>الأقسام</h2><p class="sub">اللي بتضيفه هنا بيظهر في الكاشير وفي فورم الصنف.</p><div id="cl2"></div><div class="cnew"><b>قسم جديد</b><div class="two"><input id="cnw" placeholder="مثلًا: جاكيتات"><button class="btn pri" id="cadd">إضافة</button></div></div><button class="btn sec block" id="cclose" style="margin-top:12px">تمام</button>','narrow');
  $('#cclose',m).onclick=function(){m.close();load()};
  function drawList(){var t=$('#cl2',m);if(!cats.length){t.innerHTML='<div class="empty-note">لسه مفيش أقسام. اكتب اسم القسم تحت واضغط إضافة.</div>';return}
   t.innerHTML=cats.map(function(c){var n=items.filter(function(i){return i.cat===c.name}).length;return '<div class="irow"><div class="iin"><b>'+esc(c.name)+'</b><span>'+n+' صنف</span></div><div class="iac"><button class="mini" data-r="'+esc(c.id)+'">تعديل</button><button class="mini dng" data-x="'+esc(c.id)+'"'+(n?' disabled':'')+'>حذف</button></div></div>'}).join('');
   t.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){var c=cats.filter(function(x){return x.id===b.dataset.r})[0];if(!c)return;var nm=prompt('اسم القسم',c.name);if(nm===null)return;nm=nm.trim();if(!nm)return;
    rpc('boutique_category_save',{p_id:c.id,p_name:nm}).then(function(){toast('اتحفظ القسم');load().then(drawList)},function(e){toast(errMsg(e))})}});
   t.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){if(!confirm('تحذف القسم ده؟'))return;
    rpc('boutique_category_delete',{p_id:b.dataset.x}).then(function(){toast('اتحذف القسم');load().then(drawList)},function(e){toast(errMsg(e))})}})}
  $('#cadd',m).onclick=function(){var v=$('#cnw',m).value.trim();if(!v){toast('اكتب اسم القسم');return}
   rpc('boutique_category_save',{p_id:'',p_name:v}).then(function(){toast('اتضاف القسم');$('#cnw',m).value='';load().then(drawList)},function(e){toast(errMsg(e))})};
  drawList()}
 load();return {reload:load,add:function(){edit(null)}}}};
g.TC={ddmy:ddmy,dparse:dparse,c39:c39,paySplit:paySplit,payRefund:payRefund,normPhone:normPhone,$:$,esc:esc,fmt:fmt,z2:z2,dkey:dkey,hm:hm,dmy:dmy,pname:pname,uid:uid,catColor:catColor,rpc:rpc,errMsg:errMsg,modal:modal,toast:toast,Auth:Auth,ItemsUI:ItemsUI,pickImage:pickImage,SB_URL:SB_URL,shopName:String((g.BOUTIQUE_CONFIG&&g.BOUTIQUE_CONFIG.name)||'')};
})(window);
