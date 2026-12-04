/* Choo System — owner dashboard */
const $ = function (s) { return document.querySelector(s); };
function money(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }
function catName(c) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === c) return CATS[i][1]; return c; }

function dayLabel(d) { return new Date(d + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'short' }); }

async function allOrders() {
  var remote = await DB.remoteOrders(800);
  var map = {};
  (remote || []).forEach(function (o) { map[o.id] = o; });
  if (!remote) DB.orders().forEach(function (o) { map[o.id] = o; });
  return Object.keys(map).map(function (k) { return map[k]; });
}

function sum(a) { return a.reduce(function (s, o) { return s + Number(o.total || 0); }, 0); }

function topN(orders, n) {
  var m = {};
  orders.forEach(function (o) { (o.lines || []).forEach(function (l) { m[l.name] = (m[l.name] || 0) + (l.qty || 0); }); });
  return Object.keys(m).map(function (k) { return { name: k, q: m[k] }; }).sort(function (a, b) { return b.q - a.q; }).slice(0, n || 5);
}

function render(orders) {
  var today = todayKey();
  var t = orders.filter(function (o) { return o.day === today; });
  var total = sum(t);
  $('#todayTotal').textContent = money(total);
  $('#todayCount').textContent = t.length;
  $('#avg').innerHTML = (t.length ? money(total / t.length) : 0) + ' <small>ج.م</small>';
  var top = topN(t, 5);
  $('#best').textContent = top.length ? top[0].name + ' ×' + top[0].q : '—';

  var max = top.length ? top[0].q : 1;
  $('#topItems').innerHTML = top.length ? top.map(function (x) {
    return '<div class="ti"><span class="n">' + esc(x.name) + '</span><span class="q">' + x.q + ' ×</span>' +
      '<span class="bar"><i style="width:' + Math.max(6, Math.round(x.q / max * 100)) + '%"></i></span></div>';
  }).join('') : '<div class="empty">لسه مفيش مبيعات النهارده</div>';

  var days = [];
  for (var i = 6; i >= 0; i--) {
    var d = new Date(); d.setDate(d.getDate() - i);
    var k = todayKey(d);
    var s = sum(orders.filter(function (o) { return o.day === k; }));
    days.push({ k: k, s: s });
  }
  var mx = Math.max.apply(null, days.map(function (x) { return x.s; }).concat([1]));
  $('#days').innerHTML = days.map(function (x) {
    var h = Math.max(4, Math.round(x.s / mx * 78));
    return '<div class="day"><span class="vl">' + (x.s ? money(x.s) : '') + '</span>' +
      '<span class="col' + (x.k === today ? ' on' : '') + '" style="height:' + h + 'px"></span>' +
      '<span class="dl">' + dayLabel(x.k) + '</span></div>';
  }).join('');

  var mk = today.slice(0, 7);
  var mo = orders.filter(function (o) { return String(o.day).slice(0, 7) === mk; });
  $('#monthTotal').innerHTML = money(sum(mo)) + ' <small>ج.م</small>';
  $('#monthCount').textContent = mo.length;
  var cash = sum(t.filter(function (o) { return o.payment === 'cash'; }));
  var visa = sum(t.filter(function (o) { return o.payment !== 'cash'; }));
  $('#split').textContent = money(cash) + ' · ' + money(visa);

  var feed = orders.slice(0, 8);
  $('#feed').innerHTML = feed.length ? feed.map(function (o) {
    var tm = new Date(o.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    var n = (o.lines || []).reduce(function (s, l) { return s + (l.qty || 0); }, 0);
    return '<div class="frow"><span class="l">#' + o.order_no + ' · ' + n + ' صنف<span>' + tm + ' · ' + (o.day === today ? 'النهارده' : o.day) + '</span></span>' +
      '<span class="r">' + money(o.total) + ' ج.م<span class="tag' + (o.payment === 'cash' ? '' : ' v') + '">' + (o.payment === 'cash' ? 'كاش' : 'فيزا') + '</span></span></div>';
  }).join('') : '<div class="empty">مفيش طلبات لسه</div>';

  $('#stamp').textContent = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

async function renderShifts(orders) {
  var list = await DB.shiftList(20);
  var box = document.getElementById('shiftNow');
  if (!list) { box.innerHTML = '<div class="empty">تعذر تحميل الورديات</div>'; return; }
  var open = list.filter(function (s) { return s.status === 'open'; })[0];
  if (!open) { box.innerHTML = '<div class="empty">مفيش وردية مفتوحة</div>'; }
  else {
    var mine = orders.filter(function (o) { return String(o.shift_id) === String(open.id); });
    var tot = sum(mine);
    var cash = sum(mine.filter(function (o) { return o.payment === 'cash'; }));
    var visa = sum(mine.filter(function (o) { return o.payment !== 'cash'; }));
    var top = topN(mine, 1)[0];
    var st = new Date(open.opened_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('shiftWhen').textContent = 'بدأت ' + st;
    box.innerHTML = '<div class="frow"><span class="l">إجمالي الوردة<span>' + mine.length + ' طلب · ' + money(cash) + ' كاش · ' + money(visa) + ' فيزا</span></span>' +
      '<span class="r">' + money(tot) + ' ج.م</span></div>' +
      '<div class="frow"><span class="l">الأكثر مبيعًا<span>' + (top ? esc(top.name) : '—') + '</span></span>' +
      '<span class="r">' + (top ? top.q + ' ×' : '') + '</span></div>';
  }
  var closed = list.filter(function (s) { return s.status === 'closed'; }).slice(0, 6);
  document.getElementById('shiftList').innerHTML = closed.length ? closed.map(function (sh) {
    var st = new Date(sh.opened_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    var en = sh.closed_at ? new Date(sh.closed_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '—';
    var d = new Date(sh.opened_at).toLocaleDateString('ar-EG', { day: '2-digit', month: 'short' });
    return '<div class="frow"><span class="l">' + d + ' · ' + st + ' → ' + en + '<span>' + (sh.order_count || 0) + ' طلب · كاش ' + money(sh.cash_total || 0) + ' · فيزا ' + money(sh.visa_total || 0) + '</span></span>' +
      '<span class="r">' + money(sh.total || 0) + ' ج.م</span></div>';
  }).join('') : '<div class="empty">مفيش ورديات مقفولة لسه</div>';
}

async function load() {
  var pill = $('#live');
  var orders = await allOrders();
  if (!orders.length && !navigator.onLine) { pill.className = 'pill off'; pill.querySelector('span').textContent = 'غير متصل'; }
  else { pill.className = 'pill'; pill.querySelector('span').textContent = 'مباشر'; }
  render(orders);
  try { await renderShifts(orders); } catch (e) { }
}

(async function () {
  try { var s = await DB.loadSettings(); if (s && s.cafe_name) $('#bizName').textContent = s.cafe_name; } catch (e) { }
  await load();
  setInterval(load, 12000);
})();
