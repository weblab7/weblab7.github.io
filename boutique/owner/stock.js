/* الموردين والمشتريات وحركة المخزون والمخزون القليل */
(function(g){
 'use strict';
 var T=g.TC,$=function(s,r){return (r||document).querySelector(s)},esc=T.esc,fmt=T.fmt,A=T.Auth;
 function call(n,a,ms){return A.call(n,a||{},ms||12000)}
 function today(){return T.dkey()}
 function modal(html,cls){return T.modal(html,cls)}
 function closeBtn(m,id,txt){var b=$('#'+id,m);if(b)b.onclick=m.close;return b}

 /* الموردين */
 function suppliers(){
  var m=modal('<h2>الموردين</h2><p class="sub">اللي بتضيفه هنا بيظهر في شاشة المشتريات عشان تربط كل فاتورة شراء بموردها.</p><div id="slist"><div class="empty-note">بيحمّل…</div></div><button class="btn pri block" id="sadd" style="margin-top:10px">+ مورد جديد</button><button class="btn sec block" id="sclose" style="margin-top:8px">تمام</button>');
  closeBtn(m,'sclose');
  $('#sadd',m).onclick=function(){supForm(null,draw)};
  function draw(){
   call('boutique_suppliers_list',{}).then(function(a){
    a=a||[];var t=$('#slist',m);
    if(!a.length){t.innerHTML='<div class="empty-note">لسه مفيش موردين. اضغط «مورد جديد».</div>';return}
    t.innerHTML=a.map(function(s){return '<div class="irow xrow" data-s="'+esc(s.id)+'"><div class="iin"><b>'+esc(s.name)+'</b><span>'+esc(s.phone||'من غير رقم')+(s.note?' · '+esc(s.note):'')+'</span></div><div class="iac"><button class="mini" data-e="'+esc(s.id)+'">تعديل</button><button class="mini dng" data-x="'+esc(s.id)+'">حذف</button></div></div>'}).join('');
    t.querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){supForm(a.filter(function(s){return s.id===b.dataset.e})[0],draw)}});
    t.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){
     var s=a.filter(function(x){return x.id===b.dataset.x})[0];
     var c=modal('<h2>حذف المورد</h2><p class="sub">هيتشال «'+esc(s?s.name:'')+'» من قائمة الموردين. فواتير الشراء القديمة مش هتتأثر.</p><div class="row2"><button class="btn sec" id="c1">رجوع</button><button class="btn dng" id="c2">احذف</button></div>','narrow');
     $('#c1',c).onclick=c.close;$('#c2',c).onclick=function(){call('boutique_supplier_delete',{sid:b.dataset.x}).then(function(){c.close();T.toast('اتحذف المورد');draw()},function(e){c.close();T.toast(T.errMsg(e))})};}});
   },function(){var t=$('#slist',m);if(t)t.innerHTML='<div class="empty-note">مفيش اتصال دلوقتي</div>'});
  }
  draw();
 }
 function supForm(s,after){
  var m=modal('<h2>'+(s?'تعديل مورد':'مورد جديد')+'</h2><label>اسم المورد<input id="sn" value="'+esc(s?s.name:'')+'" placeholder="مثلًا: مصنع النيل للقطن"></label><label>التليفون<input id="sp" dir="ltr" inputmode="tel" value="'+esc(s&&s.phone?s.phone:'')+'" placeholder="01xxxxxxxxx"></label><label>ملاحظة<input id="snt" value="'+esc(s&&s.note?s.note:'')+'" placeholder="مثلًا: بيورد كل تلاتاء"></label><div class="err" id="se"></div><div class="row2"><button class="btn sec" id="sc">إلغاء</button><button class="btn pri" id="ss">حفظ</button></div>');
  $('#sc',m).onclick=m.close;
  $('#ss',m).onclick=function(){
   var nm=$('#sn',m).value.trim();if(!nm){$('#se',m).textContent='اكتب اسم المورد';return}
   var b=this;b.disabled=true;
   call('boutique_supplier_save',{s:{id:s?s.id:'',name:nm,phone:$('#sp',m).value.trim(),note:$('#snt',m).value.trim()}}).then(function(){m.close();T.toast(s?'اتحفظ المورد':'اتضاف المورد');after&&after()},function(e){b.disabled=false;$('#se',m).textContent=T.errMsg(e)});
  };
 }

 /* المشتريات */
 function purchases(items,variants){
  var m=modal('<h2>المشتريات</h2><p class="sub">كل فاتورة شراء بتزوّد مخزون المقاسات اللي فيها وتسجّل حركة في المخزون.</p><div id="plist"><div class="empty-note">بيحمّل…</div></div><button class="btn pri block" id="pnew" style="margin-top:10px">+ فاتورة شراء</button><button class="btn sec block" id="pclose" style="margin-top:8px">تمام</button>');
  closeBtn(m,'pclose');
  $('#pnew',m).onclick=function(){purForm(items,variants,draw)};
  function draw(){
   call('boutique_purchases_list',{p_limit:60}).then(function(a){
    a=a||[];var t=$('#plist',m);
    if(!a.length){t.innerHTML='<div class="empty-note">لسه مفيش فواتير شراء. اضغط «فاتورة شراء».</div>';return}
    t.innerHTML=a.map(function(p){
     var lines=(p.lines||[]).length;
     return '<div class="irow xrow"><div class="iin"><b>'+esc(p.supplier_name||'من غير مورد')+'</b><span>'+T.ddmy(p.day||'')+' · '+lines+' سطر · مدفوع '+fmt(p.paid||0)+' من '+fmt(p.total||0)+' ج.م</span></div><div class="ipr">'+fmt(p.total||0)+'<small>ج.م</small></div></div>';
    }).join('');
   },function(){var t=$('#plist',m);if(t)t.innerHTML='<div class="empty-note">مفيش اتصال دلوقتي</div>'});
  }
  draw();
 }
 function purForm(items,variants,after){
  var lines=[],m=modal('<h2>فاتورة شراء</h2><div class="two"><label>المورد<select id="psup"><option value="">من غير مورد</option></select></label><label>التاريخ<input id="pday" inputmode="numeric" value="'+T.ddmy(today())+'"></label></div><label>ملاحظة<input id="pnote" placeholder="مثلًا: بضاعة صيف ٢٠٢٧"></label><div class="vbox"><b>الأصناف</b><p class="sub">اختار الصنف والمقاس والكمية، واضغط «زود السطر».</p><div class="two3"><label>الصنف<select id="pvar"></select></label><label>الكمية<input id="pqty" type="number" min="1" inputmode="numeric" value="1"></label><label>&nbsp;<button type="button" class="btn sec" id="padd">زود السطر</button></label></div><div id="plines"></div></div><div class="two"><label>الإجمالي (ج.م)<input id="ptot" type="number" min="0" inputmode="decimal" value="0"></label><label>المدفوع (ج.م)<input id="ppaid" type="number" min="0" inputmode="decimal" value="0"></label></div><div class="err" id="pe"></div><div class="row2"><button class="btn sec" id="pc">إلغاء</button><button class="btn pri" id="ps">حفظ الفاتورة</button></div>');
  $('#pc',m).onclick=m.close;
  call('boutique_suppliers_list',{}).then(function(a){var s=$('#psup',m);(a||[]).forEach(function(x){var o=document.createElement('option');o.value=x.id;o.textContent=x.name;s.appendChild(o)})},function(){});
  var opts=[];
  items.forEach(function(it){
   var vs=variants.filter(function(v){return v.item_id===it.id});
   if(!vs.length)opts.push({v:'',label:it.name,cost:Number(it.cost)||0,item:it});
   else vs.forEach(function(v){opts.push({v:v.id,label:it.name+' — '+(v.size||'')+(v.color?' / '+v.color:'')+' (مخزون '+v.stock+')',cost:Number(it.cost)||0,item:it,variant:v})});
  });
  var sel=$('#pvar',m);
  if(!opts.length){sel.innerHTML='<option value="">ضيف أصناف الأول</option>'}
  else sel.innerHTML=opts.map(function(o,i){return '<option value="'+i+'">'+esc(o.label)+'</option>'}).join('');
  function drawLines(){
   var t=$('#plines',m);
   if(!lines.length){t.innerHTML='<div class="empty-note">لسه مفيش سطور.</div>'}
   else t.innerHTML=lines.map(function(l,i){return '<div class="pline" data-i="'+i+'"><span class="pl">'+esc(l.label)+'</span><input class="vq pq" type="number" min="1" inputmode="numeric" value="'+l.qty+'" data-q="'+i+'"><button type="button" class="mini dng" data-rm="'+i+'">حذف السطر</button></div>'}).join('');
   t.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){lines.splice(+b.dataset.rm,1);drawLines();tot()}});
   t.querySelectorAll('[data-q]').forEach(function(inp){inp.oninput=function(){lines[+inp.dataset.q].qty=Math.max(1,parseInt(inp.value)||1);tot()}});
  }
  var paidTouched=false;
  $('#ppaid',m).oninput=function(){paidTouched=true};
  function tot(){var s=0;lines.forEach(function(l){s+=l.qty*(l.cost||0)});$('#ptot',m).value=Math.round(s*100)/100;if(!paidTouched)$('#ppaid',m).value=$('#ptot',m).value;drawLines()}
  $('#padd',m).onclick=function(){
   if(!opts.length)return;
   var o=opts[+sel.value];if(!o)return;
   var q=Math.max(1,parseInt($('#pqty',m).value)||1);
   var ex=lines.filter(function(l){return l.variant_id===o.v}).length;
   lines.push({variant_id:o.v||'',item_id:o.item.id,label:o.label,qty:q,cost:o.cost});
   $('#pqty',m).value=1;tot();
  };
  drawLines();
  $('#ps',m).onclick=function(){
   if(!lines.length){$('#pe',m).textContent='زود سطر واحد على الأقل';return}
   var d=$('#pday',m).value.trim(),p=T.dparse(d);if(!p){$('#pe',m).textContent='التاريخ بصيغة يوم/شهر/سنة';return}
   var sup=$('#psup',m),sname=sup.value?sup.options[sup.selectedIndex].textContent:'';
   var b=this;b.disabled=true;
   call('boutique_purchase_save',{p:{id:'',day:p,supplier_id:sup.value,supplier_name:sname,total:Number($('#ptot',m).value)||0,paid:Number($('#ppaid',m).value)||0,note:$('#pnote',m).value.trim(),device:'owner',lines:lines.map(function(l){return {variant_id:l.variant_id,qty:l.qty}})}}).then(function(){m.close();T.toast('اتسجلت فاتورة الشراء');after&&after()},function(e){b.disabled=false;$('#pe',m).textContent=T.errMsg(e)});
  };
 }

 /* حركة المخزون */
 var RMAP={sale:'بيع',cancel:'إلغاء فاتورة',delete:'مسح فاتورة',purchase:'فاتورة شراء',add:'إضافة صنف',edit:'تعديل صنف',import:'استيراد',stock:'جرد',adjust:'تسوية',return:'مرتجع'};
 function rlab(r){r=String(r||'').trim();if(!r)return 'حركة مخزون';var k=r.toLowerCase();return RMAP[k]||r}
 function moves(){
  var m=modal('<h2>حركة المخزون</h2><p class="sub">كل زيادة أو نقص في مخزون أي مقاس، ومين عملها وليه.</p><div id="mlist"><div class="empty-note">بيحمّل…</div></div><button class="btn sec block" id="mclose" style="margin-top:10px">تمام</button>');
  closeBtn(m,'mclose');
  call('boutique_moves_list',{p_limit:120}).then(function(a){
   a=a||[];var t=$('#mlist',m);
   if(!a.length){t.innerHTML='<div class="empty-note">لسه مفيش حركات مخزون.</div>';return}
   t.innerHTML=a.map(function(x){
    var d=Number(x.delta)||0;
    return '<div class="irow xrow"><div class="iin"><b>'+esc(x.item||'صنف محذوف')+'</b><span>'+esc(rlab(x.reason))+' · '+T.dmy(x.created_at)+' '+T.hm(x.created_at)+(x.user?' · '+esc(x.user):'')+'</span></div><div class="ipr" style="color:'+(d<0?'var(--bad)':'var(--ink)')+'">'+(d>0?'+':'')+d+'</div></div>';
   }).join('');
  },function(){var t=$('#mlist',m);if(t)t.innerHTML='<div class="empty-note">مفيش اتصال دلوقتي</div>'});
 }

 /* مخزون قليل */
 function low(items,variants){
  var m=modal('<h2>مخزون قليل</h2><p class="sub">المقاسات اللي وصلت لحد التنبيه أو أقل. ظبّط الحد لكل صنف من شاشة الصنف.</p><div id="llist"></div><button class="btn sec block" id="lclose" style="margin-top:10px">تمام</button>');
  closeBtn(m,'lclose');
  var rows=[];
  items.forEach(function(it){
   var th=Number(it.low_stock!=null?it.low_stock:3),vs=variants.filter(function(v){return v.item_id===it.id});
   if(!vs.length){rows.push({name:it.name,label:'من غير مقاسات',stock:null,th:th});return}
   vs.forEach(function(v){if((Number(v.stock)||0)<=th)rows.push({name:it.name,label:(v.size||'')+(v.color?' / '+v.color:''),stock:Number(v.stock)||0,th:th})});
  });
  var t=$('#llist',m);
  if(!rows.length){t.innerHTML='<div class="emptyc"><b>كل المقاسات فوق حد التنبيه</b>مفيش حاجة محتاجة طلب دلوقتي.</div>';return}
  t.innerHTML=rows.map(function(r){return '<div class="irow xrow"><div class="iin"><b>'+esc(r.name)+'</b><span>'+esc(r.label)+' · الحد '+r.th+'</span></div><div class="ipr" style="color:var(--bad)">'+(r.stock==null?'—':r.stock)+'</div></div>'}).join('');
 }

 g.StockUI={suppliers:suppliers,purchases:purchases,moves:moves,low:low};
})(window);
