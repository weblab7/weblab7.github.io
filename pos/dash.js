/* Choo System — owner dashboard (shift based) */
const $ = function (s) { return document.querySelector(s); };
function money(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }
function sum(a) { return a.reduce(function (s, o) { return s + Number(o.total || 0); }, 0); }
function sumPay(a, v) { return sum(a.filter(function (o) { return (o.payment || 'cash') === v; })); }
function payName(p) { return (p || 'cash') === 'cash' ? 'نقدي' : 'فودافون كاش'; }
function hhmm(iso) { try { return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return '—'; } }
function dlab(iso) { try { return new Date(iso).toLocaleDateString('ar-EG', { weekday: 'long', day: '2-digit', month: 'long' }); } catch (e) { return ''; } }
function sname(iso) { try { var h = new Date(iso).getHours(); return (h >= 5 && h < 15) ? 'وردية صباحية' : 'وردية مسائية'; } catch (e) { return 'وردية'; } }

function topN(orders, n) {
  var m = {};
  orders.forEach(function (o) { (o.lines || []).forEach(function (l) { m[l.name] = (m[l.name] || 0) + (l.qty || 0); }); });
  return Object.keys(m).map(function (k) { return { name: k, q: m[k] }; }).sort(function (a, b) { return b.q - a.q; }).slice(0, n || 5);
}

async function allOrders() {
  var remote = await DB.remoteOrders(800);
  var map = {};
  (remote || []).forEach(function (o) { map[o.id] = o; });
  if (!remote) DB.orders().forEach(function (o) { map[o.id] = o; });
  return Object.keys(map).map(function (k) { return map[k]; });
}

function row(label, val, sub) {
  return '<div class="frow"><span class="l">' + label + (sub ? '<span>' + sub + '</span>' : '') + '</span><span class="r">' + val + '</span></div>';
}

function renderCurrent(orders, open) {
  var mine = open ? orders.filter(function (o) { return String(o.shift_id) === String(open.id); }) : [];
  var total = sum(mine);
  $('#shiftLab').textContent = open ? 'مبيعات ' + sname(open.opened_at) : 'مفيش وردية مفتوحة';
  $('#shiftTotal').textContent = money(total);
  $('#shiftCount').textContent = mine.length;
  $('#avg').innerHTML = (mine.length ? money(total / mine.length) : 0) + ' <small>ج.م</small>';
  var top = topN(mine, 5);
  $('#best').textContent = top.length ? top[0].name + ' ×' + top[0].q : '—';
  var max = top.length ? top[0].q : 1;
  $('#topItems').innerHTML = top.length ? top.map(function (x) {
    return '<div class="ti"><span class="n">' + esc(x.name) + '</span><span class="q">' + x.q + ' ×</span>' +
      '<span class="bar"><i style="width:' + Math.max(6, Math.round(x.q / max * 100)) + '%"></i></span></div>';
  }).join('') : '<div class="empty">لسه مفيش مبيعات في الوردية دي</div>';

  if (!open) {
    $('#shiftWhen2').textContent = 'افتح وردية من الكاشير';
    $('#shiftBadge').textContent = '—';
    $('#shiftNow').innerHTML = '<div class="empty">مفيش وردية مفتوحة دلوقتي</div>';
    return;
  }
  $('#shiftWhen2').textContent = dlab(open.opened_at) + ' · بدأت ' + hhmm(open.opened_at);
  $('#shiftBadge').textContent = 'بدأت ' + hhmm(open.opened_at);
  $('#shiftNow').innerHTML =
    row('إجمالي الوردة', money(total) + ' ج.م', mine.length + ' طلب') +
    row('نقدي', money(sumPay(mine, 'cash')) + ' ج.م', '') +
    row('فودافون كاش', money(sumPay(mine, 'vodafone')) + ' ج.م', '') +
    row('الأكثر مبيعًا', top.length ? esc(top[0].name) : '—', top.length ? top[0].q + ' ×' : '');
}

