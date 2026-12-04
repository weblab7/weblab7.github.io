/* WebLab POS — cashier logic */
const $ = function (s, r) { return (r || document).querySelector(s); };
const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function toast(msg) {
  var d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(function () { d.classList.add('on'); }, 20);
  setTimeout(function () { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); }, 2100);
}
function money(n) { return (Math.round(Number(n) * 100) / 100).toLocaleString('en-US'); }
function catName(c) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === c) return CATS[i][1]; return c; }
function payName(p) { return (p || 'cash') === 'cash' ? 'نقدي' : 'فودافون كاش'; }

var state = { cat: 'all', q: '', lines: [], pay: 'cash', day: todayKey() };

/* ---------- sync pill ---------- */
window.updateSyncUI = function () {
  var p = $('#sync'); if (!p) return;
  var q = DB.queue.length, on = navigator.onLine;
  p.className = 'pill' + (!on ? ' off' : (q ? ' pend' : ''));
  p.querySelector('span').textContent = !on ? 'غير متصل — يُحفظ محليًا' : (q ? q + ' بانتظار المزامنة' : 'متصل بالسحابة');
};

/* ---------- render ---------- */
function renderChips() {
  var html = '<button class="chip' + (state.cat === 'all' ? ' on' : '') + '" data-cat="all">الكل</button>';
  CATS.forEach(function (c) {
    html += '<button class="chip' + (state.cat === c[0] ? ' on' : '') + '" data-cat="' + c[0] + '">' + esc(c[1]) + '</button>';
  });
  $('#chips').innerHTML = html;
}

function visibleItems() {
  var q = state.q.trim().toLowerCase();
  return DB.items.filter(function (it) {
    if (state.cat !== 'all' && it.cat !== state.cat) return false;
    if (q && String(it.name).toLowerCase().indexOf(q) === -1) return false;
    return true;
  }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
}

function renderGrid() {
  var list = visibleItems();
  if (!list.length) { $('#grid').innerHTML = '<div class="empty" style="grid-column:1/-1">لا توجد أصناف مطابقة</div>'; return; }
  $('#grid').innerHTML = list.map(function (it) {
    var out = it.active === false;
    return '<button class="item' + (out ? ' out' : '') + '" data-id="' + esc(it.id) + '"' + (out ? ' disabled' : '') + '>' +
      '<span class="ph"><img src="' + esc(it.img || '') + '" alt="" loading="lazy" onerror="this.style.display=\'none\'"></span>' +
      '<span class="tx"><span class="nm">' + esc(it.name) + '</span>' +
      '<span class="pr">' + money(it.price) + ' <small>ج.م</small></span></span></button>';
  }).join('') +
    '<button class="item addtile" id="addTile">' +
    '<span class="ph plusph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg></span>' +
    '<span class="tx"><span class="nm">صنف جديد</span><span class="pr" style="font-size:12.5px;color:var(--muted)">إضافة صنف للقائمة</span></span></button>';
}

function lineQty(id) { var l = state.lines.filter(function (x) { return x.id === id; })[0]; return l ? l.qty : 0; }

function renderCart() {
  var box = $('#lines');
  if (!state.lines.length) {
    box.innerHTML = '<div class="empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12h11L21 7H6"/></svg>الطلب فاضي<br>اختار صنف من القائمة عشان يبدأ</div>';
  } else {
    box.innerHTML = state.lines.map(function (l) {
      return '<div class="line" data-id="' + esc(l.id) + '">' +
        '<div class="l1"><span class="nm">' + esc(l.name) + '</span><span class="lp">' + money(l.price * l.qty) + ' ج.م</span></div>' +
        '<div class="l2"><span class="qty"><button data-act="dec">−</button><span>' + l.qty + '</span><button data-act="inc">+</button></span>' +
        '<button class="del" data-act="del" title="حذف"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>' +
        '</div>';
    }).join('');
  }
  var total = state.lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0);
  var count = state.lines.reduce(function (s, l) { return s + l.qty; }, 0);
  $('#total').innerHTML = money(total) + '<small>ج.م</small>';
  $('#cnt').textContent = count;
  $('#checkout').disabled = !state.lines.length;
  var sq = jget(LS.seq, {});
  $('#ordno').textContent = '#' + (DB.shift && sq.shift === DB.shift.id ? (sq.n || 0) + 1 : 1);
}

function renderAll() { renderChips(); renderGrid(); renderCart(); }

