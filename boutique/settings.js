/* الإعدادات: كلمة السر، المحل والفاتورة، المستخدمين، النسخة الاحتياطية */
(function(g){'use strict';
var T=g.TC,$=T.$,esc=T.esc,A=T.Auth;

function open(tab){
 var m=T.modal('<h2>الإعدادات</h2><p class="sub">كل حاجة تخص المحل والحساب في مكان واحد.</p>'+
  '<div class="chips" id="stnav"><button class="chip on" data-s="pw">كلمة السر</button><button class="chip" data-s="shop">المحل والفاتورة</button><button class="chip" data-s="users">المستخدمين</button><button class="chip" data-s="perm">الصلاحيات</button><button class="chip" data-s="backup">نسخة احتياطية</button></div>'+
  '<div id="stbody"></div><button class="lnk" id="stx">إغلاق</button>');
 m.querySelector('#stx').onclick=m.close;
 var nav=m.querySelector('#stnav'),box=m.querySelector('#stbody');
 nav.onclick=function(e){var b=e.target.closest('[data-s]');if(!b)return;
  [].slice.call(nav.querySelectorAll('.chip')).forEach(function(x){x.classList.toggle('on',x===b)});
  draw(b.dataset.s)};
 function draw(s){box.innerHTML='';
  if(s==='shop')shop(box);else if(s==='users')users(box);else if(s==='perm')perm(box);else if(s==='backup')backup(box);else pw(box)}
 draw(tab||'pw');
}

function perm(box){
 box.innerHTML='<p class="sub">كل الصلاحيات مفتوحة من الأول. اقفل أي حاجة تحب تمنعها، والتغيير بيتطبق على كل الأجهزة.</p><div id="pmf"><p class="sub">بيتحمّل…</p></div>';
 T.rpc('boutique_get_perms',{}).then(function(p){p=p||{};
  var rows=[['profit','يشوف الأرباح والتقارير'],['cancel','يلغي فاتورة بسبب'],['del','يمسح فاتورة (بتتسجل في السجل)'],['price','يغيّر أسعار الأصناف']];
  box.querySelector('#pmf').innerHTML=rows.map(function(r){var on=p[r[0]]!==false;
   return '<label style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 2px;border-bottom:1px solid var(--line);font-weight:700"><span>'+r[1]+'</span><input type="checkbox" data-k="'+r[0]+'"'+(on?' checked':'')+' style="width:22px;height:22px;flex:0 0 auto"></label>'}).join('')+
   '<button class="btn pri block" id="pmsave" style="margin-top:14px">حفظ الصلاحيات</button><div class="err" id="pmerr"></div>';
  box.querySelector('#pmsave').onclick=function(){var b=this;b.disabled=true;var o={};
   [].slice.call(box.querySelectorAll('[data-k]')).forEach(function(i){o[i.dataset.k]=!!i.checked});
   A.call('boutique_set_perms',{p:o}).then(function(r){try{Store.setPerms(r||o)}catch(e){}b.disabled=false;box.querySelector('#pmerr').textContent='';T.toast('اتحفظت الصلاحيات')},function(er){b.disabled=false;box.querySelector('#pmerr').textContent=T.errMsg(er)})}
 },function(e){box.querySelector('#pmf').innerHTML='<div class="err">'+esc(T.errMsg(e))+'</div>'});
}

function pw(box){
 box.innerHTML='<p class="sub">غيّر كلمة السر بتاعتك. لو غيّرت اسم المستخدم، هتدخل بيه من المرة الجاية.</p>'+
  '<form id="pwf"><label>كلمة السر الحالية<input id="cp" type="password" autocomplete="current-password" required></label>'+
  '<label>اسم المستخدم الجديد (اختياري)<input id="cu" autocapitalize="off" autocomplete="username"></label>'+
  '<label>كلمة السر الجديدة<input id="np" type="password" autocomplete="new-password" required></label>'+
  '<label>تأكيد كلمة السر الجديدة<input id="np2" type="password" autocomplete="new-password" required></label>'+
  '<div class="err" id="pwe"></div><button class="btn pri block" type="submit">حفظ</button></form>';
 var f=box.querySelector('#pwf');
 f.onsubmit=function(ev){ev.preventDefault();
  var e=box.querySelector('#pwe'),b=f.querySelector('button'),a=box.querySelector('#np').value,c=box.querySelector('#np2').value;
  e.textContent='';
  if(a.length<4){e.textContent='كلمة السر الجديدة ٤ حروف على الأقل';return}
  if(a!==c){e.textContent='كلمتين السر مش زي بعض';return}
  b.disabled=true;
  A.call('boutique_change',{cur_p:box.querySelector('#cp').value,new_u:box.querySelector('#cu').value.trim(),new_p:a}).then(function(r){
   if(r&&r.token)A.set(r.token);
   b.disabled=false;f.reset();T.toast('اتغيرت كلمة السر');
  },function(er){b.disabled=false;e.textContent=T.errMsg(er)})};
}

function shop(box){
 box.innerHTML='<p class="sub">دي البيانات اللي بتطبع على الفاتورة.</p><div class="err" id="sperr"></div><div id="spf"><p class="sub">بيتحمّل…</p></div>';
 T.rpc('boutique_get_settings',{}).then(function(s){s=s||{};
  var logo=s.logo||'';
  box.querySelector('#spf').innerHTML=
   '<label>تليفون المحل<input id="sph" dir="ltr" inputmode="tel" value="'+esc(s.phone||'')+'"></label>'+
   '<label>العنوان<input id="sad" value="'+esc(s.addr||'')+'"></label>'+
   '<div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>الرقم الضريبي<input id="stn" dir="ltr" value="'+esc(s.tax_no||'')+'"></label>'+
   '<label>نسبة الضريبة ٪<input id="str" type="number" min="0" max="99" step="0.5" dir="ltr" value="'+esc(String(s.tax_rate==null?0:s.tax_rate))+'"></label></div>'+
   '<label>مقاس ورق الطباعة<select id="stpaper">'+[['80','80 مم (الافتراضي)'],['58','58 مم (صغير)'],['a4','A4']].map(function(o){return '<option value="'+o[0]+'"'+(String(s.paper||'80')===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'+
   '<label>بادئة الباركود (تتكتب تلقائيًا للأصناف الجديدة)<input id="sbc" dir="ltr" maxlength="12" value="'+esc(s.barcode_prefix||'')+'" placeholder="مثلًا: JO-"></label>'+
   '<label>كلمة تحت الفاتورة<input id="sft" value="'+esc(s.footer||'')+'"></label>'+
   '<div style="display:flex;align-items:center;gap:12px;margin:4px 0 16px"><div id="slg" style="width:64px;height:64px;border-radius:16px;overflow:hidden;background:#f3ece4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#8a7a6d;flex:0 0 auto">'+(logo?'<img src="'+logo+'" alt="" style="width:100%;height:100%;object-fit:cover">':'لوجو')+'</div><button type="button" class="btn sec sm" id="slgb">تغيير اللوجو</button><input type="file" id="slgf" accept="image/*" hidden></div>'+
   '<button class="btn pri block" id="spsave">حفظ البيانات</button>';
  box.querySelector('#slgb').onclick=function(){box.querySelector('#slgf').click()};
  box.querySelector('#slgf').onchange=function(){var f=this.files&&this.files[0];if(!f)return;
   T.pickImage(f,420,function(d){logo=d;box.querySelector('#slg').innerHTML='<img src="'+d+'" alt="" style="width:100%;height:100%;object-fit:cover">'})};
  box.querySelector('#spsave').onclick=function(){
   var b=this;b.disabled=true;
   var d={phone:box.querySelector('#sph').value.trim(),addr:box.querySelector('#sad').value.trim(),
    tax_no:box.querySelector('#stn').value.trim(),
    tax_rate:Math.max(0,Math.min(99,parseFloat(box.querySelector('#str').value)||0)),
    paper:(box.querySelector('#stpaper')||{value:'80'}).value,
    barcode_prefix:box.querySelector('#sbc').value.trim(),
    footer:box.querySelector('#sft').value.trim()};
   A.call('boutique_set_receipt',{d:d}).then(function(){
    return A.call('boutique_set_settings',{nm:T.shopName,lg:logo})}).then(function(){
    b.disabled=false;box.querySelector('#sperr').textContent='';T.toast('اتحفظت بيانات المحل');
   },function(er){b.disabled=false;box.querySelector('#sperr').textContent=T.errMsg(er)})};
 },function(e){box.querySelector('#spf').innerHTML='<div class="err">'+esc(T.errMsg(e))+'</div>'});
}

function users(box){
 box.innerHTML='<p class="sub">أي حساب بيدخل يقدر يبيع ويفتح السجل والورديات والتقارير. اللي هنا بيتحكم في مين يدخل النظام.</p><div id="usl"><p class="sub">بيتحمّل…</p></div><button class="btn sec block" id="uadd" style="margin-top:10px">+ مستخدم جديد</button>';
 var list=box.querySelector('#usl');
 function draw(){A.call('boutique_users_list',{}).then(function(l){l=l||[];
  list.innerHTML=l.length?l.map(function(u){return '<div class="urow"><div><b>'+esc(u.username)+'</b><small>'+(u.active?'نشط':'موقوف')+'</small></div><div class="uact"><button class="mini" data-ue="'+esc(u.id)+'">تعديل</button><button class="mini" data-ud="'+esc(u.id)+'">حذف</button></div></div>'}).join(''):'<p class="sub">مفيش مستخدمين غير حسابك.</p>';
  list.onclick=function(e){var b=e.target.closest('[data-ue],[data-ud]');if(!b)return;
   var u=l.filter(function(x){return x.id===(b.dataset.ue||b.dataset.ud)})[0];if(!u)return;
   if(b.dataset.ue)return edit(u);
   if(!confirm('تحذف حساب '+u.username+'؟'))return;
   A.call('boutique_user_delete',{uid:u.id}).then(function(){T.toast('اتحذف');draw()},function(er){T.toast(T.errMsg(er))})};
 },function(e){list.innerHTML='<div class="err">'+esc(T.errMsg(e))+'</div>'})}
 function edit(u){
  var mm=T.modal('<h2>'+(u?'تعديل '+esc(u.username):'مستخدم جديد')+'</h2><p class="sub">اسم مستخدم وكلمة سر بيدخل بيهم على النظام.</p>'+
   '<label>اسم المستخدم<input id="nu" autocapitalize="off" value="'+esc(u?u.username:'')+'"></label>'+
   '<label>كلمة السر'+(u?' (سيبها فاضية لو مش هتتغير)':'')+'<input id="np" type="password" autocomplete="new-password"></label>'+
   (u?'<label class="chk"><input type="checkbox" id="na"'+(u.active?' checked':'')+'> الحساب شغال</label>':'')+
   '<div class="err" id="ne"></div><div class="row2"><button class="btn sec" id="nc">إلغاء</button><button class="btn pri" id="ns">حفظ</button></div>','narrow');
  mm.querySelector('#nc').onclick=mm.close;
  mm.querySelector('#ns').onclick=function(){var d={username:mm.querySelector('#nu').value.trim(),password:mm.querySelector('#np').value};
   if(u){d.id=u.id;d.active=!!mm.querySelector('#na').checked}
   var b=this;b.disabled=true;
   A.call('boutique_user_save',{d:d}).then(function(){mm.close();T.toast(u?'اتعدل':'اتضاف المستخدم');draw()},
    function(er){b.disabled=false;mm.querySelector('#ne').textContent=er.code==='taken'?'الاسم ده مستخدم':T.errMsg(er)})}}
 box.querySelector('#uadd').onclick=function(){edit(null)};
 draw();
}

function backup(box){
 box.innerHTML='<h3 style="font-size:15px;font-weight:900;margin-bottom:4px">نسخة احتياطية من بيانات المحل</h3>'+
  '<p class="sub">بتحفظ الأصناف والأقسام والعملاء والفواتير والورديات والمصروفات والمرتجعات وبيانات الفاتورة في ملف واحد على جهازك.</p>'+
  '<button class="btn pri block" id="bkdl">تنزيل نسخة احتياطية</button>'+
  '<h3 style="font-size:15px;font-weight:900;margin:20px 0 4px">استرجاع من ملف</h3>'+
  '<p class="sub">بيرجّع بيانات المحل زي ما كانت في الملف. البيانات الحالية بتتستبدل.</p>'+
  '<input type="file" id="bkin" accept="application/json,.json" hidden><button type="button" class="btn sec block" id="bkpick">اختار ملف النسخة</button><div class="sub" id="bkname" style="margin:8px 0 10px">مفيش ملف مختار</div><button class="btn sec block" id="bkrs" disabled>استرجاع</button>'+
  '<div class="ok" id="bkok"></div><div class="err" id="bke"></div>';
 var data=null,inp=box.querySelector('#bkin'),rs=box.querySelector('#bkrs');
 box.querySelector('#bkpick').onclick=function(){inp.click()};
 inp.onchange=function(){var f=this.files&&this.files[0];data=null;rs.disabled=true;box.querySelector('#bke').textContent='';
  box.querySelector('#bkname').textContent=f?f.name:'مفيش ملف مختار';
  if(!f)return;var r=new FileReader();
  r.onload=function(){try{var j=JSON.parse(r.result);
    if(!j||j.app!=='choo-boutique'){box.querySelector('#bke').textContent='الملف ده مش نسخة احتياطية من چوو';return}
    data=j;rs.disabled=false;T.toast('الملف جاهز')}
   catch(e){box.querySelector('#bke').textContent='الملف مش مقروء'}};
  r.readAsText(f)};
 box.querySelector('#bkdl').onclick=function(){var b=this;b.disabled=true;
  A.call('boutique_backup',{},30000).then(function(d){
   var s=JSON.stringify(d),bl=new Blob([s],{type:'application/json'}),u=URL.createObjectURL(bl);
   var a=document.createElement('a');a.href=u;a.download='choo-backup-'+T.dkey()+'.json';document.body.appendChild(a);a.click();a.remove();
   setTimeout(function(){URL.revokeObjectURL(u)},5000);
   b.disabled=false;box.querySelector('#bkok').textContent='اتنزلت النسخة الاحتياطية على جهازك: choo-backup-'+T.dkey()+'.json';box.querySelector('#bke').textContent='';T.toast('اتنزلت النسخة الاحتياطية');
  },function(er){b.disabled=false;box.querySelector('#bkok').textContent='';box.querySelector('#bke').textContent=T.errMsg(er);T.toast(T.errMsg(er))})};
 rs.onclick=function(){if(!data)return;
  if(!confirm('هيتم استبدال بيانات المحل الحالية باللي في الملف. متأكد؟'))return;
  var b=this;b.disabled=true;
  A.call('boutique_restore',{p:data},60000).then(function(r){
   T.toast('اترجعت البيانات: '+r.items+' صنف، '+r.orders+' فاتورة');
   setTimeout(function(){location.reload()},1200);
  },function(er){b.disabled=false;box.querySelector('#bke').textContent=T.errMsg(er)})};
}

g.TC.Settings={open:open};
})(window);
