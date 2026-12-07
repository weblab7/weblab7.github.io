/* چوو سيستم — لوحة المالك */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CAT_NAMES = { fatar: 'فطار', sand: 'ساندويتشات', main: 'أطباق رئيسية', grill: 'مشويات', sweet: 'حلويات', drink: 'مشروبات' };
  var CACHE_ORDERS = 'resto.owner.orders.v1';
  var CACHE_ITEMS = 'resto.owner.items.v1';

  var range = 'today';
  var pickedDay = '';
  var term = '';
  var allOrders = [];
  var items = [];
  var timer = null;

  function money(n) { return (Math.round((+n || 0) * 100) / 100).toFixed(2); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function fmtDay(d) {
    var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtTime(iso) { var d = new Date(iso); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function fmtDate(iso) { var d = new Date(iso); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function readCache(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function writeCache(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ===== فلترة ===== */
  function inRange(o) {
    if (pickedDay) return o.day === pickedDay;
    var today = dayKey();
    if (range === 'today') return o.day === today;
    if (range === 'yesterday') {
      var y = new Date(); y.setDate(y.getDate() - 1);
      return o.day === dayKey(y);
    }
    if (range === '7') {
      var lim = new Date(); lim.setDate(lim.getDate() - 6);
      return o.day >= dayKey(lim);
    }
    return true;
  }

  function matches(o) {
    if (!term) return true;
    var t = term.replace('#', '').trim();
    if (!t) return true;
    if (String(o.order_no).indexOf(t) >= 0) return true;
    return (o.lines || []).some(function (l) { return String(l.name).indexOf(t) >= 0; });
  }

  /* ===== رسم ===== */
  function renderToday() {
    var today = dayKey();
    var todays = allOrders.filter(function (o) { return o.day === today; });
    var sales = 0, cash = 0, wallet = 0, counts = {};
    todays.forEach(function (o) {
      sales += +o.total;
      if (o.payment === 'wallet') wallet += +o.total; else cash += +o.total;
      (o.lines || []).forEach(function (l) {
        if (!counts[l.name]) counts[l.name] = { qty: 0, total: 0 };
        counts[l.name].qty += +l.qty;
        counts[l.name].total += (+l.price) * (+l.qty);
      });
    });
    $('#todaySales').textContent = money(sales);
    $('#todayOrders').textContent = todays.length;
    $('#avgOrder').textContent = todays.length ? money(sales / todays.length) : '0.00';
    $('#cashTotal').textContent = money(cash) + ' ج.م';
    $('#walletTotal').textContent = money(wallet) + ' ج.م';
    $('#todayDate').textContent = fmtDay(new Date());

    var list = Object.keys(counts).map(function (n) { return { name: n, qty: counts[n].qty, total: counts[n].total }; })
      .sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5);

    if (!list.length) {
      $('#bestList').innerHTML = '<div class="best-empty">مفيش مبيعات النهاردة لسه</div>';
    } else {
      var max = list[0].qty || 1;
      $('#bestList').innerHTML = list.map(function (it, i) {
        var w = Math.max(14, Math.round((it.qty / max) * 90));
        return '<div class="best-row">' +
          '<span class="best-rank">' + (i + 1) + '</span>' +
          '<span class="best-name">' + esc(it.name) + '</span>' +
          '<span class="best-bar" style="width:' + w + 'px"></span>' +
          '<span class="best-qty">' + it.qty + '</span>' +
          '</div>';
      }).join('');
    }
  }

  function renderOrders() {
    var rows = allOrders.filter(inRange).filter(matches);
    var sum = rows.reduce(function (a, o) { return a + (+o.total); }, 0);
    $('#ordersCount').textContent = rows.length ? (rows.length + ' طلب · ' + money(sum) + ' ج.م') : 'مفيش طلبات';

    if (!rows.length) {
      $('#ordersList').innerHTML = '<div class="empty">مفيش طلبات في الفترة دي</div>';
      return;
    }
    $('#ordersList').innerHTML = rows.map(function (o) {
      var lines = (o.lines || []).map(function (l) {
        return esc(l.name) + ' ×' + l.qty + ' — ' + money(l.price * l.qty);
      }).join('<br>');
      var badge = o.payment === 'wallet'
        ? '<span class="badge wallet">فودافون كاش</span>'
        : '<span class="badge cash">كاش</span>';
      var disc = (+o.discount > 0) ? '<div class="order-disc">خصم ' + money(o.discount) + ' ج.م</div>' : '';
      return '<div class="order">' +
        '<div class="order-top"><span class="order-no">فاتورة #' + o.order_no + '</span>' +
        '<span class="order-time">' + fmtDate(o.created_at) + ' — ' + fmtTime(o.created_at) + '</span></div>' +
        '<div class="order-lines">' + lines + '</div>' + disc +
        '<div class="order-bot">' + badge +
        '<span class="order-total">' + money(o.total) + ' <i>ج.م</i></span></div>' +
        '</div>';
    }).join('');
  }

  function renderItems() {
    $('#itemsCount').textContent = items.length ? (items.length + ' صنف') : '';
    $('#itemsList').innerHTML = items.map(function (it) {
      return '<div class="item-row">' +
        '<span class="item-name">' + esc(it.name) + '<span class="item-cat">' + (CAT_NAMES[it.cat] || '') + '</span></span>' +
        '<span class="item-price">' + money(it.price) + ' <i>ج.م</i></span>' +
        '</div>';
    }).join('');
  }

  function setUpdated(ok) {
    var el = $('#updatedAt');
    var btn = $('#refreshBtn');
    btn.className = 'refresh' + (ok ? '' : ' warn');
    el.textContent = ok ? ('آخر تحديث ' + fmtTime(new Date())) : 'بيانات محفوظة';
  }

  /* ===== جلب ===== */
  function load() {
    var p1 = Store.fetchOrders({ limit: 500 })
      .then(function (rows) {
        allOrders = rows || [];
        writeCache(CACHE_ORDERS, allOrders);
        setUpdated(true);
      })
      .catch(function () {
        allOrders = readCache(CACHE_ORDERS, []);
        setUpdated(false);
      });

    var p2i = Store.fetchItems()
      .then(function (rows) {
        if (rows && rows.length) { items = rows; writeCache(CACHE_ITEMS, items); }
      })
      .catch(function () { items = readCache(CACHE_ITEMS, []); });

    return Promise.all([p1, p2i]).then(function () {
      renderToday(); renderOrders(); renderItems();
    });
  }

  function bind() {
    $('#dayChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      range = b.getAttribute('data-range');
      pickedDay = '';
      $('#dayPick').value = '';
      $$('#dayChips .chip').forEach(function (c) { c.classList.toggle('active', c === b); });
      renderOrders();
    });

    $('#dayPick').addEventListener('change', function (e) {
      pickedDay = e.target.value || '';
      if (pickedDay) $$('#dayChips .chip').forEach(function (c) { c.classList.remove('active'); });
      else $$('#dayChips .chip').forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-range') === range); });
      renderOrders();
    });

    $('#orderSearch').addEventListener('input', function (e) {
      term = e.target.value.trim();
      renderOrders();
    });

    $('#refreshBtn').addEventListener('click', function () { load(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  }

  function boot() {
    allOrders = readCache(CACHE_ORDERS, []);
    items = readCache(CACHE_ITEMS, []);
    renderToday(); renderOrders(); renderItems();
    bind();
    load();
    timer = setInterval(load, 10000);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('../sw.js').catch(function () {});
    }
  }

  boot();
})();
