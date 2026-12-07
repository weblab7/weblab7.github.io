(function(){'use strict';
var T=TC,$=function(s){return document.querySelector(s)},esc=T.esc,fmt=T.fmt,A=T.Auth;
A.store=localStorage;A.key='trend.otok';
var DK='trend.dash.v2';
var orders=[],custs=[],items=[],ver='',settings={name:'',logo:''},cq='',csort='recent',poll=null,itemsH=null,rng='today',day='',hq='',okNet=true;
function rd(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
var HANGER='<svg viewBox="0 0 64 64" width="22" height="22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg>';
function show(login){$('#login').hidden=!login;$('#app').hidden=login}
function showLogin(){stop();show(true);A.form($('#lbox'),start)}
function stop(){if(poll){clearInterval(poll);poll=null}}
function start(){show(false);loadSettings();itemsH=null;mountItems();load();stop();poll=setInterval(load,4000);drawAll()}
function brand(){$('#oname').textContent=settings.name||'لوحة المالك';$('#omk').innerHTML=settings.logo?'<img src="'+settings.logo+'" alt="">':(settings.name?esc(settings.name.charAt(0)):HANGER)}
function loadSettings(){T.rpc('boutique_get_settings',{}).then(function(s){settings=s||settings;brand();if(curTab==='acct'&&!document.querySelector('#tab-acct #cf'))drawAcct(true)},function(){})}
function setLive(ok){okNet=ok;$('#live').className='live'+(ok?'':' off');$('#liveT').textContent=ok?'مباشر':'بدون إنترنت · آخر بيانات محفوظة'}
function load(){A.call('boutique_dash',{},8000).then(function(r){setLive(true);orders=r.orders||[];custs=r.customers||[];localStorage.setItem(DK,JSON.stringify(r));
  if(r.version!==ver){var first=ver==='';ver=r.version;T.rpc('boutique_get_items',{}).then(function(a){items=a||[];drawAll()});loadSettings()}
  drawAll()},function(e){if(e.code==='unauthorized'){showLogin();return}setLive(false)})}
var cached=rd(DK,null);if(cached){orders=cached.orders||[];custs=cached.customers||[]}
function mountItems(){var b=$('#itemsBox');itemsH=T.ItemsUI.mount(b,{onChange:function(a){items=a},onAuthLost:showLogin})}
/* حسابات */
function dayOrders(k){return orders.filter(function(o){return o.day===k})}
function sum(a){var s=0;a.forEach(function(o){s+=Number(o.total)});return s}
function yKey(){var d=new Date();d.setDate(d.getDate()-1);return T.dkey(d)}
function itemById(id){return items.filter(function(i){return i.id===id})[0]}
function best(a){var m={};a.forEach(function(o){(o.lines||[]).forEach(function(l){var k=l.id||l.name;if(!m[k])m[k]={id:l.id,name:l.name,q:0,r:0};m[k].q+=l.qty;m[k].r+=l.qty*l.price})});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.q-a.q||b.r-a.r}).slice(0,5)}
function drawToday(){var a=dayOrders(T.dkey()),s=sum(a),n=a.length,y=sum(dayOrders(yKey()));
 var dl='';if(y>0&&n){var p=Math.round((s-y)/y*100);dl='<span class="dl'+(p<0?' dn':'')+'">'+(p>=0?'▲ ':'▼ ')+Math.abs(p)+'٪</span><span>عن امبارح</span>'}else dl='<span>'+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</span>';
 var hrs=[];for(var h=0;h<24;h++)hrs.push(0);a.forEach(function(o){hrs[new Date(o.created_at).getHours()]+=Number(o.total)});var mx=Math.max.apply(null,hrs)||1;
 var pay={cash:0,vodafone:0,visa:0};a.forEach(function(o){pay[o.payment]=(pay[o.payment]||0)+Number(o.total)});
 var C={cash:'#3b2d28',vodafone:'#a8794a',visa:'#dcc39a'};
 var bs=best(a),bm=bs.length?bs[0].q:1;
 var h='<div class="hero"><span>مبيعات النهاردة</span><div class="hv"><b>'+fmt(s)+'</b><i>ج.م</i></div><div class="hs">'+dl+'</div><div class="hours">'+hrs.map(function(v){return '<i class="'+(v?'on':'')+'" style="height:'+Math.max(4,Math.round(v/mx*100))+'%"></i>'}).join('')+'</div><div class="hl"><span>12ص</span><span>6ص</span><span>12م</span><span>6م</span><span>11م</span></div></div>'+
 '<div class="stats"><div class="st"><span>عدد الفواتير</span><b>'+n+'</b></div><div class="st"><span>متوسط الفاتورة</span><b>'+fmt(n?s/n:0)+'</b> <small>ج.م</small></div></div>';
 if(!n)h+='<div class="sec"><div class="emptyc"><b>لسه مفيش مبيعات النهاردة</b>أول فاتورة هتتسجل في الكاشير هتظهر هنا لوحدها، من غير ما تحدّث الصفحة.</div></div>';
 else h+='<div class="sec"><div class="bh"><h2>طرق الدفع</h2><span>النهاردة</span></div><div class="pbar">'+['cash','vodafone','visa'].map(function(k){return '<i style="width:'+(pay[k]/s*100)+'%;background:'+C[k]+'"></i>'}).join('')+'</div><div class="pleg">'+['cash','vodafone','visa'].map(function(k){return '<div><span><i style="background:'+C[k]+'"></i>'+T.pname(k)+'</span><b>'+fmt(pay[k])+'</b></div>'}).join('')+'</div></div>'+
 '<div class="sec"><div class="bh"><h2>الأكثر مبيعًا</h2><span>النهاردة</span></div>'+bs.map(function(b){var it=itemById(b.id);return '<div class="bs"><div class="th">'+(it&&it.img?'<img src="'+it.img+'" alt="">':esc((b.name||'').charAt(0)))+'</div><div><div class="n">'+esc(b.name)+'</div><div class="mb"><i style="width:'+(b.q/bm*100)+'%"></i></div></div><div class="q">'+b.q+'<small>'+fmt(b.r)+' ج.م</small></div></div>'}).join('')+'</div>';
 $('#tab-today').innerHTML=h}
function inRange(o){var t=T.dkey();if(day)return o.day===day;if(rng==='today')return o.day===t;if(rng==='yest')return o.day===yKey();if(rng==='7'){var d=new Date();d.setDate(d.getDate()-6);return o.day>=T.dkey(d)}return true}
function histHtml(){var f=orders.filter(inRange);if(hq){var qq=hq.trim();f=f.filter(function(o){return String(o.order_no)===qq.replace('#','')||(o.lines||[]).some(function(l){return (l.name||'').indexOf(qq)>-1})})}
 var by={},ks=[];f.forEach(function(o){if(!by[o.day]){by[o.day]=[];ks.push(o.day)}by[o.day].push(o)});
 if(!f.length)return '<div class="emptyc"><b>'+(orders.length?'مفيش فواتير بالفلتر ده':'مفيش فواتير لسه')+'</b>'+(orders.length?'جرّب يوم تاني أو اسم صنف مختلف.':'الفواتير اللي بتتسجل في الكاشير هتتسجل هنا بالتاريخ والوقت.')+'</div>';
 return ks.map(function(k){var a=by[k],d=new Date(a[0].created_at);return '<div class="dh"><b>'+d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</b><span>'+a.length+' فاتورة · '+fmt(sum(a))+' ج.م</span></div>'+a.map(function(o){return '<div class="oc"><div class="t"><b>#'+o.order_no+' · '+T.hm(o.created_at)+'</b><span class="tt">'+fmt(o.total)+' <small>ج.م</small></span></div><div class="ls">'+(o.lines||[]).map(function(l){return '<div class="l"><span>'+esc(l.name)+(l.size?' <em>('+esc(l.size)+')</em>':'')+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'</div><div class="f"><span class="tag '+o.payment+'">'+T.pname(o.payment)+'</span>'+(Number(o.discount)?'<span>خصم '+fmt(o.discount)+' ج.م</span>':'')+'</div></div>'}).join('')}).join('')}
function drawHist(keep){var t=$('#tab-hist');
 if(!keep||!$('#hist')){t.innerHTML='<div class="sec" style="margin-top:0"><div class="bh"><h2>سجل الفواتير</h2><span id="hc"></span></div><div class="rng" id="rng">'+[['today','النهاردة'],['yest','أمس'],['7','آخر ٧ أيام'],['all','الكل']].map(function(r){return '<button class="chip'+(rng===r[0]&&!day?' on':'')+'" data-r="'+r[0]+'">'+r[1]+'</button>'}).join('')+'</div><div class="frow"><input type="date" id="day" value="'+day+'"><input type="search" id="hq" placeholder="ابحث باسم الصنف" value="'+esc(hq)+'"></div><div id="hist"></div></div>';
  $('#rng').onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;rng=b.dataset.r;day='';drawHist()};
  $('#day').onchange=function(){day=this.value;drawHist()};
  $('#hq').oninput=function(){hq=this.value;drawHist(true)}}
 $('#hist').innerHTML=histHtml();$('#hc').textContent=orders.filter(inRange).length+' فاتورة'}
var curTab='today';
function drawAcct(force){var t=$('#tab-acct');if(t.querySelector('#cf')&&!force)return;
 t.innerHTML='<div class="sec ac" style="margin-top:0"><h3>بيانات المحل</h3><div class="lg"><div class="lgp" id="lgp">'+(settings.logo?'<img src="'+settings.logo+'" alt="">':'لوجو')+'<input type="file" id="lgf" accept="image/*"></div><label style="flex:1;margin:0">اسم المحل<input id="sn" value="'+esc(settings.name)+'" placeholder="اكتب اسم المحل"></label></div><button class="btn pri block" id="ssave">حفظ</button><div class="ok" id="sok"></div></div>'+
 '<div class="sec ac"><h3>تغيير اسم المستخدم وكلمة السر</h3><form id="cf"><label>كلمة السر الحالية<input id="cp" type="password" autocomplete="current-password" required></label><label>اسم مستخدم جديد (اختياري)<input id="cu" autocapitalize="off"></label><label>كلمة سر جديدة (اختياري)<input id="np" type="password" autocomplete="new-password"></label><div class="err" id="ce"></div><button class="btn pri block">حفظ التغيير</button></form></div>'+
 '<div class="sec ac"><h3>كود الاسترجاع</h3><p class="sub">لو نسيت كلمة السر بتدخل بالكود. عمل كود جديد بيلغي القديم.</p><button class="btn sec block" id="newrc">عمل كود استرجاع جديد</button></div>'+
 '<div class="sec ac"><button class="btn sec block" id="logout">تسجيل الخروج</button></div>';
 var logo=settings.logo;
 $('#lgf').onchange=function(){if(this.files[0])T.pickImage(this.files[0],240,function(d){logo=d;$('#lgp').innerHTML='<img src="'+d+'" alt="">'})};
 $('#ssave').onclick=function(){A.call('boutique_set_settings',{nm:$('#sn').value,lg:logo||''}).then(function(){settings={name:$('#sn').value.trim(),logo:logo||''};brand();$('#sok').textContent='اتحفظ';ver=''},function(e){$('#sok').textContent=T.errMsg(e);if(e.code==='unauthorized')showLogin()})};
 $('#cf').onsubmit=function(ev){ev.preventDefault();var np=$('#np').value,nu=$('#cu').value;if(!np&&!nu.trim()){$('#ce').textContent='اكتب اسم مستخدم أو كلمة سر جديدة';return}
  A.call('boutique_change',{cur_p:$('#cp').value,new_u:nu,new_p:np}).then(function(code){$('#cf').reset();$('#ce').textContent='';T.toast('اتغيرت بيانات الدخول');if(code)A.recoveryModal(code)},function(e){$('#ce').textContent=T.errMsg(e);if(e.code==='unauthorized')showLogin()})};
 $('#newrc').onclick=function(){A.call('boutique_new_recovery',{force:true}).then(function(c){A.recoveryModal(c)},function(e){T.toast(T.errMsg(e))})};
 $('#logout').onclick=function(){var tok=A.get();A.clear();localStorage.removeItem(DK);orders=[];custs=[];items=[];ver='';T.rpc('boutique_logout',{t:tok}).catch(function(){});if('caches' in window)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});showLogin()}}
function custStats(){var m={};custs.forEach(function(c){m[c.phone]={phone:c.phone,name:c.name,n:0,spent:0,last:'',orders:[]}});
 orders.forEach(function(o){var p=o.customer_phone;if(!p)return;if(!m[p])m[p]={phone:p,name:o.customer_name||p,n:0,spent:0,last:'',orders:[]};var c=m[p];c.n++;c.spent+=Number(o.total);c.orders.push(o);if(!c.last||o.created_at>c.last)c.last=o.created_at});
 return Object.keys(m).map(function(k){return m[k]})}
function lastTxt(iso){if(!iso)return 'لسه ماشترى';var d=Math.round((new Date(T.dkey()+'T00:00:00')-new Date(T.dkey(new Date(iso))+'T00:00:00'))/864e5);return d<=0?'النهاردة':d===1?'امبارح':'من '+d+' يوم'}
function custForm(c,done){var m=T.modal('<h2>'+(c?'تعديل العميل':'عميل جديد')+'</h2><label>الاسم<input id="cn" value="'+esc(c?c.name:'')+'"></label><label>رقم الموبايل<input id="cph" type="tel" dir="ltr" inputmode="tel" value="'+esc(c?c.phone:'')+'"'+(c?' disabled':'')+'></label><div class="err" id="cerr"></div><div class="row2"><button class="btn sec" id="cc">إلغاء</button><button class="btn pri" id="cs">حفظ</button></div>','narrow');
 $('#cc').onclick=m.close;$('#cs').onclick=function(){var n=$('#cn').value.trim(),p=T.normPhone($('#cph').value);if(!n||p.length<7||p.length>15){$('#cerr').textContent='اكتب الاسم ورقم موبايل مظبوط';return}
  A.call('boutique_save_customer',{ph:p,nm:n}).then(function(){m.close();T.toast('اتحفظ العميل');load();done&&done()},function(e){$('#cerr').textContent=T.errMsg(e);if(e.code==='unauthorized'){m.close();showLogin()}})}}
function custDetail(ph){var c=custStats().filter(function(x){return x.phone===ph})[0];if(!c)return;
 var m=T.modal('<div class="cd"><span class="av big">'+esc((c.name||'؟').charAt(0))+'</span><h2>'+esc(c.name)+'</h2><a class="tel" dir="ltr" href="tel:'+esc(c.phone)+'">'+esc(c.phone)+'</a></div><div class="cs3"><div><span>مشتريات</span><b>'+c.n+'</b></div><div><span>إجمالي الصرف</span><b>'+fmt(c.spent)+'</b></div><div><span>آخر زيارة</span><b class="sm">'+lastTxt(c.last)+'</b></div></div><div class="bh"><h2>سجل مشترياته</h2></div><div class="chist">'+(c.orders.length?c.orders.map(function(o){return '<div class="oc"><div class="t"><b>#'+o.order_no+' · '+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+'</b><span class="tt">'+fmt(o.total)+' <small>ج.م</small></span></div><div class="ls">'+(o.lines||[]).map(function(l){return '<div class="l"><span>'+esc(l.name)+(l.size?' <em>('+esc(l.size)+')</em>':'')+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'</div><div class="f"><span class="tag '+o.payment+'">'+T.pname(o.payment)+'</span></div></div>'}).join(''):'<div class="emptyc"><b>لسه مفيش مشتريات</b>أول فاتورة تتربط بالعميل ده هتظهر هنا.</div>')+'</div><div class="row2"><button class="btn sec" id="ced">تعديل الاسم</button><button class="btn sec" id="cdel" style="color:var(--bad)">حذف العميل</button></div><button class="lnk" id="cclose">إغلاق</button>');
 $('#cclose').onclick=m.close;$('#ced').onclick=function(){m.close();custForm(c)};
 $('#cdel').onclick=function(){if(!confirm('تحذف العميل ده من القايمة؟ فواتيره القديمة هتفضل في السجل.'))return;A.call('boutique_delete_customer',{ph:c.phone}).then(function(){m.close();T.toast('اتحذف العميل');load()},function(e){T.toast(T.errMsg(e))})}}
function drawCust(){var t=$('#tab-cust'),all=custStats();
 if(!all.length){t.innerHTML='<div class="welcome"><div class="wi"><svg viewBox="0 0 64 64"><circle cx="24" cy="22" r="9"/><path d="M6 52c0-10 8-15 18-15s18 5 18 15M44 14a9 9 0 010 17M50 38c6 2 9 7 9 14"/></svg></div><h3>جاهز لأول عميل</h3><p>سجّل عملاءك باسمهم ورقمهم، وهتشوف كل واحد صرف كام وجه كام مرة.</p><button class="btn pri big" id="addC">ضيف أول عميل</button></div>';$('#addC').onclick=function(){custForm(null)};return}
 if(!$('#clist')){t.innerHTML='<div class="sec" style="margin-top:0"><div class="bh"><h2>العملاء</h2><button class="btn pri sm" id="addC">+ عميل جديد</button></div><div class="cstat" id="cstat"></div><input type="search" id="cqi" placeholder="ابحث بالاسم أو الرقم" value="'+esc(cq)+'"><div class="rng" id="csrt"><button class="chip on" data-s="recent">الأحدث زيارة</button><button class="chip" data-s="spent">الأكتر صرفًا</button></div><div id="clist"></div></div>';
  $('#addC').onclick=function(){custForm(null)};$('#cqi').oninput=function(){cq=this.value;drawCust()};
  $('#csrt').onclick=function(e){var b=e.target.closest('[data-s]');if(!b)return;csort=b.dataset.s;this.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x===b)});drawCust()};
  $('#clist').onclick=function(e){var b=e.target.closest('[data-ph]');if(b)custDetail(b.dataset.ph)}}
 var tot=0;all.forEach(function(c){tot+=c.spent});$('#cstat').innerHTML='<div><span>عدد العملاء</span><b>'+all.length+'</b></div><div><span>إجمالي مشترياتهم</span><b>'+fmt(tot)+' <small>ج.م</small></b></div>';
 var n=T.normPhone(cq),f=all.filter(function(c){return !cq||c.name.indexOf(cq)>-1||(n.length>2&&c.phone.indexOf(n)>-1)});
 f.sort(function(a,b){return csort==='spent'?b.spent-a.spent:(b.last||'').localeCompare(a.last||'')});
 $('#clist').innerHTML=f.map(function(c){return '<button class="cc" data-ph="'+esc(c.phone)+'"><span class="av">'+esc((c.name||'؟').charAt(0))+'</span><div class="ci"><b>'+esc(c.name)+'</b><small dir="ltr">'+esc(c.phone)+'</small><em>'+c.n+' مشتريات · '+lastTxt(c.last)+'</em></div><div class="cm">'+fmt(c.spent)+'<small>ج.م</small></div></button>'}).join('')||'<div class="emptyc"><b>مفيش عميل بالاسم ده</b></div>'}
function drawAll(){brand();drawToday();if(curTab==='hist')drawHist(true);if(curTab==='cust')drawCust()}
document.querySelector('.tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;curTab=b.dataset.t;document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x.id==='tab-'+curTab)});if(curTab==='hist')drawHist();if(curTab==='cust')drawCust();if(curTab==='acct')drawAcct();window.scrollTo(0,0)};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});
if(A.get())start();else showLogin();
})();