function renderArchive(list, orders) {
  var closed = (list || []).filter(function (s) { return s.status === 'closed'; });
  $('#archCount').textContent = closed.length ? closed.length + ' وردية' : '—';
  if (!closed.length) { $('#shiftList').innerHTML = '<div class="empty">مفيش ورديات مقفولة لسه</div>'; return; }
  $('#shiftList').innerHTML = closed.slice(0, 10).map(function (sh) {
    var mine = orders.filter(function (o) { return String(o.shift_id) === String(sh.id); });
    var cnt = sh.order_count != null ? sh.order_count : mine.length;
    var cash = sh.cash_total != null ? Number(sh.cash_total) : sumPay(mine, 'cash');
    var vf = sh.visa_total != null ? Number(sh.visa_total) : sumPay(mine, 'vodafone');
    return '<div class="frow arch"><span class="l">' + sname(sh.opened_at) + ' · ' + dlab(sh.opened_at) +
      '<span>' + hhmm(sh.opened_at) + ' → ' + (sh.closed_at ? hhmm(sh.closed_at) : '—') + ' · ' + cnt + ' طلب</span>' +
      '<span>نقدي ' + money(cash) + ' · فودافون كاش ' + money(vf) + (sh.best_item ? ' · الأكثر: ' + esc(sh.best_item) : '') + '</span></span>' +
      '<span class="r">' + money(sh.total || 0) + ' ج.م</span></div>';
  }).join('');
}

function renderFeed(orders) {
  var feed = orders.slice(0, 8);
  $('#feed').innerHTML = feed.length ? feed.map(function (o) {
    var tm = new Date(o.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    var d = new Date(o.created_at).toLocaleDateString('ar-EG', { day: '2-digit', month: 'short' });
    var n = (o.lines || []).reduce(function (s, l) { return s + (l.qty || 0); }, 0);
    return '<div class="frow"><span class="l">#' + o.order_no + ' · ' + n + ' صنف<span>' + d + ' · ' + tm + '</span></span>' +
      '<span class="r">' + money(o.total) + ' ج.م<span class="tag' + ((o.payment || 'cash') === 'cash' ? '' : ' v') + '">' + payName(o.payment) + '</span></span></div>';
  }).join('') : '<div class="empty">مفيش طلبات لسه</div>';
}

async function load() {
  var pill = $('#live');
  var orders = await allOrders();
  var list = await DB.shiftList(20);
  var open = (list || []).filter(function (s) { return s.status === 'open'; })[0] || (DB.shift && DB.shift.status === 'open' ? DB.shift : null);
  if (!navigator.onLine) { pill.className = 'pill off'; pill.querySelector('span').textContent = 'غير متصل'; }
  else { pill.className = 'pill'; pill.querySelector('span').textContent = 'مباشر'; }
  renderCurrent(orders, open);
  renderArchive(list, orders);
  renderFeed(orders);
  $('#stamp').textContent = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/* ---------- add item from the phone ---------- */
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

function openAdd() {
  newImg = '';
  $('#itName').value = ''; $('#itPrice').value = '';
  $('#itCat').innerHTML = CATS.map(function (c) { return '<option value="' + c[0] + '">' + esc(c[1]) + '</option>'; }).join('');
  $('#itPrev').innerHTML = '<div class="prevempty">اختار صورة من المعرض أو الكاميرا (اختياري)</div>';
  $('#mItem').classList.add('on');
}

async function saveItem() {
  var name = $('#itName').value.trim();
  var price = Number($('#itPrice').value || 0);
  if (!name) { return alert('اكتب اسم الصنف'); }
  if (!(price > 0)) { return alert('اكتب سعر أكبر من صفر'); }
  var btn = $('#itSave'); btn.disabled = true; btn.textContent = 'جاري الحفظ…';
  try {
    await DB.saveItem({ name: name, price: price, cat: $('#itCat').value, img: newImg || 'img/pos-latte.jpg', active: true, sort: (DB.items.length || 0) + 1 });
    await DB.loadItems();
    $('#mItem').classList.remove('on');
    await load();
  } catch (e) { alert('مش اتضاف، جرب تاني'); }
  btn.disabled = false; btn.textContent = 'حفظ الصنف';
}

document.addEventListener('click', function (e) {
  if (e.target.closest('#btnAdd')) { openAdd(); return; }
  var c = e.target.closest('[data-close]');
  if (c) { $('#' + c.getAttribute('data-close')).classList.remove('on'); return; }
});
$('#itSave').onclick = saveItem;
$('#itFile').addEventListener('change', function () {
  var f = this.files && this.files[0]; if (!f) return;
  $('#itPrev').innerHTML = '<div class="prevempty">جاري تجهيز الصورة…</div>';
  downscale(f, function (data) {
    newImg = data;
    $('#itPrev').innerHTML = data ? '<img src="' + data + '" alt="" class="previmg">' : '<div class="prevempty">الصورة مش مقروءة، جرب صورة تانية</div>';
  });
});

(async function () {
  try { await DB.loadSettings(); } catch (e) { }
  try { await DB.loadItems(); } catch (e) { }
  await load();
  setInterval(load, 12000);
})();
