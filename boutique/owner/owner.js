(function(){'use strict';
var T=TC,$=function(s){return document.querySelector(s)},esc=T.esc,fmt=T.fmt,A=T.Auth;
var EMB=/[?&]embed=1/.test(location.search);
if(EMB){A.store=localStorage;A.key='trend.tok';document.body.classList.add('emb')}else{A.store=localStorage;A.key='trend.otok'}
var DK='trend.dash.v2',exs=[];
var perms={profit:true,cancel:true,del:true,price:true},costs=rd('trend.costs.v1',{}),orders=[],refunds=[],shifts=[],exps=[],custs=[],items=[],ver='',settings={name:T.shopName,logo:''},cq='',csort='recent',poll=null,itemsH=null,rng='today',day='',hq='',okNet=true;
function rd(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
var HANGER='<svg viewBox="0 0 64 64" width="22" height="22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14a6 6 0 116 6c0 3-6 4-6 9v2M8 46l24-17 24 17a3 3 0 01-2 6H10a3 3 0 01-2-6z"/></svg>';
function show(login){$('#login').hidden=!login;$('#app').hidden=login}
function showLogin(){stop();show(true);A.form($('#lbox'),start)}
function stop(){if(poll){clearInterval(poll);poll=null}}
function start(){show(false);loadSettings();loadPerms();setTimeout(fitNav,300);setTimeout(fitNav,1200);itemsH=null;mountItems();load();stop();poll=setInterval(load,4000);drawAll()}
function brand(){$('#oname').textContent=settings.name||'لوحة المالك';$('#omk').innerHTML=settings.logo?'<img src="'+settings.logo+'" alt="">':(settings.name?esc(settings.name.charAt(0)):HANGER)}
function loadSettings(){T.rpc('boutique_get_settings',{}).then(function(s){settings=s||settings;settings.name=settings.name||T.shopName;settings.currency=settings.currency||'ج.م';if(settings.name)T.shopName=settings.name;brand();if(curTab==='acct'&&!document.querySelector('#tab-acct #cf'))drawAcct(true)},function(){})}
function mergeLocal(){if(!EMB)return;var rl=rd('trend.refunds.v1',[]),rid={};shifts.forEach(function(x){rid['s'+x.id]=1});rd('trend.shifts.v2',[]).forEach(function(x){if(!rid['s'+x.id]){shifts.unshift(x);rid['s'+x.id]=1}});exps.forEach(function(x){rid['e'+x.id]=1});rd('trend.exp.v1',[]).forEach(function(x){if(!rid['e'+x.id]){exps.unshift(x);rid['e'+x.id]=1}});refunds.forEach(function(f){rid[f.id]=1});rl.forEach(function(f){if(f&&f.id&&!rid[f.id])refunds.push(f)});var lo=rd('trend.orders.v2',[]),ids={};orders.forEach(function(o){ids[o.id]=1});var add=lo.filter(function(o){return o&&o.id&&!ids[o.id]});if(add.length){orders=add.concat(orders).sort(function(a,b){return a.created_at<b.created_at?1:-1})}
 var cp={};custs.forEach(function(c){cp[c.phone]=1});rd('trend.cust.v3',[]).concat(rd('trend.custq.v3',[])).forEach(function(c){if(c&&c.phone&&!cp[c.phone]){cp[c.phone]=1;custs.push({phone:c.phone,name:c.name,created_at:c.created_at||''})}})}
function setLive(ok){okNet=ok;$('#live').className='live'+(ok?'':' off');$('#liveT').textContent=ok?'مباشر':'بدون إنترنت · آخر بيانات محفوظة'}
function loadPerms(){T.rpc('boutique_get_perms',{}).then(function(p){p=p||{};perms={profit:p.profit!==false,cancel:p.cancel!==false,del:p.del!==false,price:p.price!==false}},function(){})}
function load(){A.call('boutique_dash',{},8000).then(function(r){setLive(true);orders=(r.orders||[]).filter(function(o){return String(o.status||'')!=='deleted'});refunds=r.refunds||[];shifts=r.shifts||[];exps=r.expenses||[];custs=r.customers||[];localStorage.setItem(DK,JSON.stringify(r));mergeLocal();syncRef();
  if(r.version!==ver){var first=ver==='';ver=r.version;A.call('boutique_get_costs',{}).then(function(c){costs=c||{};localStorage.setItem('trend.costs.v1',JSON.stringify(costs));drawAll()},function(){});T.rpc('boutique_get_items',{}).then(function(a){items=a||[];drawAll()});A.call('boutique_exchanges_list',{}).then(function(a){exs=a||[];drawAll()},function(){});loadSettings()}
  drawAll()},function(e){if(e.code==='unauthorized'){showLogin();return}mergeLocal();setLive(false);drawAll()})}
var cached=rd(DK,null);if(cached){orders=cached.orders||[];refunds=cached.refunds||[];shifts=cached.shifts||[];exps=cached.expenses||[];custs=cached.customers||[]}mergeLocal();
function mountItems(){var b=$('#itemsBox');itemsH=T.ItemsUI.mount(b,{onChange:function(a){items=a},onAuthLost:showLogin})}
/* حسابات */
function dayOrders(k){return orders.filter(function(o){return o.day===k})}
function sum(a){var s=0;a.forEach(function(o){s+=Number(o.total)});return s}
function yKey(){var d=new Date();d.setDate(d.getDate()-1);return T.dkey(d)}
function itemById(id){return items.filter(function(i){return i.id===id})[0]}
function best(a){var m={};a.forEach(function(o){(o.lines||[]).forEach(function(l){var k=l.id||l.name;if(!m[k])m[k]={id:l.id,name:l.name,q:0,r:0};m[k].q+=l.qty;m[k].r+=l.qty*l.price})});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.q-a.q||b.r-a.r}).slice(0,5)}
function lineCost(o){var c=0;(o.lines||[]).forEach(function(l){c+=(Number(costs[l.id])||0)*l.qty});return c}
function profitOf(a){var p=0;a.forEach(function(o){p+=Number(o.total)-lineCost(o)});return p}
function noCost(a){var n={};a.forEach(function(o){(o.lines||[]).forEach(function(l){if(!(Number(costs[l.id])>0))n[l.id||l.name]=1})});return Object.keys(n).length}
function monthOrders(){var m=T.dkey().slice(0,7);return orders.filter(function(o){return (o.day||'').slice(0,7)===m})}
function plabel(p){return p==='split'?'مختلط':T.pname(p)}
function payOf(a,rf){var p={cash:0,vodafone:0,visa:0},byId={};a.forEach(function(o){byId[o.id]=o;var m=T.paySplit(o);p.cash+=m.cash||0;p.vodafone+=m.vodafone||0;p.visa+=m.visa||0});(rf||[]).forEach(function(f){var m=T.payRefund(f,byId);p.cash-=m.cash||0;p.vodafone-=m.vodafone||0;p.visa-=m.visa||0});return p}
function refCost(f){var c=0;(f.lines||[]).forEach(function(l){c+=(Number(costs[l.id])||0)*l.qty});return c}
function refProfit(rf){var p=0;rf.forEach(function(f){p+=Number(f.amount)-refCost(f)});return p}
function monthRef(){var m=T.dkey().slice(0,7);return refunds.filter(function(f){return (f.day||'').slice(0,7)===m})}
function monthHtml(){var a=monthOrders(),t=dayOrders(T.dkey()),pm=payOf(a,monthRef()),nc=noCost(a);
 return '<div class="sec"><div class="bh"><h2>الشهر ده</h2><span>'+a.length+' فاتورة'+(monthRef().length?' · '+monthRef().length+' مرتجع':'')+'</span></div><div class="mrows">'+['cash','vodafone','visa'].map(function(k){return '<div><span><i class="pd '+k+'"></i>'+T.pname(k)+'</span><b>'+fmt(pm[k])+' <small>ج.م</small></b></div>'}).join('')+'</div><div class="prof"><div><span>ربح النهاردة</span><b>'+fmt(profitOf(t)-refProfit(refunds.filter(function(f){return f.day===T.dkey()})))+' <small>ج.م</small></b></div><div><span>ربح الشهر</span><b>'+fmt(profitOf(a)-refProfit(monthRef()))+' <small>ج.م</small></b></div></div>'+(nc&&a.length?'<p class="sub" style="margin-top:8px">'+nc+' صنف مباع من غير سعر تكلفة، الربح ممكن يطلع أعلى من الحقيقي.</p>':'')+'</div>'}
function drawToday(){var a=dayOrders(T.dkey()),s=sum(a),n=a.length,y=sum(dayOrders(yKey()));
 var dl='';if(y>0&&n){var p=Math.round((s-y)/y*100);dl='<span class="dl'+(p<0?' dn':'')+'">'+(p>=0?'▲ ':'▼ ')+Math.abs(p)+'٪</span><span>عن امبارح</span>'}else dl='<span>'+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</span>';
 var hrs=[];for(var h=0;h<24;h++)hrs.push(0);a.forEach(function(o){hrs[new Date(o.created_at).getHours()]+=Number(o.total)});var mx=Math.max.apply(null,hrs)||1;
 var pay=payOf(a,refunds.filter(function(f){return f.day===T.dkey()}));
 var C={cash:'#3b2d28',vodafone:'#a8794a',visa:'#dcc39a'};
 var bs=best(a),bm=bs.length?bs[0].q:1;
 var h='<div class="hero"><span>إيراد النهاردة</span><div class="hm">'+['cash','vodafone','visa'].map(function(k){return '<div class="hr '+k+'"><em>'+T.pname(k)+'</em><b>'+fmt(pay[k]||0)+'</b><i>ج.م</i></div>'}).join('')+'</div><div class="hs">'+dl+'</div><div class="hours">'+hrs.map(function(v){return '<i class="'+(v?'on':'')+'" style="height:'+Math.max(4,Math.round(v/mx*100))+'%"></i>'}).join('')+'</div><div class="hl"><span>12ص</span><span>6ص</span><span>12م</span><span>6م</span><span>11م</span></div></div>'+
 '<div class="stats"><div class="st"><span>عدد الفواتير</span><b>'+n+'</b></div><div class="st"><span>متوسط الفاتورة</span><b>'+fmt(n?s/n:0)+'</b> <small>ج.م</small></div></div>';
 if(!n)h+='<div class="sec"><div class="emptyc"><b>لسه مفيش مبيعات النهاردة</b>أول فاتورة هتتسجل في الكاشير هتظهر هنا لوحدها، من غير ما تحدّث الصفحة.</div></div>';
 else h+='<div class="sec"><div class="bh"><h2>طرق الدفع</h2><span>النهاردة</span></div><div class="pbar">'+['cash','vodafone','visa'].map(function(k){return '<i style="width:'+(Math.max(0,pay[k])/Math.max(1,Math.max(0,pay.cash)+Math.max(0,pay.vodafone)+Math.max(0,pay.visa))*100)+'%;background:'+C[k]+'"></i>'}).join('')+'</div><div class="pleg">'+['cash','vodafone','visa'].map(function(k){return '<div><span><i style="background:'+C[k]+'"></i>'+T.pname(k)+'</span><b>'+fmt(pay[k])+'</b></div>'}).join('')+'</div></div>'+
 '<div class="sec"><div class="bh"><h2>الأكثر مبيعًا</h2><span>النهاردة</span></div>'+bs.map(function(b){var it=itemById(b.id);return '<div class="bs"><div class="th">'+(it&&it.img?'<img src="'+it.img+'" alt="">':esc((b.name||'').charAt(0)))+'</div><div><div class="n">'+esc(b.name)+'</div><div class="mb"><i style="width:'+(b.q/bm*100)+'%"></i></div></div><div class="q">'+b.q+'<small>'+fmt(b.r)+' ج.م</small></div></div>'}).join('')+'</div>';
 var w7=[];for(var i=6;i>=0;i--){var dd=new Date();dd.setDate(dd.getDate()-i);var k=T.dkey(dd),oo=dayOrders(k);w7.push({day:k,sales:sum(oo),profit:profitOf(oo)})}
 h+='<div class="sec"><div class="bh"><h2>آخر ٧ أيام</h2><span>مبيعات وأرباح</span></div>'+chartDays(w7)+'</div>';
 h+=monthHtml();$('#tab-today').innerHTML=h}
function inRange(o){var t=T.dkey();if(day)return o.day===day;if(rng==='today')return o.day===t;if(rng==='yest')return o.day===yKey();if(rng==='7'){var d=new Date();d.setDate(d.getDate()-6);return o.day>=T.dkey(d)}return true}
function histHtml(){var f=orders.filter(inRange);if(hq){var qq=hq.trim();f=f.filter(function(o){return String(o.order_no)===qq.replace('#','')||(o.lines||[]).some(function(l){return (l.name||'').indexOf(qq)>-1})})}
 var by={},ks=[];f.forEach(function(o){if(!by[o.day]){by[o.day]=[];ks.push(o.day)}by[o.day].push(o)});
 if(!f.length)return '<div class="emptyc"><b>'+(orders.length?'مفيش فواتير بالفلتر ده':'مفيش فواتير لسه')+'</b>'+(orders.length?'جرّب يوم تاني أو اسم صنف مختلف.':'الفواتير اللي بتتسجل في الكاشير هتتسجل هنا بالتاريخ والوقت.')+'</div>';
 return ks.map(function(k){var a=by[k],d=new Date(a[0].created_at);return '<div class="dh"><b>'+d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</b><span>'+a.length+' فاتورة · '+fmt(sum(a))+' ج.م</span></div>'+a.map(function(o){return '<div class="oc" data-oid="'+esc(o.id)+'"><div class="t"><b>#'+o.order_no+' · '+T.hm(o.created_at)+'</b><span class="tt">'+fmt(o.total)+' <small>ج.م</small></span></div><div class="ls">'+(o.lines||[]).map(function(l){return '<div class="l"><span>'+esc(l.name)+(l.size?' <em>('+esc(l.size)+')</em>':'')+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'</div><div class="f"><span class="tag '+o.payment+'">'+plabel(o.payment)+'</span>'+(Number(o.discount)?'<span>خصم '+fmt(o.discount)+' ج.م</span>':'')+(refunds.some(function(f){return f.order_id===o.id})?'<span class="rtag">فيه مرتجع</span>':'')+(exs.some(function(x){return x.order_id===o.id})?'<span class="rtag">فيه تبديل</span>':'')+(EMB?'<button class="mini vo" data-vo="'+esc(o.id)+'">فتح الفاتورة</button>':'')+'</div></div>'}).join('')}).join('')}

function expOf(id){return exps.filter(function(e){return e.shift_id===id})}
function shiftHtml(s){var e=expOf(s.id),et=0;e.forEach(function(x){et+=Number(x.amount)});
 var open=!s.closed_at;var exp=Number(s.opening_cash)||0,cf=Number(s.cash_total)||0,ef=Number(s.expenses_total)||et,cc=s.counted_cash,diff=s.cash_diff;
 var exp2=exp+cf-ef;
 return '<div class="sec shc"><div class="bh"><h2>'+(open?'وردية مفتوحة':'وردية '+T.dmy(s.closed_at))+'</h2><span>'+(open?'دلوقتي':T.hm(s.opened_at)+' — '+T.hm(s.closed_at))+'</span></div>'+
 '<div class="mrows"><div><span><i class="pd cash"></i>نقدي</span><b>'+fmt(s.cash_total)+' <small>ج.م</small></b></div><div><span><i class="pd vodafone"></i>فودافون كاش</span><b>'+fmt(s.vodafone_total)+' <small>ج.م</small></b></div><div><span><i class="pd visa"></i>فيزا</span><b>'+fmt(s.visa_total)+' <small>ج.م</small></b></div></div>'+
 '<div class="dwr"><h4>درج النقدي</h4>'+[['عهدة أول الوردية',fmt(exp)],['نقدي المبيعات',fmt(cf)],['مصروفات',fmt(ef)],['المفروض',fmt(exp2)],['العد الفعلي',cc==null?'—':fmt(cc)],['الفرق في النقدي',diff==null?'—':((diff>0?'+':'')+fmt(diff))]].map(function(r,i){return '<div class="'+(i===5?'tot '+(diff>0?'up':diff<0?'dn':'ok'):i===3?'tot':'')+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join('')+'</div>'+
 (e.length?'<div class="exl"><h4>مصروفات الوردية</h4>'+e.map(function(x){return '<div><span>'+esc(x.note||'مصروف')+'</span><b>'+fmt(x.amount)+'</b></div>'}).join('')+'</div>':'')+
 '<div class="shf"><span>'+s.orders_count+' فاتورة'+(s.cashier?' · '+esc(s.cashier):'')+(s.refunds_total?' · مرتجع '+fmt(s.refunds_total):'')+(s.best_item?' · الأكثر: '+esc(s.best_item):'')+'</span></div></div>'}
function drawShifts(){var t=$('#tab-shift');var a=shifts.slice().sort(function(x,y){return (y.opened_at||'')<(x.opened_at||'')?-1:1});
 t.innerHTML='<div class="sec" style="margin-top:0"><div class="bh"><h2>الورديات</h2><span>'+a.length+' وردية</span></div></div>'+(a.length?a.map(shiftHtml).join(''):'<div class="sec"><div class="emptyc"><b>مفيش ورديات مسجلة</b>الوردية بتتسجل لما الكاشير يقفلها من الكاشير.</div></div>')}
function drawHist(keep){var t=$('#tab-hist');
 if(!keep||!$('#hist')){t.innerHTML='<div class="sec" style="margin-top:0"><div class="bh"><h2>سجل الفواتير</h2><span id="hc"></span></div><div class="rng" id="rng">'+[['today','النهاردة'],['yest','أمس'],['7','آخر ٧ أيام'],['all','الكل']].map(function(r){return '<button class="chip'+(rng===r[0]&&!day?' on':'')+'" data-r="'+r[0]+'">'+r[1]+'</button>'}).join('')+'</div><div class="frow"><input type="text" id="day" inputmode="numeric" placeholder="يوم/شهر/سنة" value="'+T.ddmy(day)+'"><input type="search" id="hq" placeholder="ابحث باسم الصنف" value="'+esc(hq)+'"></div><div id="hist"></div></div>';
  $('#rng').onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;rng=b.dataset.r;day='';drawHist()};
  $('#day').onchange=function(){var v=this.value.trim();if(!v){day='';drawHist();return}var p=T.dparse(v);if(!p){T.toast('اكتب التاريخ بصيغة يوم/شهر/سنة');this.value=T.ddmy(day);return}day=p;drawHist()};
  $('#hq').oninput=function(){hq=this.value;drawHist(true)}}
 $('#hist').innerHTML=histHtml();$('#hc').textContent=orders.filter(inRange).length+' فاتورة'}
var curTab='today',users=[];
function userModal(u){var m=T.modal('<h2>'+(u?'تعديل '+esc(u.username):'كاشير جديد')+'</h2><p class="sub">اسم مستخدم وكلمة سر بيدخل بيهم على شاشة الكاشير.</p><label>اسم المستخدم<input id="nu" autocapitalize="off" value="'+esc(u?u.username:'')+'"></label><label>كلمة السر'+(u?' (سيبها فاضية لو مش هتتغير)':'')+'<input id="npw" type="password" autocomplete="new-password"></label>'+(u?'<label class="chk"><input type="checkbox" id="nuact"'+(u.active?' checked':'')+'> الحساب شغال</label>':'')+'<div class="err" id="nue"></div><div class="row2"><button class="btn sec" id="nuc">إلغاء</button><button class="btn pri" id="nus">حفظ</button></div>');
 m.querySelector('#nuc').onclick=m.close;
 m.querySelector('#nus').onclick=function(){var d={username:m.querySelector('#nu').value.trim(),password:m.querySelector('#npw').value};if(u){d.id=u.id;d.active=!!m.querySelector('#nuact').checked}
  var b=this;b.disabled=true;A.call('boutique_user_save',{d:d}).then(function(){m.close();T.toast(u?'اتعدل':'اتضاف الكاشير');drawAcct(true)},function(e){b.disabled=false;m.querySelector('#nue').textContent=e.code==='taken'?'الاسم ده مستخدم':T.errMsg(e)})}}
function drawBackups(){var box=$('#bklist');if(!box)return;
 A.call('boutique_backups_list',{}).then(function(rows){rows=rows||[];
  box.innerHTML=rows.length?rows.map(function(b){return '<div class="urow"><div><b>'+T.dmy(b.created_at)+' · '+T.hm(b.created_at)+'</b><small>'+(b.kind==='auto'?'تلقائية':'يدوية')+' · '+Math.max(1,Math.round((b.bytes||0)/1024))+' ك.ب</small></div><div class="uact"><button class="mini" data-bk="'+b.id+'">استرجاع</button></div></div>'}).join(''):'<p class="sub">مفيش نسخ لسه.</p>';
  box.onclick=function(e){var t=e.target.closest('[data-bk]');if(!t)return;var id=t.dataset.bk;
   var m=T.modal('<h2>استرجاع نسخة</h2><p class="sub">الاسترجاع بيرجّع الأصناف والمخزون والفواتير والإعدادات لحظة النسخة دي، وأي حاجة اتعملت بعدها بتتشال. متأكد؟</p><div class="row2"><button class="btn sec" id="bkx">إلغاء</button><button class="btn dng" id="bky">استرجع</button></div>','narrow');
   m.querySelector('#bkx').onclick=m.close;
   m.querySelector('#bky').onclick=function(){var bt=this;bt.disabled=true;A.call('boutique_restore_from',{bid:Number(id)}).then(function(){m.close();T.toast('اترجعت النسخة');ver='';load();drawAll()},function(e2){bt.disabled=false;T.toast(T.errMsg(e2))})}};
 },function(){box.innerHTML='<p class="sub">مش عارف أجيب النسخ دلوقتي.</p>'});
 var now=$('#bknow');if(now)now.onclick=function(){var bt=this;bt.disabled=true;A.call('boutique_backup_now',{}).then(function(){bt.disabled=false;$('#bkok').textContent='اتعملت نسخة';drawBackups()},function(e){bt.disabled=false;$('#bkok').textContent=T.errMsg(e)})}}
function drawAcct(force){var t=$('#tab-acct');if(t.querySelector('#cf')&&!force){drawAtt();return}
 t.innerHTML='<div class="sec ac" style="margin-top:0"><h3>بيانات الفاتورة</h3><p class="sub">الاسم ده بيظهر على الفاتورة وفي الكاشير وفي لوحة المالك.</p><label>اسم المحل<input id="rnm" maxlength="60" value="'+esc(settings.name||T.shopName)+'"></label><label>العملة<input id="rcur" maxlength="12" value="'+esc(settings.currency||'ج.م')+'"></label><label>تليفون المحل<input id="rph" dir="ltr" value="'+esc(settings.phone||'')+'" placeholder="01xxxxxxxxx"></label><label>العنوان<input id="rad" value="'+esc(settings.addr||'')+'" placeholder="الشارع · المدينة"></label><label>الرقم الضريبي (لو موجود)<input id="rtn" dir="ltr" value="'+esc(settings.tax_no||'')+'"></label><label>نسبة ضريبة القيمة المضافة ٪ (الأسعار شاملة الضريبة)<input id="rtr" type="number" min="0" max="99" step="0.5" value="'+(Number(settings.tax_rate)||0)+'"></label><label>سطر أسفل الفاتورة<input id="rft2" maxlength="120" value="'+esc(settings.footer||'')+'" placeholder="مثلًا: الاستبدال خلال ١٤ يوم بشرط الفاتورة"></label><button class="btn pri block" id="rsave">حفظ بيانات الفاتورة</button><div class="ok" id="rok"></div></div>'+
 '<div class="sec ac"><h3>لوجو المحل</h3><div class="lg"><div class="lgp" id="lgp">'+(settings.logo?'<img src="'+settings.logo+'" alt="">':'لوجو')+'<input type="file" id="lgf" accept="image/*"></div><div style="flex:1;font-size:13px;color:var(--mut);font-weight:700">لوجو المحل بيظهر على الفاتورة وفي الكاشير.</div></div><button class="btn pri block" id="ssave">حفظ</button><div class="ok" id="sok"></div></div>'+
 '<div class="sec ac"><h3>النسخ الاحتياطي</h3><p class="sub">نسخة تلقائية بتتحفظ على السيرفر أول ما تحصل أول عملية بيع في اليوم، وبتتحفظ 45 يوم. وتقدر تعمل نسخة يدوية في أي وقت.</p><div id="bklist">بيتحمّل…</div><button class="btn pri block" id="bknow" style="margin-top:8px">نسخة احتياطية الآن</button><div class="ok" id="bkok"></div></div>'+'<div class="sec ac"><h3>تغيير اسم المستخدم وكلمة السر</h3><form id="cf"><label>كلمة السر الحالية<input id="cp" type="password" autocomplete="current-password" required></label><label>اسم مستخدم جديد (اختياري)<input id="cu" autocapitalize="off"></label><label>كلمة سر جديدة (اختياري)<input id="np" type="password" autocomplete="new-password"></label><div class="err" id="ce"></div><button class="btn pri block">حفظ التغيير</button></form></div>'+
 '<div class="sec ac"><h3>كود الاسترجاع</h3><p class="sub">لو نسيت كلمة السر بتدخل بالكود. عمل كود جديد بيلغي القديم.</p><button class="btn sec block" id="newrc">عمل كود استرجاع جديد</button></div>'+
 '<div class="sec ac"><h3>المستخدمين</h3><p class="sub">أي حساب بيدخل يقدر يبيع ويفتح السجل والورديات والتقارير ولوحة الموبايل. اللي هنا بيتحكم في مين يدخل النظام.</p><div id="ulist"></div><button class="btn sec block" id="uadd" style="margin-top:10px">+ كاشير جديد</button></div>'+
'<div class="sec ac"><h3>الموظفين والحضور</h3><p class="sub">سجّل حضور كل موظف من هنا. الانصراف بيقفل السجل ويحسب الساعات، والمجموع الشهري تحت.</p><div id="attBox"><p class="sub">بيحمّل…</p></div></div>'+
'<div class="sec ac"><h3>تسليم المحل لعميل جديد</h3><p class="sub">بيمسح كل الأصناف اللي في المحل مرة واحدة عشان تبدأ بأصنافك. الفواتير والعملاء مش بيتأثروا.</p><button class="btn sec block" id="clritems" style="color:var(--bad)">مسح كل الأصناف</button></div>'+
 '<div class="sec ac"><h3>تجهيز نسخة لعميل</h3><p class="sub">بيمسح كل الأصناف والفواتير والعملاء والورديات والمصروفات وحسابات الكاشير، ويعمل حساب دخول جديد بكلمة سر مؤقتة لازم تتغير أول دخول. اللوجو وبيانات الفاتورة بيفضلوا زي ما هما.</p><button class="btn sec block" id="handover" style="color:var(--bad)">تجهيز نسخة للعميل</button></div>'+
 '<div class="sec ac"><button class="btn sec block" id="logout">تسجيل الخروج</button></div>';
 var logo=settings.logo;
 $('#lgf').onchange=function(){if(this.files[0])T.pickImage(this.files[0],240,function(d){logo=d;$('#lgp').innerHTML='<img src="'+d+'" alt="">'})};
 $('#rsave').onclick=function(){var d={name:$('#rnm').value.trim(),currency:$('#rcur').value.trim(),phone:$('#rph').value.trim(),addr:$('#rad').value.trim(),tax_no:$('#rtn').value.trim(),tax_rate:Math.max(0,Math.min(99,parseFloat($('#rtr').value)||0)),footer:$('#rft2').value.trim()};A.call('boutique_set_receipt',{d:d}).then(function(){for(var k in d)settings[k]=d[k];try{var sd=JSON.parse(localStorage.getItem('trend.settings.v2')||'{}');sd.name=d.name;sd.currency=d.currency;localStorage.setItem('trend.settings.v2',JSON.stringify(sd))}catch(e){};T.shopName=d.name||T.shopName;brand();$('#rok').textContent='اتحفظت بيانات الفاتورة';ver='';drawAll()},function(e){$('#rok').textContent=T.errMsg(e);if(e.code==='unauthorized')showLogin()})};
 $('#ssave').onclick=function(){A.call('boutique_set_settings',{nm:T.shopName,lg:logo||''}).then(function(){settings.logo=logo||'';brand();$('#sok').textContent='اتحفظ';ver=''},function(e){$('#sok').textContent=T.errMsg(e);if(e.code==='unauthorized')showLogin()})};
 $('#cf').onsubmit=function(ev){ev.preventDefault();var np=$('#np').value,nu=$('#cu').value;if(!np&&!nu.trim()){$('#ce').textContent='اكتب اسم مستخدم أو كلمة سر جديدة';return}
  A.call('boutique_change',{cur_p:$('#cp').value,new_u:nu,new_p:np}).then(function(code){$('#cf').reset();$('#ce').textContent='';T.toast('اتغيرت بيانات الدخول');if(code)A.recoveryModal(code)},function(e){$('#ce').textContent=T.errMsg(e);if(e.code==='unauthorized')showLogin()})};
 $('#clritems').onclick=function(){if(!confirm('تمسح كل الأصناف من المحل؟ الحركة دي مش بترجع.'))return;A.call('boutique_clear_items',{}).then(function(n){T.toast('اتمسحت الأصناف ('+n+')');ver='';items=[];mountItems();load()},function(e){T.toast(T.errMsg(e));if(e.code==='unauthorized')showLogin()})};
 $('#uadd').onclick=function(){userModal(null)};
 drawBackups();
 function urow(u){return '<div class="urow" data-u="'+esc(u.id)+'"><div><b>'+esc(u.username)+'</b><small>'+(u.active?'كاشير نشط':'موقوف')+'</small></div><div class="uact"><button class="mini" data-ue="'+esc(u.id)+'">تعديل</button><button class="mini" data-ud="'+esc(u.id)+'">حذف</button></div></div>'}
 A.call('boutique_users_list',{}).then(function(l){users=l||[];$('#ulist').innerHTML=users.length?users.map(urow).join(''):'<p class="sub">مفيش كاشير لسه. المحل بيشتغل بحساب المالك.</p>'},function(e){$('#ulist').innerHTML='<p class="sub">'+T.errMsg(e)+'</p>'});
 $('#ulist').onclick=function(e){var b=e.target.closest('[data-ue],[data-ud]');if(!b)return;var u=users.filter(function(x){return x.id===(b.dataset.ue||b.dataset.ud)})[0];if(!u)return;
  if(b.dataset.ue){userModal(u);return}
  if(!confirm('تحذف حساب '+u.username+'؟'))return;A.call('boutique_user_delete',{uid:u.id}).then(function(){T.toast('اتحذف');drawAcct(true)},function(e){T.toast(T.errMsg(e))})};
 $('#handover').onclick=function(){if(!confirm('ده بيمسح كل الأصناف والفواتير والعملاء وحسابات الكاشير من النسخة دي. متأكد؟'))return;
  A.call('boutique_prepare_handover',{}).then(function(r){var m=T.modal('<h2>النسخة جاهزة للعميل</h2><p class="sub">ادخل بحساب admin وكلمة السر دي، والنظام هيطلب تغييرها أول دخول. الحساب ده مش هيتعرض تاني، سجّله دلوقتي.</p><div class="codebox" dir="ltr">admin</div><div class="codebox" id="hpw" dir="ltr">'+esc(r.password)+'</div><div class="row2"><button class="btn sec" id="hcopy">نسخ</button><button class="btn pri" id="hok">تمام</button></div>','narrow');
   m.querySelector('#hcopy').onclick=function(){try{navigator.clipboard.writeText('admin / '+r.password);T.toast('اتنسخ')}catch(e){T.toast('انسخه من الشاشة')}};
   m.querySelector('#hok').onclick=function(){m.close();location.reload()}},function(e){T.toast(T.errMsg(e))})};
 $('#newrc').onclick=function(){A.call('boutique_new_recovery',{force:true}).then(function(c){A.recoveryModal(c)},function(e){T.toast(T.errMsg(e))})};
 drawAtt();
 $('#logout').onclick=function(){var tok=A.get();A.clear();localStorage.removeItem(DK);orders=[];custs=[];items=[];ver='';T.rpc('boutique_logout',{t:tok}).catch(function(){});if('caches' in window)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});showLogin()}}

function attMin(a,b){return Math.max(0,Math.round((new Date(b)-new Date(a))/60000))}
function attDur(m){var h=Math.floor(m/60),r=m%60;if(!h&&!r)return '0 د';return (h?h+' س':'')+(h&&r?' ':'')+(r?r+' د':'')}
function drawAtt(){
 var box=$('#attBox');if(!box)return;
 var ms=T.dkey().slice(0,8)+'01';
 Promise.all([A.call('boutique_attendance_list',{p_from:ms}),A.call('boutique_users_list',{})]).then(function(r){
  var rows=r[0]||[],us=(r[1]||[]).filter(function(u){return u.active!==false});
  var open={};rows.forEach(function(x){if(!x.clock_out&&!open[x.username])open[x.username]=x});
  var tdy=T.dkey(),trows=rows.filter(function(x){return T.dkey(new Date(x.clock_in))===tdy});
  var mon={};rows.forEach(function(x){var k=x.username||'—';if(!mon[k])mon[k]={u:k,d:{},m:0,o:0};var z=mon[k];z.d[T.dkey(new Date(x.clock_in))]=1;if(x.clock_out)z.m+=attMin(x.clock_in,x.clock_out);else z.o++});
  var monL=Object.keys(mon).map(function(k){return mon[k]}).sort(function(a,b){return b.m-a.m});
  var h='';
  h+='<div id="attStaff">'+(us.length?us.map(function(u){var o=open[u.username];
    return '<div class="urow"><div><b>'+esc(u.username)+'</b><small>'+(o?'موجود من '+T.hm(o.clock_in):'مش موجود')+'</small></div><div class="uact">'+
     (o?'<button class="mini" data-att-out="'+esc(o.id)+'">انصراف</button>':'<button class="mini" data-att-in="'+esc(u.username)+'">حضور</button>')+
     '</div></div>'}).join(''):'<p class="sub">مفيش حساب كاشير. ضيف كاشير من فوق الأول عشان تسجل حضوره.</p>')+'</div>';
  h+='<h3 style="font-size:13px;margin:16px 0 4px;color:var(--mut)">النهاردة</h3>'+
    (trows.length?trows.map(function(x){return '<div class="urow"><div><b>'+esc(x.username||'—')+'</b><small>'+T.hm(x.clock_in)+(x.clock_out?' → '+T.hm(x.clock_out)+' · '+attDur(attMin(x.clock_in,x.clock_out)):' · لسه موجود')+'</small></div></div>'}).join(''):'<p class="sub">مفيش حضور مسجل النهاردة.</p>');
  h+='<h3 style="font-size:13px;margin:16px 0 4px;color:var(--mut)">الشهر ده</h3>'+
    (monL.length?monL.map(function(z){return '<div class="urow"><div><b>'+esc(z.u)+'</b><small>'+Object.keys(z.d).length+' يوم · '+attDur(z.m)+(z.o?' · لسه موجود':'')+'</small></div></div>'}).join(''):'<p class="sub">مفيش سجل الشهر ده.</p>');
  box.innerHTML=h;
 },function(e){box.innerHTML='<p class="sub">'+T.errMsg(e)+'</p>'});
 box.onclick=function(e){var b=e.target.closest('[data-att-in],[data-att-out]');if(!b||b.disabled)return;
  b.disabled=true;
  if(b.dataset.attIn){A.call('boutique_attendance_clock',{kind:'in',uname:b.dataset.attIn}).then(function(){T.toast('اتسجل الحضور');drawAtt()},function(er){b.disabled=false;T.toast(T.errMsg(er))})}
  else{A.call('boutique_attendance_close',{aid:b.dataset.attOut}).then(function(){T.toast('اتسجل الانصراف');drawAtt()},function(er){b.disabled=false;T.toast(T.errMsg(er))})}}
}

function custStats(){var m={};custs.forEach(function(c){m[c.phone]={phone:c.phone,name:c.name,n:0,spent:0,last:'',orders:[]}});
 orders.forEach(function(o){var p=o.customer_phone;if(!p)return;if(!m[p])m[p]={phone:p,name:o.customer_name||p,n:0,spent:0,last:'',orders:[]};var c=m[p];c.n++;c.spent+=Number(o.total);c.orders.push(o);if(!c.last||o.created_at>c.last)c.last=o.created_at});
 return Object.keys(m).map(function(k){return m[k]})}
function lastTxt(iso){if(!iso)return 'لسه ماشترى';var d=Math.round((new Date(T.dkey()+'T00:00:00')-new Date(T.dkey(new Date(iso))+'T00:00:00'))/864e5);return d<=0?'النهاردة':d===1?'امبارح':'من '+d+' يوم'}
function custForm(c,done){var m=T.modal('<h2>'+(c?'تعديل العميل':'عميل جديد')+'</h2><label>الاسم<input id="cn" value="'+esc(c?c.name:'')+'"></label><label>رقم الموبايل<input id="cph" type="tel" dir="ltr" inputmode="tel" value="'+esc(c?c.phone:'')+'"'+(c?' disabled':'')+'></label><div class="err" id="cerr"></div><div class="row2"><button class="btn sec" id="cc">إلغاء</button><button class="btn pri" id="cs">حفظ</button></div>','narrow');
 $('#cc').onclick=m.close;$('#cs').onclick=function(){var n=$('#cn').value.trim(),p=T.normPhone($('#cph').value);if(!n||p.length<7||p.length>15){$('#cerr').textContent='اكتب الاسم ورقم موبايل مظبوط';return}
  A.call('boutique_save_customer',{ph:p,nm:n}).then(function(){m.close();T.toast('اتحفظ العميل');load();done&&done()},function(e){$('#cerr').textContent=T.errMsg(e);if(e.code==='unauthorized'){m.close();showLogin()}})}}
function custDetail(ph){var c=custStats().filter(function(x){return x.phone===ph})[0];if(!c)return;
 var m=T.modal('<div class="cd"><span class="av big">'+esc((c.name||'؟').charAt(0))+'</span><h2>'+esc(c.name)+'</h2><a class="tel" dir="ltr" href="tel:'+esc(c.phone)+'">'+esc(c.phone)+'</a><p class="sub" id="cdpts" style="margin:4px 0 0">النقاط: …</p></div><div class="cs3"><div><span>مشتريات</span><b>'+c.n+'</b></div><div><span>إجمالي الصرف</span><b>'+fmt(c.spent)+'</b></div><div><span>آخر زيارة</span><b class="sm">'+lastTxt(c.last)+'</b></div></div><div class="bh"><h2>سجل مشترياته</h2></div><div class="chist">'+(c.orders.length?c.orders.map(function(o){return '<div class="oc"><div class="t"><b>#'+o.order_no+' · '+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+'</b><span class="tt">'+fmt(o.total)+' <small>ج.م</small></span></div><div class="ls">'+(o.lines||[]).map(function(l){return '<div class="l"><span>'+esc(l.name)+(l.size?' <em>('+esc(l.size)+')</em>':'')+' × '+l.qty+'</span><span>'+fmt(l.price*l.qty)+'</span></div>'}).join('')+'</div><div class="f"><span class="tag '+o.payment+'">'+T.pname(o.payment)+'</span></div></div>'}).join(''):'<div class="emptyc"><b>لسه مفيش مشتريات</b>أول فاتورة تتربط بالعميل ده هتظهر هنا.</div>')+'</div><div class="row2"><button class="btn sec" id="ced">تعديل الاسم</button><button class="btn sec" id="cdel" style="color:var(--bad)">حذف العميل</button></div><button class="lnk" id="cclose">إغلاق</button>');
 T.rpc('boutique_customers_list',{}).then(function(l){var x=(l||[]).filter(function(z){return z.phone===c.phone})[0];var e=document.querySelector('#cdpts');if(e&&x)e.textContent='نقاط الولاء: '+(Number(x.points)||0)},function(){});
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

function metaLine(){var s=settings,l=[];if(s.addr)l.push(esc(s.addr));if(s.phone)l.push('<span dir="ltr">'+esc(s.phone)+'</span>');if(s.tax_no)l.push('الرقم الضريبي: <span dir="ltr">'+esc(s.tax_no)+'</span>');return l.join(' · ')}
function taxLine(o){var r=Number(settings.tax_rate)||0;if(!(r>0))return '';var t=Math.round(Number(o.total)-Number(o.total)/(1+r/100));return '<div class="rw"><span>منها ضريبة قيمة مضافة '+r+'٪</span><b>'+fmt(t)+'</b></div>'}
function rcptHtml(o){var st=settings.name||'';return '<div class="rcp">'+(st?'<h2>'+esc(st)+'</h2>':'')+(metaLine()?'<div class="sub">'+metaLine()+'</div>':'')+'<div class="sub">فاتورة #'+o.order_no+' · '+T.dmy(o.created_at)+' · '+T.hm(o.created_at)+'</div>'+T.c39(o.order_no)+'<hr>'+(o.lines||[]).map(function(l){return '<div class="rw"><span>'+esc(l.name)+(l.size?' ('+esc(l.size)+')':'')+' × '+l.qty+'</span><b>'+fmt(l.price*l.qty)+'</b></div>'}).join('')+'<hr><div class="rw"><span>المجموع</span><b>'+fmt(o.subtotal)+'</b></div>'+(Number(o.discount)?'<div class="rw"><span>خصم</span><b>− '+fmt(o.discount)+'</b></div>':'')+(o.customer_name?'<div class="rw"><span>العميل</span><b>'+esc(o.customer_name)+'</b></div>':'')+'<div class="rw big"><span>الإجمالي</span><b>'+fmt(o.total)+' ج.م</b></div>'+taxLine(o)+(function(){var m=T.paySplit(o),p=o.payment||'cash';if(p==='split'){return '<div class="rw"><span>الدفع</span><b>مختلط</b></div>'+['cash','vodafone','visa'].map(function(k){return m[k]>0?'<div class="rw"><span>'+T.pname(k)+'</span><b>'+fmt(m[k])+'</b></div>':''}).join('')}return '<div class="rw"><span>الدفع</span><b>'+T.pname(p)+'</b></div>'})()+(settings.footer?'<p class="ty">'+esc(settings.footer)+'</p>':'')+'<p class="ty">شكرًا لزيارتكم</p></div>'}
function reasonSheet(title,cb){var rs=['العميل رجع','غلط في الفاتورة','تغيير مقاس','فاتورة مكررة'];
 var m=T.modal('<h2>'+esc(title)+'</h2><p class="sub">السبب بيتسجل في السجل مع الوقت، والفاتورة تفضل في التقارير.</p>'+
  '<div class="chips" id="rz">'+rs.map(function(r,i){return '<button class="chip'+(i===0?' on':'')+'" data-r="'+esc(r)+'">'+esc(r)+'</button>'}).join('')+'</div>'+
  '<label>سبب تاني (اختياري)<input id="rfree" placeholder="اكتب السبب"></label>'+
  '<div class="row2" style="margin-top:12px"><button class="btn sec" id="rx">رجوع</button><button class="btn pri" id="rok">تأكيد</button></div>','narrow');
 var pick=rs[0];
 m.querySelector('#rz').onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;
  [].slice.call(this.querySelectorAll('.chip')).forEach(function(x){x.classList.toggle('on',x===b)});pick=b.dataset.r};
 m.querySelector('#rx').onclick=m.close;
 m.querySelector('#rok').onclick=function(){var b=this;b.disabled=true;var f=m.querySelector('#rfree').value.trim();m.close();cb(f||pick)}}

document.addEventListener('click',function(e){var b=e.target.closest('[data-vo]');if(!b)return;var o=orders.filter(function(x){return x.id===b.dataset.vo})[0];if(!o)return;
 var m=T.modal(rcptHtml(o)+'<div class="row2"><button class="btn sec" id="vclose">إغلاق</button><button class="btn pri" id="vprint">طباعة الفاتورة</button></div><button class="btn sec block" id="vref" style="margin-top:10px">مرتجع من الفاتورة</button><button class="btn sec block" id="vex" style="margin-top:10px">تبديل مقاس أو صنف</button>'+(perms.cancel?'<button class="btn sec block" id="vcancel" style="margin-top:10px">إلغاء الفاتورة (بسبب)</button>':'')+(perms.del?'<button class="lnk" id="vdel" style="margin-top:12px">مسح الفاتورة من السجل (بسبب)</button>':''));
 m.querySelector('#vclose').onclick=function(){m.close()};m.querySelector('#vref').onclick=function(){m.close();openRefund(o)};m.querySelector('#vex').onclick=function(){m.close();exSheet(o)};
 if(m.querySelector('#vcancel'))m.querySelector('#vcancel').onclick=function(){reasonSheet('إلغاء الفاتورة #'+o.order_no,function(r){A.call('boutique_cancel_order',{oid:o.id,reason:r}).then(function(){m.close();T.toast('اتلغت واتسجلت في السجل');load();drawAll()},function(){T.toast('مش عارف ألغي دلوقتي')})})};
 if(m.querySelector('#vdel'))m.querySelector('#vdel').onclick=function(){reasonSheet('مسح الفاتورة #'+o.order_no,function(r){A.call('boutique_delete_order',{oid:o.id,reason:r}).then(function(){m.close();T.toast('اتمسحت واتسجلت في السجل');load();drawAll()},function(){T.toast('مش عارف أمسح دلوقتي')})})};
 m.querySelector('#vprint').onclick=function(){var w=window.open('','_blank','width=380,height=640');if(!w){window.print();return}w.document.write('<html dir="rtl"><head><meta charset="utf-8"><style>@page{size:80mm auto;margin:3mm}body{font:13px Cairo,Arial,sans-serif;width:74mm;margin:0 auto}h2{text-align:center;margin:4px 0}.sub,.ty{text-align:center;color:#555}hr{border:0;border-top:1px dashed #999}.rw{display:flex;justify-content:space-between;gap:8px;padding:2px 0}.big{font-size:16px;font-weight:900}</style></head><body>'+rcptHtml(o)+'</body></html>');w.document.close();w.focus();setTimeout(function(){w.print()},300)}});

function exSheet(o){if(!o||!o.id)return;
 var m=T.modal('<h2>تبديل في فاتورة #'+esc(String(o.order_no||''))+'</h2><p class="sub">رجّع اللي مش مظبوط وخد البديل. الفرق بيتحسب لوحده، والمخزون بيتظبط في الاتجاهين.</p>'+
  '<div class="xsec"><h4>الراجع</h4><div class="rfl" id="xold"></div></div>'+
  '<div class="xsec"><h4>الجديد</h4><label>الصنف<select id="xsel"></select></label><div class="chips" id="xsz"><span class="sub">اختار الصنف الأول</span></div><div class="rfl" id="xnew"></div></div>'+
  '<div id="xtot" style="margin:12px 0"></div>'+
  '<div class="chips" id="xpay"></div>'+
  '<label>السبب (اختياري)<input id="xrs" maxlength="120" placeholder="مثلًا: المقاس ضيّق"></label>'+
  '<div class="err" id="xerr"></div>'+
  '<div class="row2"><button class="btn sec" id="xx">رجوع</button><button class="btn pri" id="xok">تمّم التبديل</button></div>');
 var oldLines=(o.lines||[]).map(function(l){return {id:l.id,name:l.name,size:l.size||'',color:l.color||'',price:Number(l.price)||0,qty:0,max:Number(l.qty)||0,variant_id:l.variant_id||null}});
 var newLines=[],vars=[],sel=null,pay=(o.payment==='split'?'cash':(o.payment||'cash'));
 if(['cash','vodafone','visa'].indexOf(pay)<0)pay='cash';
 function money(){var a=0,b=0;oldLines.forEach(function(x){a+=x.price*x.qty});newLines.forEach(function(x){b+=x.price*x.qty});return {a:Math.round(a),b:Math.round(b),d:Math.round(b-a)}}
 function row(x,attr,i){return '<div class="rfr" '+attr+'="'+i+'"><span>'+esc(x.name)+(x.size?' <em>('+esc(x.size)+')</em>':'')+'<small>'+fmt(x.price)+' ج.م</small></span><div class="qty"><button type="button" data-d="-1">−</button><b>'+x.qty+'</b><button type="button" data-d="1">+</button></div></div>'}
 function drawOld(){m.querySelector('#xold').innerHTML=oldLines.length?oldLines.map(function(x,i){return row(x,'data-oi',i)}).join(''):'<div class="sub">الفاتورة مفيهاش أصناف</div>'}
 function drawNew(){m.querySelector('#xnew').innerHTML=newLines.length?newLines.map(function(x,i){return row(x,'data-ni',i)}).join(''):'<div class="sub">لسه مختارتش بديل</div>'}
 function drawSizes(){var box=m.querySelector('#xsz');if(!sel){box.innerHTML='<span class="sub">اختار الصنف الأول</span>';return}
  var vs=vars.filter(function(v){return v.item_id===sel.id});
  box.innerHTML=vs.length?vs.map(function(v){var out=Number(v.stock)<=0;return '<button class="chip" data-v="'+esc(v.id)+'"'+(out?' disabled':'')+'>'+esc((v.size||'—')+(v.color?' · '+v.color:''))+' <small>'+(out?'خلص':'متبقي '+v.stock)+'</small></button>'}).join(''):'<span class="sub">الصنف ده مفيش له مقاسات</span>'}
 function drawPay(){var d=money().d,box=m.querySelector('#xpay');if(!d){box.innerHTML='';return}
  box.innerHTML='<span class="sub" style="width:100%">'+(d>0?'الفرق بيتحصّل':'الفرق بيترجّع')+' بـ</span>'+['cash','vodafone','visa'].map(function(k){return '<button class="chip'+(k===pay?' on':'')+'" data-p="'+k+'">'+esc(T.pname(k))+'</button>'}).join('')}
 function tot(){var v=money();
  m.querySelector('#xtot').innerHTML='<div class="rw"><span>الراجع</span><span>'+fmt(v.a)+' ج.م</span></div><div class="rw"><span>الجديد</span><span>'+fmt(v.b)+' ج.م</span></div><div class="rw tot"><span>'+(v.d>0?'العميل يدفع':(v.d<0?'المحل يرجّع':'مفيش فرق'))+'</span><span>'+fmt(Math.abs(v.d))+' ج.م</span></div>';
  drawPay()}
 function refresh(){drawOld();drawNew();tot()}
 m.querySelector('#xx').onclick=function(){m.close()};
 m.querySelector('#xold').onclick=function(e){var b=e.target.closest('[data-d]');if(!b)return;var r=b.closest('[data-oi]'),i=+r.dataset.oi,x=oldLines[i];
  x.qty=Math.max(0,Math.min(x.max,x.qty+Number(b.dataset.d)));r.querySelector('b').textContent=x.qty;tot()};
 m.querySelector('#xnew').onclick=function(e){var b=e.target.closest('[data-d]');if(!b)return;var r=b.closest('[data-ni]'),i=+r.dataset.ni,x=newLines[i];
  x.qty=Math.max(0,Math.min(x.max,x.qty+Number(b.dataset.d)));if(x.qty<=0)newLines.splice(i,1);refresh()};
 m.querySelector('#xsz').onclick=function(e){var b=e.target.closest('[data-v]');if(!b||b.disabled)return;var v=vars.filter(function(z){return z.id===b.dataset.v})[0];if(!v||!sel)return;
  var ex=newLines.filter(function(z){return z.variant_id===v.id})[0];
  if(ex){if(ex.qty<ex.max)ex.qty++}else newLines.push({id:sel.id,name:sel.name,size:v.size||'',color:v.color||'',price:(Number(v.price)>0?Number(v.price):(Number(sel.price)||0)),qty:1,max:Number(v.stock)||0,variant_id:v.id});
  refresh()};
 m.querySelector('#xpay').onclick=function(e){var b=e.target.closest('[data-p]');if(!b)return;pay=b.dataset.p;drawPay()};
 m.querySelector('#xok').onclick=function(){var btn=this,v=money(),err=m.querySelector('#xerr');
  if(!v.a){err.textContent='اختار الكمية الراجعة';return}
  if(!newLines.length){err.textContent='اختار البديل الجديد';return}
  btn.disabled=true;
  var cash=(pay==='cash')?v.d:0,visa=(pay==='visa')?v.d:0;
  var pl={id:T.uid(),day:T.dkey(),order_id:o.id,order_no:o.order_no,payment:pay,
    old:oldLines.filter(function(x){return x.qty>0}).map(function(x){return {id:x.id,name:x.name,size:x.size,color:x.color,price:x.price,qty:x.qty,variant_id:x.variant_id}}),
    new:newLines.map(function(x){return {id:x.id,name:x.name,size:x.size,color:x.color,price:x.price,qty:x.qty,variant_id:x.variant_id}}),
    cash_amount:cash,visa_amount:visa,reason:m.querySelector('#xrs').value.trim()||'تغيير مقاس',device:'cashier'};
  A.call('boutique_add_exchange',{p:pl},15000).then(function(r){m.close();T.toast('التبديل اتم · '+(r&&r.diff>0?('العميل دفع '+fmt(r.diff)):(r&&r.diff<0?('رجع للعميل '+fmt(Math.abs(r.diff))):'مفيش فرق')));
    A.call('boutique_exchanges_list',{}).then(function(a){exs=a||[];drawAll()},function(){});load()},function(e2){btn.disabled=false;err.textContent=(e2&&e2.message)?String(e2.message).slice(0,120):'مش عارف أتمم التبديل دلوقتي'})};
 drawOld();drawNew();tot();
 Promise.all([T.rpc('boutique_get_items',{}),T.rpc('boutique_variants_list',{})]).then(function(r){
  var its=r[0]||[];vars=r[1]||[];
  var sb=m.querySelector('#xsel');if(!sb)return;
  sb.innerHTML='<option value="">— اختار —</option>'+its.map(function(it){return '<option value="'+esc(it.id)+'">'+esc(it.name)+'</option>'}).join('');
  sb.onchange=function(){sel=its.filter(function(it){return it.id===sb.value})[0]||null;drawSizes()}},function(){m.querySelector('#xsz').innerHTML='<span class="sub">مش عارف أجيب المقاسات دلوقتي</span>'});
}
function syncRef(){var q=rd('trend.refq.v1',[]);if(!q.length)return;A.call('boutique_add_refunds',{p:q},15000).then(function(n){if(typeof n!=='number')return;var ids={};q.slice(0,n||0).forEach(function(o){ids[o.id]=1});localStorage.setItem('trend.refq.v1',JSON.stringify(rd('trend.refq.v1',[]).filter(function(o){return !ids[o.id]})))},function(){})}
function refunded(o){var m={};refunds.filter(function(f){return f.order_id===o.id}).forEach(function(f){(f.lines||[]).forEach(function(l){var k=(l.id||l.name)+'|'+(l.size||'');m[k]=(m[k]||0)+l.qty})});return m}
function openRefund(o){var done=refunded(o),ls=(o.lines||[]).map(function(l){var k=(l.id||l.name)+'|'+(l.size||'');return {l:l,left:l.qty-(done[k]||0)}}).filter(function(x){return x.left>0});
 if(!ls.length){T.toast('الفاتورة دي اتعمل ليها مرتجع كامل');return}
 var ratio=Number(o.subtotal)>0?Number(o.total)/Number(o.subtotal):1;
 var m=T.modal('<h2>مرتجع من فاتورة #'+o.order_no+'</h2><p class="sub">اختار الكمية المرتجعة. الفلوس بترجع بنفس طريقة الدفع الأصلية: '+plabel(o.payment)+'.</p><div class="rfl">'+ls.map(function(x,i){return '<div class="rfr" data-i="'+i+'"><span>'+esc(x.l.name)+(x.l.size?' <em>('+esc(x.l.size)+')</em>':'')+'<small>'+fmt(x.l.price)+' ج.م</small></span><div class="qty"><button type="button" data-d="-1">−</button><b>0</b><button type="button" data-d="1">+</button></div></div>'}).join('')+'</div><label>السبب (اختياري)<input id="rrs" maxlength="120" placeholder="مثلًا: مقاس مش مناسب"></label><div class="rft"><span>قيمة المرتجع</span><b id="rfa">0</b></div><div class="err" id="rfe"></div><div class="row2"><button class="btn sec" id="rfc">إلغاء</button><button class="btn pri" id="rfok">تأكيد المرتجع</button></div>');
 var q=ls.map(function(){return 0});function amt(){var a=0;ls.forEach(function(x,i){a+=x.l.price*q[i]});return Math.round(a*ratio)}
 m.querySelectorAll('.rfr').forEach(function(r){var i=+r.dataset.i;r.onclick=function(e){var b=e.target.closest('[data-d]');if(!b)return;q[i]=Math.max(0,Math.min(ls[i].left,q[i]+Number(b.dataset.d)));r.querySelector('b').textContent=q[i];m.querySelector('#rfa').textContent=fmt(amt())+' ج.م'}});
 m.querySelector('#rfc').onclick=function(){m.close()};
 m.querySelector('#rfok').onclick=function(){var a=amt();if(!a&&!q.some(Boolean)){m.querySelector('#rfe').textContent='اختار صنف على الأقل';return}
  var sh=rd('trend.shift.v2',null);var om={};om[o.id]=o;var sp=o.payment==='split'?T.payRefund({amount:a,payment:'split',order_id:o.id},om):null;var f={id:T.uid(),order_id:o.id,order_no:o.order_no,created_at:new Date().toISOString(),day:T.dkey(),amount:a,payment:o.payment,cash_amount:sp?sp.cash:null,visa_amount:sp?sp.visa:null,lines:ls.map(function(x,i){return q[i]?{id:x.l.id,name:x.l.name,size:x.l.size||'',color:x.l.color||'',price:x.l.price,qty:q[i],variant_id:x.l.variant_id||null}:null}).filter(Boolean),reason:m.querySelector('#rrs').value.trim(),shift_id:sh&&sh.status==='open'?sh.id:null,device:'cashier'};
  var rl=rd('trend.refunds.v1',[]);rl.unshift(f);localStorage.setItem('trend.refunds.v1',JSON.stringify(rl));var rq=rd('trend.refq.v1',[]);rq.push(f);localStorage.setItem('trend.refq.v1',JSON.stringify(rq));
  refunds.push(f);m.close();T.toast('اتسجل المرتجع');syncRef();drawAll();if(curTab==='hist')drawHist(true)}}
function fitNav(){try{var n=document.querySelector('.tabs'),m=document.getElementById('main');if(!n||!m||EMB)return;m.style.paddingBottom=(n.getBoundingClientRect().height+56)+'px'}catch(e){}}
window.addEventListener('resize',function(){fitNav()});
window.addEventListener('orientationchange',function(){setTimeout(fitNav,150)});
function drawAll(){brand();drawToday();if(curTab==='shift')drawShifts();if(curTab==='hist')drawHist(true);if(curTab==='cust')drawCust();fitNav()}
var _tb=document.getElementById('thmBtn');if(_tb)_tb.onclick=function(){T.toggleTheme()};
T.setTheme(T.theme());
document.querySelector('.tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;curTab=b.dataset.t;document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x.id==='tab-'+curTab)});if(curTab==='hist')drawHist();if(curTab==='shift')drawShifts();if(curTab==='cust')drawCust();if(curTab==='acct')drawAcct();window.scrollTo(0,0)};
/* ===== التقارير والنسخ الاحتياطي ===== */
var repRange={from:T.dkey(),to:T.dkey()},lastRep=null;
function repMoney(n){return fmt(Math.round(Number(n)||0))}
function repCard(rows){return '<div class="rpc2">'+rows.map(function(r){return '<div class="rpr"><span>'+esc(r[0])+'</span><b>'+repMoney(r[1])+(r[2]==='n'?'':' <small>ج.م</small>')+'</b></div>'}).join('')+'</div>'}

function chartDays(rows,opt){
 opt=opt||{};
 var mx=0;rows.forEach(function(x){mx=Math.max(mx,Number(x.sales)||0)});if(!mx)mx=1;
 var bars=rows.map(function(x){
  var sh=Math.max(2,Math.round((Number(x.sales)||0)/mx*100)),ph=Math.max(0,Math.round((Number(x.profit)||0)/mx*100));
  var lab=String(x.day||'');lab=lab.slice(8,10)+'/'+lab.slice(5,7);
  return '<div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;height:100%">'+
   '<div style="display:flex;align-items:flex-end;gap:2px;width:100%;justify-content:center;height:100%">'+
    '<i style="display:block;width:44%;max-width:14px;height:'+sh+'%;background:#3b2d28;border-radius:5px 5px 2px 2px"></i>'+
    '<i style="display:block;width:44%;max-width:14px;height:'+ph+'%;background:#c9a86a;border-radius:5px 5px 2px 2px"></i>'+
   '</div><span style="font-size:10px;color:#8a7a72;white-space:nowrap">'+esc(lab)+'</span></div>'}).join('');
 return '<div style="display:flex;align-items:flex-end;gap:5px;height:130px;margin:12px 0 4px">'+bars+'</div>'+
  '<div style="display:flex;gap:14px;font-size:11px;color:#7a6a62;margin:2px 0 0"><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:#3b2d28;margin-inline-end:4px"></i>المبيعات</span><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:#c9a86a;margin-inline-end:4px"></i>الأرباح</span></div>'+
  (opt.note?'<p class="sub" style="margin:6px 0 0">'+esc(opt.note)+'</p>':'');
}

function drawRep(){
 var t=$('#tab-rep');if(!t)return;
 if(t.dataset.built==='1'&&t.querySelector('#rp'))return;
 t.innerHTML='<div class="sec" style="margin-top:0"><div class="bh"><h2>التقارير</h2></div>'+
  '<div class="rqrow"><button class="btn sec rq" data-r="today">النهاردة</button><button class="btn sec rq" data-r="week">آخر ٧ أيام</button><button class="btn sec rq" data-r="month">الشهر</button></div>'+
  '<div class="two"><label>من (يوم/شهر/سنة)<input id="rfrom" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" value="'+T.ddmy(repRange.from)+'"></label><label>إلى (يوم/شهر/سنة)<input id="rto" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" value="'+T.ddmy(repRange.to)+'"></label></div>'+
  '<div class="rqrow" style="margin-top:10px"><button class="btn pri" id="rgo">اعرض التقرير</button><button class="btn sec" id="rxls">تنزيل Excel</button><button class="btn sec" id="rpdf">تنزيل PDF</button></div>'+
  '<div id="rp"><p class="sub">اختار المدة واضغط اعرض التقرير.</p></div></div>';
 t.querySelectorAll('.rq').forEach(function(b){b.onclick=function(){var k=b.dataset.r;
  if(k==='today')repRange={from:T.dkey(),to:T.dkey()};
  else if(k==='week'){var f=new Date();f.setDate(f.getDate()-6);repRange={from:T.dkey(f),to:T.dkey()}}
  else{repRange={from:T.dkey().slice(0,7)+'-01',to:T.dkey()}}
  $('#rfrom',t).value=T.ddmy(repRange.from);$('#rto',t).value=T.ddmy(repRange.to);repLoad()}});
 $('#rgo',t).onclick=function(){var f=T.dparse($('#rfrom',t).value),to=T.dparse($('#rto',t).value);
  if(!f||!to){T.toast('اكتب التاريخ بصيغة يوم/شهر/سنة');return}
  if(f>to){T.toast('تاريخ البداية بعد النهاية');return}
  repRange={from:f,to:to};repLoad()};
 $('#rxls',t).onclick=function(){repExcel()};
 $('#rpdf',t).onclick=function(){repPdf()};
 t.dataset.built='1';
 repLoad();
}
function repLoad(){
 var t=$('#tab-rep');if(!t||!$('#rp',t))return;
 if(!$('#rp',t).querySelector('.rcard'))$('#rp',t).innerHTML='<p class="sub">بيتحسب…</p>';
 A.call('boutique_reports2',{p_from:repRange.from,p_to:repRange.to}).then(function(r){repRender(r)},function(e){$('#rp',t).innerHTML='<p class="sub">'+esc(T.errMsg(e))+'</p>'});
}
function repRender(r){
 lastRep=r;
 var t=$('#tab-rep');if(!t)return;
 var s=r.sales||{},p=r.profit||{},h='';
 h+='<div class="rcard"><h3>المبيعات</h3><p class="sub">من '+T.ddmy(String(r['from']).slice(0,10))+' إلى '+T.ddmy(String(r['to']).slice(0,10))+'</p>'+
   repCard([['عدد الفواتير',s.count,'n'],['إجمالي المبيعات',s.total],['الخصومات',s.discount],['المرتجعات',s.returns],['الصافي بعد المرتجعات',s.net]])+'</div>';
 h+='<div class="rcard"><h3>حسب طريقة الدفع</h3>'+repCard([['نقدي',s.cash],['فودافون كاش',s.vodafone],['فيزا',s.visa]])+'</div>';
 h+='<div class="rcard"><h3>الربح</h3>'+repCard([['المبيعات',s.total],['تكلفة البضاعة',-p.cogs],['المصروفات',-p.expenses],['المرتجعات',-p.returns],['صافي الربح',p.net]])+'</div>';
 var bd=r.by_day||[];
 if(bd.length){
  var crows=bd.slice().sort(function(a,b){return String(a.day)<String(b.day)?-1:1}).map(function(d){return {day:d.day,sales:Number(d.total)||0,profit:profitOf(orders.filter(function(o){return o.day===d.day}))}});
  h+='<div class="rcard"><h3>المبيعات والأرباح يوم بيوم</h3>'+chartDays(crows)+'</div>';
 }
 if(bd.length){var dsum=0,dn=0;bd.forEach(function(d){dsum+=Number(d.total)||0;dn+=Number(d.count)||0});h+='<div class="rcard"><h3>يوم بيوم</h3><div class="rtab">'+bd.map(function(d){return '<div class="rtr"><span>'+T.dmy(d.day)+'</span><span>'+d.count+' فاتورة'+(Number(d.returns)?' · مرتجع '+repMoney(d.returns):'')+'</span><b>'+repMoney(d.total)+' ج.م</b></div>'}).join('')+'<div class="rtr tot"><span>الإجمالي</span><span>'+dn+' فاتورة</span><b>'+repMoney(dsum)+' ج.م</b></div></div></div>'}
 var tp=r.top||[];
 if(tp.length)h+='<div class="rcard"><h3>الأصناف الأكثر بيعًا</h3><div class="rtab">'+tp.map(function(x){return '<div class="rtr"><span>'+esc(x.name)+'</span><span>'+x.qty+' قطعة</span><b>'+repMoney(x.total)+' ج.م</b></div>'}).join('')+'</div></div>';
 var bc=r.by_cashier||[];
 if(bc.length)h+='<div class="rcard"><h3>حسب الكاشير</h3><div class="rtab">'+bc.map(function(x){return '<div class="rtr"><span>'+esc(x.cashier)+'</span><span>'+x.count+' فاتورة</span><b>'+repMoney(x.total)+' ج.م</b></div>'}).join('')+'</div></div>';
 var ls=r.low_stock||[];
 if(ls.length)h+='<div class="rcard"><h3>مخزون قليل</h3><div class="rtab">'+ls.map(function(x){return '<div class="rtr"><span>'+esc(x.item)+'</span><span>'+esc((x.size||'')+(x.color?' · '+x.color:''))+'</span><b>'+x.stock+'</b></div>'}).join('')+'</div></div>';
 var inv=orders.filter(function(o){return o.day>=repRange.from&&o.day<=repRange.to});
 h+='<div class="rcard"><h3>الفواتير ('+inv.length+')</h3><div class="rtab">'+(inv.slice(0,200).map(function(o){return '<div class="rtr"><span>#'+esc(o.order_no)+' · '+T.dmy(o.created_at)+'</span><span>'+esc(plabel(o.payment))+'</span><b>'+repMoney(o.total)+' ج.م</b></div>'}).join('')||'<p class="sub">مفيش فواتير في المدة دي.</p>')+'</div></div>';
 $('#rp',t).innerHTML=h;
}
function repSections(r){r=r||{};var s=r.sales||{},p=r.profit||{},out=[];
 function m(n){return repMoney(n)+' ج.م'}
 out.push({title:'المبيعات',rows:[['عدد الفواتير',String(s.count||0)],['إجمالي المبيعات',m(s.total)],['الخصومات',m(s.discount)],['المرتجعات',m(s.returns)],['الصافي بعد المرتجعات',m(s.net)]]});
 out.push({title:'حسب طريقة الدفع',rows:[['نقدي',m(s.cash)],['فودافون كاش',m(s.vodafone)],['فيزا',m(s.visa)]]});
 out.push({title:'الربح',rows:[['المبيعات',m(s.total)],['تكلفة البضاعة',m(-(p.cogs||0))],['المصروفات',m(-(p.expenses||0))],['المرتجعات',m(-(p.returns||0))],['صافي الربح',m(p.net)]]});
 var bd=r.by_day||[];if(bd.length)out.push({title:'يوم بيوم',rows:bd.map(function(d){return [T.dmy(d.day),(Number(d.count)||0)+' فاتورة'+(Number(d.returns)?' · مرتجع '+m(d.returns):'')+' · '+m(d.total)]})});
 var tp=r.top||[];if(tp.length)out.push({title:'الأكثر بيعًا',rows:tp.map(function(x){return [x.name,(Number(x.qty)||0)+' قطعة · '+m(x.total)]})});
 var bc=r.by_cashier||[];if(bc.length)out.push({title:'حسب الكاشير',rows:bc.map(function(x){return [x.cashier||'—',(Number(x.count)||0)+' فاتورة · '+m(x.total)]})});
 var ex=(typeof exs!=='undefined'?exs:[]).filter(function(e){return e.day>=repRange.from&&e.day<=repRange.to});
 if(ex.length){var pd=0,rt=0;ex.forEach(function(e){var d=Number(e.diff)||0;if(d>0)pd+=d;else rt-=d});out.push({title:'التبديلات',rows:[['عدد التبديلات',String(ex.length)],['فرق اتحصّل من العملاء',m(pd)],['فرق رجع للعملاء',m(rt)]]})}
 return out}
function repExcel(){
 var inv=orders.filter(function(o){return o.day>=repRange.from&&o.day<=repRange.to});
 var sum=[['البند','القيمة']];
 repSections(lastRep).forEach(function(s){sum.push([s.title,'']);s.rows.forEach(function(r){sum.push([r[0],r[1]])})});
 var daySheet=[['اليوم','عدد الفواتير','المرتجعات','الإجمالي']];
 ((lastRep||{}).by_day||[]).forEach(function(d){daySheet.push([d.day,Number(d.count)||0,Number(d.returns)||0,Number(d.total)||0])});
 var invSheet=[['رقم الفاتورة','التاريخ','الوقت','طريقة الدفع','الإجمالي','الكاشير','الحالة','الأصناف']];
 inv.slice().sort(function(a,b){return (a.order_no||0)-(b.order_no||0)}).forEach(function(o){
  var st=o.status==='cancelled'?'ملغاة':(o.status==='deleted'?'ممسوحة':(o.status==='done'?'مكتملة':String(o.status||'')));
  invSheet.push([o.order_no||'',o.day||'',String(o.created_at||'').slice(11,16),T.pname(o.payment),Number(o.total)||0,o.cashier||'',st,(o.lines||[]).map(function(l){return l.name+(l.size?' '+l.size:'')+' ×'+l.qty}).join(' | ')]);
 });
 T.saveBlob(T.xlsx([{name:'ملخص',head:true,rows:sum},{name:'يوم بيوم',head:true,rows:daySheet},{name:'الفواتير',head:true,rows:invSheet}]),'boutique-report-'+repRange.from+'_'+repRange.to+'.xlsx');
 T.toast('اتنزل ملف Excel');
}
function repPdf(){
 var secs=repSections(lastRep);
 var ready=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
 T.toast('بيتحضّر ملف PDF…');
 ready.then(function(){
  T.reportPdf({shop:(settings&&settings.name)||T.shopName||'',title:'تقرير المبيعات',sub:'من '+T.ddmy(repRange.from)+' إلى '+T.ddmy(repRange.to),sections:secs,file:'boutique-report-'+repRange.from+'_'+repRange.to+'.pdf'});
 });
}
function repCsv(){
 var inv=orders.filter(function(o){return o.day>=repRange.from&&o.day<=repRange.to});
 if(!inv.length){T.toast('مفيش فواتير في المدة دي');return}
 var rows=[['رقم الفاتورة','التاريخ','الوقت','طريقة الدفع','نقدي','فودافون كاش','فيزا','الخصم','الإجمالي','الكاشير','الأصناف']];
 inv.slice().sort(function(a,b){return (a.order_no||0)-(b.order_no||0)}).forEach(function(o){
  var its=(o.lines||[]).map(function(l){return l.name+(l.size?' '+l.size:'')+' ×'+l.qty}).join(' | ');
  rows.push([o.order_no||'',o.day||'',(o.created_at||'').slice(11,16),T.pname(o.payment),
   o.payment==='cash'?(o.cash_amount||o.total):(o.payment==='split'?(o.cash_amount||0):''),
   o.payment==='vodafone'?o.total:'',
   o.payment==='visa'?(o.visa_amount||o.total):(o.payment==='split'?(o.visa_amount||0):''),
   o.discount||0,o.total||0,o.cashier||'',its]);
 });
 var csv=rows.map(function(r){return r.map(function(c){var v=String(c==null?'':c);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')}).join('\r\n');
 var blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='فواتير-'+repRange.from+'-'+repRange.to+'.csv';
 document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000);
 T.toast('اتنزل ملف الفواتير');
}
function repPrint(){
 var w=window.open('','_blank');if(!w){T.toast('المتصفح منع فتح نافذة الطباعة');return}
 var t=$('#tab-rep'),body=t?t.innerHTML:'';
 w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير</title><style>body{font-family:system-ui,sans-serif;padding:18px;color:#241b19}h3{margin:14px 0 6px;font-size:15px}.sub{color:#7a6a62;font-size:12px;margin:0 0 6px}.rpr,.rtr{display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:5px 0;font-size:13px}.rcard{page-break-inside:avoid;margin-bottom:10px}.rqrow,.two,.btn{display:none!important}</style></head><body>'+body+'</body></html>');
 w.document.close();setTimeout(function(){w.focus();w.print()},400);
}
(function(){var o=drawAll;drawAll=function(){var y=window.scrollY;o();if(window.scrollY!==y)window.scrollTo(0,y);if(curTab==='rep')drawRep()}})();
document.querySelector('.tabs').addEventListener('click',function(){if(curTab==='rep')drawRep()});
var _drawAcct=drawAcct;
drawAcct=function(force){_drawAcct(force);var t=$('#tab-acct');if(!t||!t.querySelector('.ac')||t.querySelector('#bkcard'))return;
 var d=document.createElement('div');d.id='bkcard';d.className='sec ac';
 d.innerHTML='<h3>نسخة احتياطية</h3><p class="sub">نزّل نسخة من كل بيانات المحل (أصناف ومقاسات ومخزون، فواتير، عملاء، ورديات) واحتفظ بيها. الاستعادة بترجّع البيانات دي مكان اللي موجود دلوقتي.</p><div class="rqrow"><button class="btn pri" id="bkup">نزّل نسخة</button><button class="btn sec" id="rstpick">استعادة من ملف</button></div><input type="file" id="rstf" accept="application/json,.json" style="display:none"><div class="err" id="bke"></div>';
 t.appendChild(d);
 $('#bkup',d).onclick=function(){var b=this;b.disabled=true;b.textContent='بيتجهز…';
  A.call('boutique_backup',{}).then(function(j){var blob=new Blob([JSON.stringify(j)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='نسخة-چوو-'+T.dkey()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},3000);b.disabled=false;b.textContent='نزّل نسخة';$('#bke',d).textContent='اتنزلت النسخة: نسخة-چوو-'+T.dkey()+'.json';T.toast('اتنزلت النسخة')},function(e){b.disabled=false;b.textContent='نزّل نسخة';$('#bke',d).textContent=T.errMsg(e)})};
 $('#rstpick',d).onclick=function(){$('#rstf',d).click()};
 $('#rstf',d).onchange=function(){var f=this.files[0];if(!f)return;
  if(!confirm('الاستعادة هتمسح الأصناف والفواتير والعملاء الموجودين دلوقتي وتجيب اللي في الملف. تكمل؟')){this.value='';return}
  var rd2=new FileReader();rd2.onload=function(){var j;try{j=JSON.parse(rd2.result)}catch(e){$('#bke',d).textContent='الملف مش مقروء';return}
   $('#bke',d).textContent='بيسترجع…';
   A.call('boutique_restore',{p:j}).then(function(res){$('#bke',d).textContent='';T.toast('اترجعت النسخة: '+res.items+' صنف · '+res.orders+' فاتورة');load()},function(e){$('#bke',d).textContent=T.errMsg(e)})};
  rd2.readAsText(f)};
};

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});
if(A.get())start();else showLogin();
})();