/* ---------- order actions ---------- */
function addItem(id) {
  var it = DB.items.filter(function (x) { return String(x.id) === String(id); })[0];
  if (!it || it.active === false) return;
  var l = state.lines.filter(function (x) { return x.id === id; })[0];
  if (l) l.qty++; else state.lines.push({ id: it.id, name: it.name, price: Number(it.price), qty: 1 });
  renderCart();
}

function changeQty(id, d) {
  var l = state.lines.filter(function (x) { return x.id === id; })[0];
  if (!l) return;
  l.qty += d;
  if (l.qty <= 0) state.lines = state.lines.filter(function (x) { return x.id !== id; });
  renderCart();
}

function clearOrder() { state.lines = []; renderCart(); }

/* ---------- checkout ---------- */
function totalNow() { return state.lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0); }

function openPay() {
  if (!state.lines.length) return;
  var t = totalNow();
  $('#payTotal').textContent = money(t) + ' ج.م';
  $('#cashIn').value = '';
  $('#cashIn').placeholder = money(t);
  $('#chg').textContent = '0 ج.م';
  $('#payErr').classList.remove('on');
  $('#cashWrap').style.display = state.pay === 'cash' ? '' : 'none';
  $('#chgWrap').style.display = state.pay === 'cash' ? '' : 'none';
  openMask('mPay');
  if (state.pay === 'cash') setTimeout(function () { $('#cashIn').focus(); }, 120);
}

function updateChange() {
  var t = totalNow(), v = Number($('#cashIn').value || 0);
  var d = v - t;
  $('#chg').textContent = (d >= 0 ? money(d) : '—') + (d >= 0 ? ' ج.م' : '');
  $('#payErr').classList.toggle('on', v > 0 && d < 0);
}

async function confirmPay() {
  var t = totalNow(), pay = state.pay;
  var cash = Number($('#cashIn').value || 0);
  if (pay === 'cash' && cash > 0 && cash < t) { $('#payErr').classList.add('on'); return; }
  var day = todayKey();
  var shiftId = DB.shift ? DB.shift.id : null;
  var no = DB.nextNo(shiftId);
  var o = {
    id: uid(), order_no: no, day: day, shift_id: shiftId, created_at: new Date().toISOString(),
    total: Math.round(t * 100) / 100, payment: pay,
    lines: state.lines.map(function (l) { return { name: l.name, price: l.price, qty: l.qty }; }),
    device: 'cashier'
  };
  DB.addOrderLocal(o);
  showReceipt(o, pay === 'cash' ? cash : null);
  closeMask('mPay');
  openMask('mRcpt');
  renderCart();
  await DB.saveOrder(o);
  window.updateSyncUI();
  toast('تم حفظ الطلب · ' + payName(o.payment));
  setTimeout(function () { DB.flush().then(window.updateSyncUI); }, 1200);
}

/* ---------- receipt ---------- */
function showReceipt(o, cash) {
  var when = new Date(o.created_at);
  var d = when.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric' });
  var tm = when.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  var rows = o.lines.map(function (l) {
    return '<div class="rrow"><span class="nm">' + esc(l.name) + ' × ' + l.qty + '</span><span>' + money(l.price * l.qty) + '</span></div>';
  }).join('');
  var extra = '';
  if (cash != null && cash > 0) {
    extra = '<hr><div class="rrow"><span>مدفوع</span><span>' + money(cash) + '</span></div>' +
      '<div class="rrow"><span>الباقي</span><span>' + money(cash - o.total) + '</span></div>';
  }
  $('#rcpt').innerHTML =
    '<div class="rcpt"><h4>' + esc(DB.settings.cafe_name || 'مطعم چوو') + '</h4>' +
    '<div class="rl">مطعم · فاتورة تجريبية</div><hr>' +
    '<div class="rrow"><span>طلب رقم</span><span>#' + o.order_no + '</span></div>' +
    '<div class="rrow"><span>' + d + '</span><span>' + tm + '</span></div><hr>' + rows + '<hr>' +
    '<div class="rtot"><span>الإجمالي</span><span>' + money(o.total) + ' ج.م</span></div>' +
    '<div class="rrow"><span>طريقة الدفع</span><span>' + payName(o.payment) + '</span></div>' +
    extra + '<div class="rfoot">شكرًا لزيارتكم · نورتونا<br>الأسعار والفاتورة دي تجريبية للعرض فقط</div>' +
    '<div class="rband">CHOO SYSTEM · نموذج تجريبي</div></div>';
  $('#mRcpt').classList.add('printme');
}

function newOrder() {
  state.lines = [];
  closeMask('mRcpt');
  renderCart();
  renderGrid();
}

/* ---------- day close ---------- */
async function allOrders() {
  var local = DB.orders();
  var remote = await DB.remoteOrders(500);
  var map = {};
  (remote || []).forEach(function (o) { map[o.id] = o; });
  local.forEach(function (o) { map[o.id] = o; });
  var out = Object.keys(map).map(function (k) { return map[k]; });
  out.sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  return out;
}

function bestSeller(orders) {
  var m = {};
  orders.forEach(function (o) { (o.lines || []).forEach(function (l) { m[l.name] = (m[l.name] || 0) + (l.qty || 0); }); });
  var best = null;
  Object.keys(m).forEach(function (k) { if (!best || m[k] > best.q) best = { name: k, q: m[k] }; });
  return best;
}

function sumOf(orders) { return orders.reduce(function (s, o) { return s + Number(o.total || 0); }, 0); }

/* ---------- settings ---------- */
var unlocked = false;
var editItems = [];

function openSet() {
  openMask('mSet');
  if (!unlocked) {
    $('#setBody').innerHTML =
      '<div class="note">شاشة محمية بكلمة مرور عشان الكاشير ما يغيرش الأسعار بالغلط.</div>' +
      '<div class="field"><label>كلمة المرور</label><input id="pw" type="password" placeholder="••••" autocomplete="off"></div>' +
      '<div class="err" id="pwErr">كلمة المرور غلط</div>' +
      '<div class="btnrow"><button class="btn" id="pwGo">دخول</button></div>' +
      '<div style="margin-top:14px;font-size:11.5px;color:var(--muted);text-align:center">كلمة المرور الافتراضية: 1234</div>';
    $('#pwGo').onclick = function () {
      if ($('#pw').value === String(DB.settings.pass)) { unlocked = true; renderSettings(); }
      else $('#pwErr').classList.add('on');
    };
    $('#pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#pwGo').click(); });
    setTimeout(function () { $('#pw').focus(); }, 120);
    return;
  }
  renderSettings();
}

function renderSettings() {
  editItems = DB.items.map(function (it) { return Object.assign({}, it); });
  var rows = editItems.map(function (it, i) {
    return '<tr data-i="' + i + '">' +
      '<td style="width:44px"><img class="thumb" src="' + esc(it.img || '') + '" alt="" onerror="this.style.opacity=.2"></td>' +
      '<td><input data-f="name" value="' + esc(it.name) + '"></td>' +
      '<td style="width:96px"><input data-f="price" type="number" step="1" value="' + Number(it.price) + '"></td>' +
      '<td style="width:130px"><select data-f="cat">' + CATS.map(function (c) {
        return '<option value="' + c[0] + '"' + (it.cat === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>';
      }).join('') + '</select></td>' +
      '<td style="width:70px;text-align:center"><input data-f="active" type="checkbox"' + (it.active !== false ? ' checked' : '') + ' style="width:18px;height:18px"></td>' +
      '<td style="width:44px"><button class="mini" data-del="' + i + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></td>' +
      '</tr>';
  }).join('');

  $('#setBody').innerHTML =
    '<div class="note">كل تعديل هنا بيتحفظ في السحابة وبيظهر على كل الأجهزة. مفيش كود تلمسه.</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
    '<div class="field"><label>اسم الكافيه على الفاتورة</label><input id="setName" value="' + esc(DB.settings.cafe_name || '') + '"></div>' +
    '<div class="field"><label>كلمة مرور الإعدادات</label><input id="setPass" value="' + esc(DB.settings.pass || '') + '"></div>' +
    '</div>' +
    '<div class="trow" style="margin:6px 0 10px"><span style="font-weight:800;color:var(--ink)">الأصناف والأسعار</span><span id="setMsg" style="font-size:12px;color:var(--ok);font-weight:800"></span></div>' +
    '<table class="itbl"><thead><tr><th></th><th>الصنف</th><th>السعر</th><th>القسم</th><th>متاح</th><th></th></tr></thead><tbody id="itBody">' + rows + '</tbody></table>' +
    '<div class="btnrow"><button class="btn alt" id="addRow">+ صنف جديد</button><button class="btn" id="saveAll">حفظ التعديلات</button></div>';

  $('#addRow').onclick = function () {
    editItems.push({ id: 'new-' + Date.now(), name: 'صنف جديد', price: 0, cat: 'hot', img: '', active: true, sort: editItems.length + 1, _new: true });
    renderSettings();
  };
  $$('[data-del]').forEach(function (b) {
    b.onclick = async function () {
      var i = Number(b.getAttribute('data-del'));
      var it = editItems[i];
      if (!confirm('حذف "' + it.name + '"؟')) return;
      if (it.id && String(it.id).indexOf('new-') !== 0 && String(it.id).indexOf('local-') !== 0) await DB.deleteItem(it.id);
      DB.items = DB.items.filter(function (x) { return String(x.id) !== String(it.id); });
      jset(LS.items, DB.items);
      renderSettings(); renderGrid();
    };
  });
  $('#saveAll').onclick = async function () {
    $('#setMsg').textContent = 'جاري الحفظ…';
    var rowsEls = $$('#itBody tr');
    var work = [];
    rowsEls.forEach(function (tr, i) {
      var it = editItems[i] || {};
      it.name = tr.querySelector('[data-f=name]').value.trim() || 'صنف';
      it.price = Number(tr.querySelector('[data-f=price]').value || 0);
      it.cat = tr.querySelector('[data-f=cat]').value;
      it.active = tr.querySelector('[data-f=active]').checked;
      work.push(it);
    });
    for (var i = 0; i < work.length; i++) {
      var it = work[i];
      if (!it.img) it.img = 'img/pos-latte.jpg';
      await DB.saveItem(it);
    }
    await DB.saveSettings({ cafe_name: $('#setName').value.trim() || 'مطعم چوو', pass: $('#setPass').value.trim() || '1234' });
    await DB.loadItems();
    $('#cafeName').textContent = DB.settings.cafe_name;
    toast('اتحفظ ✓');
    renderSettings(); renderGrid(); renderCart();
    window.updateSyncUI();
  };
}

/* ---------- shifts (وردية) ---------- */
function shiftOf(all, id) { return all.filter(function (o) { return String(o.shift_id) === String(id); }); }
function sumPay(o, val) { return o.filter(function (x) { return (x.payment || 'cash') === val; }).reduce(function (s, x) { return s + Number(x.total || 0); }, 0); }
function hhmm(iso) { try { return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return '—'; } }
function dayLabelFull(iso) { try { return new Date(iso).toLocaleDateString('ar-EG', { weekday: 'long', day: '2-digit', month: 'long' }); } catch (e) { return ''; } }
function shiftName(iso) { try { var h = new Date(iso).getHours(); return (h >= 5 && h < 15) ? 'وردية صباحية' : 'وردية مسائية'; } catch (e) { return 'وردية'; } }

function statBox(label, value, small) {
  return '<div class="stat"><span>' + label + '</span><b>' + value + (small ? ' <small>' + small + '</small>' : '') + '</b></div>';
}

async function openShift() {
  openMask('mShift');
  $('#shiftBody').innerHTML = '<div class="stat"><span>جاري التحميل</span><b>…</b></div>';
  var all = await allOrders();
  var cur = DB.shift || await DB.currentShift();
  var list = await DB.shiftList(40);
  var mine = shiftOf(all, cur.id);
  var best = bestSeller(mine);
  var total = sumOf(mine);
  var html = '<div class="shiftbar"><span><b>' + shiftName(cur.opened_at) + '</b> · ' + dayLabelFull(cur.opened_at) + '</span><span>بدأت ' + hhmm(cur.opened_at) + '</span></div>';
  html += '<div class="stats">' +
    statBox('إجمالي الوردة', money(total), 'ج.م') +
    statBox('عدد الطلبات', mine.length) +
    statBox('متوسط الفاتورة', mine.length ? money(total / mine.length) : 0, 'ج.م') +
    statBox('نقدي', money(sumPay(mine, 'cash')), 'ج.م') +
    statBox('فودافون كاش', money(sumPay(mine, 'vodafone')), 'ج.م') +
    statBox('الأكثر مبيعًا', best ? esc(best.name) + ' ×' + best.q : '—') +
    '</div>';
  html += '<button class="bigclose" id="doCloseShift">قفل الوردة وفتح وردية جديدة</button>';

  var closed = (list || []).filter(function (s) { return s.status === 'closed'; });
  html += '<div class="trow" style="margin-bottom:10px"><span style="font-weight:800;color:var(--ink)">أرشيف الورديات المقفولة</span></div>';
  if (!closed.length) {
    html += '<div class="daylist"><div class="dayrow"><span class="d">مفيش ورديات مقفولة لسه</span></div></div>';
  } else {
    html += '<div class="daylist">' + closed.slice(0, 20).map(function (sh) {
      var os = shiftOf(all, sh.id);
      var cnt = sh.order_count != null ? sh.order_count : os.length;
      var tot = sh.total != null ? Number(sh.total) : sumOf(os);
      var cash = sh.cash_total != null ? Number(sh.cash_total) : sumPay(os, 'cash');
      var vf = sh.visa_total != null ? Number(sh.visa_total) : sumPay(os, 'vodafone');
      return '<button class="dayrow" data-shift="' + sh.id + '"><span class="d">' + shiftName(sh.opened_at) + ' · ' + dayLabelFull(sh.opened_at) +
        '<span class="n" style="display:block">' + hhmm(sh.opened_at) + ' → ' + (sh.closed_at ? hhmm(sh.closed_at) : '—') + ' · ' + cnt + ' طلب</span>' +
        '<span class="n" style="display:block">نقدي ' + money(cash) + ' · فودافون كاش ' + money(vf) + (sh.best_item ? ' · الأكثر: ' + esc(sh.best_item) : '') + '</span></span>' +
        '<span class="t">' + money(tot) + ' ج.م</span></button>' +
        '<div class="suborders" id="shsub-' + sh.id + '" style="display:none">' +
        (os.length ? os.map(function (o) {
          return '<div><span>#' + o.order_no + ' · ' + hhmm(o.created_at) + ' · ' + payName(o.payment) + '</span><b>' + money(o.total) + ' ج.م</b></div>';
        }).join('') : '<div><span>تفاصيل الطلبات مش محمّلة على الجهاز ده</span><b></b></div>') +
        '</div>';
    }).join('') + '</div>';
  }
  $('#shiftBody').innerHTML = html;
  $('#doCloseShift').onclick = closeCurrentShift;
}

async function closeCurrentShift() {
  var all = await allOrders();
  var cur = DB.shift;
  if (!cur) { toast('مفيش وردية مفتوحة'); return; }
  var mine = shiftOf(all, cur.id);
  var best = bestSeller(mine);
  var totals = {
    count: mine.length, total: sumOf(mine),
    cash: sumPay(mine, 'cash'), visa: sumPay(mine, 'vodafone'),
    best: best ? best.name + ' ×' + best.q : ''
  };
  if (!confirm('تقفل ' + shiftName(cur.opened_at) + '؟\n\nإجمالي الوردة: ' + money(totals.total) + ' ج.م في ' + totals.count + ' طلب.\nهتتحفظ في أرشيف الورديات، والكاشير هيبدأ وردية جديدة من الصفر.')) return;
  await DB.closeShift(totals);
  await DB.newShift();
  state.lines = []; state.cat = 'all'; state.q = '';
  var q = $('#q'); if (q) q.value = '';
  renderAll();
  toast('الوردة اتقفلت · وردية جديدة من الصفر');
  openShift();
}

/* ---------- masks ---------- */
function openMask(id) { $('#' + id).classList.add('on'); }
function closeMask(id) { $('#' + id).classList.remove('on'); }

/* ---------- clock ---------- */
function tick() {
  var d = new Date();
  var date = d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  var time = d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  $('#clock').textContent = date + ' · ' + time;
}

/* ---------- init ---------- */
async function init() {
  tick(); setInterval(tick, 20000);
  renderChips(); renderCart();
  await DB.loadSettings();
  await DB.loadItems();
  try { await DB.currentShift(); } catch (e) { }
  renderCart();
  $('#cafeName').textContent = DB.settings.cafe_name || 'لمّة';
  renderGrid();
  window.updateSyncUI();
  DB.flush().then(window.updateSyncUI);
  setInterval(function () { DB.flush().then(window.updateSyncUI); }, 15000);
  window.addEventListener('online', function () { window.updateSyncUI(); DB.flush().then(window.updateSyncUI); });
  window.addEventListener('offline', window.updateSyncUI);
  setTimeout(function () { $('#splash').classList.add('gone'); }, 1050);
}

/* ---------- add item (from cashier) ---------- */
var newImg = '';
function downscale(file, cb) {
  var fr = new FileReader();
  fr.onload = function () {
    var img = new Image();
    img.onload = function () {
      var max = 640, w = img.width, h = img.height;
      if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      var q = 0.82, out = c.toDataURL('image/jpeg', q);
      while (out.length > 190000 && q > 0.4) { q -= 0.12; out = c.toDataURL('image/jpeg', q); }
      cb(out);
    };
    img.onerror = function () { cb(''); };
    img.src = fr.result;
  };
  fr.onerror = function () { cb(''); };
  fr.readAsDataURL(file);
}

function openAddItem() {
  newImg = '';
  $('#itName').value = ''; $('#itPrice').value = '';
  $('#itCat').innerHTML = CATS.map(function (c) { return '<option value="' + c[0] + '">' + esc(c[1]) + '</option>'; }).join('');
  $('#itPrev').innerHTML = '<div class="prevempty">اختار صورة من المعرض أو الكاميرا (اختياري)</div>';
  openMask('mItem');
  setTimeout(function () { $('#itName').focus(); }, 150);
}

async function saveNewItem() {
  var name = $('#itName').value.trim();
  var price = Number($('#itPrice').value || 0);
  if (!name) { toast('اكتب اسم الصنف'); return; }
  if (!(price > 0)) { toast('اكتب سعر أكبر من صفر'); return; }
  var btn = $('#itSave');
  btn.disabled = true; btn.textContent = 'جاري الحفظ…';
  var it = { name: name, price: price, cat: $('#itCat').value, img: newImg || 'img/pos-latte.jpg', active: true, sort: (DB.items.length || 0) + 1 };
  try {
    await DB.saveItem(it);
    await DB.loadItems();
    renderGrid(); renderCart();
    closeMask('mItem');
    toast('الصنف اتضاف ✓');
    window.updateSyncUI();
  } catch (e) {
    toast('مش اتضاف، جرب تاني');
  }
  btn.disabled = false; btn.textContent = 'حفظ الصنف';
}

document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-cat]');
  if (t) { state.cat = t.getAttribute('data-cat'); renderChips(); renderGrid(); return; }
  var at = e.target.closest('#addTile');
  if (at) { openAddItem(); return; }
  var it = e.target.closest('.item');
  if (it && !it.disabled) { addItem(it.getAttribute('data-id')); return; }
  var q = e.target.closest('.line [data-act]');
  if (q) {
    var id = q.closest('.line').getAttribute('data-id');
    var act = q.getAttribute('data-act');
    if (act === 'inc') changeQty(id, 1);
    if (act === 'dec') changeQty(id, -1);
    if (act === 'del') { state.lines = state.lines.filter(function (x) { return String(x.id) !== String(id); }); renderCart(); }
    return;
  }
  var pay = e.target.closest('[data-pay]');
  if (pay) {
    state.pay = pay.getAttribute('data-pay');
    $$('.pay button').forEach(function (b) { b.classList.toggle('on', b === pay); });
    return;
  }
  var c = e.target.closest('[data-close]');
  if (c) { closeMask(c.getAttribute('data-close')); return; }
  var sr = e.target.closest('[data-shift]');
  if (sr) {
    var sb = document.getElementById('shsub-' + sr.getAttribute('data-shift'));
    if (sb) sb.style.display = sb.style.display === 'none' ? 'block' : 'none';
    return;
  }
  var dr = e.target.closest('.dayrow');
  if (dr) {
    var sub = document.getElementById('sub-' + dr.getAttribute('data-day'));
    if (sub) sub.style.display = sub.style.display === 'none' ? 'block' : 'none';
  }
});

$('#q').addEventListener('input', function (e) { state.q = e.target.value; renderGrid(); });
$('#checkout').onclick = openPay;
$('#clear').onclick = clearOrder;
$('#cashIn') && $('#cashIn').addEventListener('input', updateChange);
$('#confirmPay').onclick = confirmPay;
$('#btnPrint').onclick = function () { window.print(); };
$('#btnNew').onclick = newOrder;
$('#btnShift').onclick = openShift;
$('#btnSet').onclick = openSet;
$('#itSave').onclick = saveNewItem;
$('#itFile').addEventListener('change', function () {
  var f = this.files && this.files[0]; if (!f) return;
  $('#itPrev').innerHTML = '<div class="prevempty">جاري تجهيز الصورة…</div>';
  downscale(f, function (data) {
    newImg = data;
    $('#itPrev').innerHTML = data ? '<img src="' + data + '" alt="" class="previmg">' : '<div class="prevempty">الصورة مش مقروءة، جرب صورة تانية</div>';
    var sb = $('#itSave'); if (sb) sb.scrollIntoView({ block: 'nearest' });
  });
});

init();
