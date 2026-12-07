/* چوو سيستم — شاشة الكاشير */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CATS = [
    ['all', 'الكل'], ['fatar', 'فطار'], ['sand', 'ساندويتشات'], ['main', 'أطباق رئيسية'],
    ['grill', 'مشويات'], ['sweet', 'حلويات'], ['drink', 'مشروبات']
  ];

  var cart = [];
  var discount = 0;
  var payment = 'cash';
  var activeCat = 'all';
  var term = '';
  var deferredPrompt = null;

  function money(n) { return (Math.round((+n || 0) * 100) / 100).toFixed(2); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(iso) { var d = new Date(iso); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function fmtTime(iso) { var d = new Date(iso); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ordersWord(n) {
    if (n === 1) return 'طلب واحد';
    if (n === 2) return 'طلبان';
    if (n >= 3 && n <= 10) return n + ' طلبات';
    return n + ' طلب';
  }

  /* ===== الحالة ===== */
  Store.init();
  Store.onStatus(renderStatus);

  function subtotal() { return cart.reduce(function (a, l) { return a + l.price * l.qty; }, 0); }
  function total() { return Math.max(0, subtotal() - discount); }

  function peekNo() {
    try {
      var s = JSON.parse(localStorage.getItem('resto.seq.v1') || '{}');
      var d = new Date();
      var k = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      return (s.day === k ? s.n : 0) + 1;
    } catch (e) { return 1; }
  }

  /* ===== رسم المنيو ===== */
  function renderCats() {
    $('#cats').innerHTML = CATS.map(function (c) {
      return '<button class="cat' + (activeCat === c[0] ? ' active' : '') + '" data-cat="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
  }

  function visibleItems() {
    var items = Store.cachedItems();
    return items.filter(function (it) {
      if (activeCat !== 'all' && it.cat !== activeCat) return false;
      if (term && it.name.indexOf(term) === -1) return false;
      return true;
    }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
  }

  function renderGrid() {
    var items = visibleItems();
    if (!items.length) {
      $('#grid').innerHTML = '<div class="empty" style="grid-column:1/-1"><b>مفيش صنف بالاسم ده</b>جرّب كلمة تانية أو اختار قسم مختلف.</div>';
      return;
    }
    $('#grid').innerHTML = items.map(function (it) {
      return '<div class="card" role="button" tabindex="0" data-add="' + it.id + '">' +
        (it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy">' : '') +
        '<span class="cname">' + esc(it.name) + '</span>' +
        '<span class="cprice">' + money(it.price) + ' <i>ج.م</i></span>' +
        '<span class="add">إضافة للطلب</span>' +
        '</div>';
    }).join('');
  }

  function addItem(id) {
    var item = Store.cachedItems().filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    var line = cart.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty += 1;
    else cart.push({ id: item.id, name: item.name, price: +item.price, qty: 1 });
    renderCart();
  }

  /* ===== رسم الطلب ===== */
  function renderCart() {
    var box = $('#lines');
    if (!cart.length) {
      box.innerHTML = '<div class="empty"><b>الطلب فاضي</b>اختار من المنيو على اليمين وهيظهر هنا مع الإجمالي.</div>';
    } else {
      box.innerHTML = cart.map(function (l) {
        return '<div class="line" data-line="' + l.id + '">' +
          '<div class="lname">' + esc(l.name) + '<span class="lunit">' + money(l.price) + ' ج.م للحبة</span></div>' +
          '<div class="qty"><button data-act="dec">−</button><span>' + l.qty + '</span><button data-act="inc">+</button></div>' +
          '<div class="ltotal">' + money(l.price * l.qty) + '</div>' +
          '<button class="del" data-act="del" title="حذف">×</button>' +
          '</div>';
      }).join('');
    }
    var sub = subtotal();
    if (discount > sub) { discount = sub; $('#discount').value = money(discount); }
    $('#subtotal').textContent = money(sub) + ' ج.م';
    $('#total').innerHTML = money(total()) + ' <i>ج.م</i>';
    $('#orderNoPreview').textContent = '#' + peekNo();
    $('#confirmBtn').disabled = !cart.length;
  }

  /* ===== الحالة والشبكة ===== */
  function renderStatus(s) {
    var pill = $('#netPill');
    var span = pill.querySelector('span');
    pill.className = 'pill';
    var offline = (typeof navigator !== 'undefined' && !navigator.onLine) || s.net === 'down';
    if (s.pending > 0 && s.syncing) {
      pill.classList.add('sync');
      span.textContent = 'جاري إرسال ' + ordersWord(s.pending) + '...';
    } else if (s.pending > 0) {
      pill.classList.add('warn');
      span.textContent = (offline ? 'غير متصل' : 'في الانتظار') + ' — ' + ordersWord(s.pending) + ' في الانتظار';
    } else if (offline) {
      pill.classList.add('down');
      span.textContent = 'غير متصل — الطلبات بتتحفظ';
    } else {
      span.textContent = 'متصل';
    }
    pill.title = 'الطلبات بتتسجل على الجهاز أول حاجة، وبعدين بتترفع لقاعدة البيانات أوتوماتيك';
  }

  /* ===== الوردية ===== */
  function renderShift() {
    var s = Store.shift();
    var st = s ? Store.shiftStats() : null;
    $('#shiftState').textContent = s ? ('مفتوحة من ' + fmtTime(s.opened_at)) : 'مغلقة';
    $('#shiftOrders').textContent = st ? st.orders : 0;
    $('#shiftTotal').textContent = st ? money(st.total) : '0.00';
    $('#closeShiftBtn').style.opacity = s ? '1' : '.45';
    $('#closeShiftBtn').disabled = !s;
    $('#startShiftOverlay').hidden = !!s;
  }

  function summaryHTML(st, opened, closed) {
    return '' +
      '<div><span>وقت الفتح</span><b>' + (opened ? fmtTime(opened) : '—') + '</b></div>' +
      '<div><span>وقت القفل</span><b>' + (closed ? fmtTime(closed) : 'الآن') + '</b></div>' +
      '<div><span>عدد الطلبات</span><b>' + st.orders + '</b></div>' +
      '<div><span>إجمالي المبيعات</span><b>' + money(st.total) + ' ج.م</b></div>' +
      '<div><span>كاش</span><b>' + money(st.cash) + ' ج.م</b></div>' +
      '<div><span>فودافون كاش</span><b>' + money(st.wallet) + ' ج.م</b></div>' +
      '<div class="wide"><span>الأكثر مبيعًا</span><b>' + (st.best || '—') + '</b></div>';
  }

  /* ===== الفاتورة ===== */
  function receiptHTML(order) {
    var rows = order.lines.map(function (l) {
      return '<tr><td>' + esc(l.name) + '</td><td class="n">' + l.qty + '</td><td class="n">' + money(l.price * l.qty) + '</td></tr>';
    }).join('');
    var disc = order.discount > 0
      ? '<div><span>خصم</span><span>-' + money(order.discount) + '</span></div>' : '';
    var pay = order.payment === 'wallet' ? 'فودافون كاش' : 'كاش';
    return '' +
      '<div class="r-head"><strong>مطعم چوو</strong><span>CHOO SYSTEM</span></div>' +
      '<div class="r-meta"><span>فاتورة رقم #' + order.order_no + '</span><span>' + fmtDate(order.created_at) + ' — ' + fmtTime(order.created_at) + '</span></div>' +
      '<table><thead><tr><th>الصنف</th><th class="n">عدد</th><th class="n">الإجمالي</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="r-tot">' +
      '<div><span>الإجمالي الفرعي</span><span>' + money(order.subtotal) + '</span></div>' +
      disc +
      '<div class="grand"><span>الإجمالي</span><span>' + money(order.total) + ' ج.م</span></div>' +
      '<div><span>طريقة الدفع</span><span>' + pay + '</span></div>' +
      '</div>' +
      '<div class="r-foot">شكرًا لزيارتكم — نورتونا<br>چوو سيستم لإدارة المطاعم</div>';
  }

  function showReceipt(order) {
    $('#receipt').innerHTML = receiptHTML(order);
    $('#receiptOverlay').hidden = false;
  }

  function toast(msg) {
    var el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = 'position:fixed;bottom:22px;left:22px;background:#14231e;color:#f7f3ea;padding:12px 18px;' +
      'border-radius:12px;font-size:13.5px;font-weight:700;box-shadow:0 14px 30px rgba(0,0,0,.3);z-index:99;opacity:0;transform:translateY(8px);transition:all .2s';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; });
    setTimeout(function () {
      el.style.opacity = '0'; el.style.transform = 'translateY(8px)';
      setTimeout(function () { el.remove(); }, 250);
    }, 2600);
  }

  /* ===== الأحداث ===== */
  function bind() {
    $('#cats').addEventListener('click', function (e) {
      var b = e.target.closest('.cat'); if (!b) return;
      activeCat = b.getAttribute('data-cat');
      renderCats(); renderGrid();
    });

    $('#grid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-add]'); if (!b) return;
      addItem(b.getAttribute('data-add'));
    });

    $('#grid').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var b = e.target.closest('[data-add]'); if (!b) return;
      e.preventDefault();
      addItem(b.getAttribute('data-add'));
    });

    $('#search').addEventListener('input', function (e) {
      term = e.target.value.trim();
      renderGrid();
    });

    $('#search').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = visibleItems()[0];
        if (first) { addItem(first.id); e.target.select(); }
      }
    });

    $('#lines').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var row = b.closest('[data-line]'); if (!row) return;
      var id = row.getAttribute('data-line');
      var line = cart.filter(function (l) { return l.id === id; })[0];
      if (!line) return;
      var act = b.getAttribute('data-act');
      if (act === 'inc') line.qty += 1;
      if (act === 'dec') { line.qty -= 1; if (line.qty <= 0) cart = cart.filter(function (l) { return l.id !== id; }); }
      if (act === 'del') cart = cart.filter(function (l) { return l.id !== id; });
      renderCart();
    });

    $('#discount').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      discount = isNaN(v) || v < 0 ? 0 : Math.min(v, subtotal());
      renderCart();
    });

    $$('.chip[data-pct]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pct = +b.getAttribute('data-pct');
        discount = pct === 0 ? 0 : Math.round(subtotal() * pct) / 100;
        $('#discount').value = discount ? money(discount) : 0;
        renderCart();
      });
    });

    $$('.pay-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        payment = b.getAttribute('data-pay');
        $$('.pay-opt').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });

    $('#confirmBtn').addEventListener('click', function () {
      if (!cart.length) return;
      if (!Store.shift()) { renderShift(); return; }
      var order = Store.placeOrder(cart, { discount: discount, payment: payment });
      cart = []; discount = 0; payment = 'cash';
      $('#discount').value = 0;
      $$('.pay-opt').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-pay') === 'cash'); });
      renderCart(); renderShift();
      showReceipt(order);
      $('#printBtn').focus();
    });

    $('#clearBtn').addEventListener('click', function () {
      if (!cart.length) return;
      cart = []; discount = 0; $('#discount').value = 0;
      renderCart(); toast('تم إلغاء الطلب');
    });

    $('#printBtn').addEventListener('click', function () { window.print(); });
    $('#newOrderBtn').addEventListener('click', function () {
      $('#receiptOverlay').hidden = true;
      $('#search').focus();
    });

    $('#openShiftBtn').addEventListener('click', function () {
      var s = Store.openShift();
      renderShift(); renderCart();
      toast('تم فتح الوردية ' + fmtTime(s.opened_at));
      $('#search').focus();
    });

    $('#closeShiftBtn').addEventListener('click', function () {
      var s = Store.shift(); if (!s) return;
      var st = Store.shiftStats();
      $('#shiftSummary').innerHTML = summaryHTML(st, s.opened_at, null);
      $('#closeShiftOverlay').hidden = false;
    });

    $('#cancelCloseBtn').addEventListener('click', function () { $('#closeShiftOverlay').hidden = true; });

    $('#confirmCloseBtn').addEventListener('click', function () {
      var closed = Store.closeShift();
      $('#closeShiftOverlay').hidden = true;
      renderShift(); renderCart();
      if (closed) toast('تم قفل الوردية — إجمالي ' + money(closed.total) + ' ج.م في ' + closed.orders_count + ' طلب');
    });

    $('#netPill').addEventListener('click', function () {
      Store.sync().then(function (r) {
        if (r && r.failed) toast('لسه مفيش اتصال — الطلبات محفوظة وهتترفع أول ما الشبكة ترجع');
        else toast('كل الطلبات مرفوعة على قاعدة البيانات');
      });
    });

    window.addEventListener('online', function () {
      toast('رجع الاتصال — جاري رفع الطلبات المحفوظة');
      Store.net = 'unknown';
      Store.sync();
    });
    window.addEventListener('offline', function () {
      Store.net = 'down';
      renderStatus({ net: 'down', pending: Store.pending, syncing: false });
    });

    /* التثبيت على الجهاز */
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      $('#installBtn').hidden = false;
    });
    $('#installBtn').addEventListener('click', function () {
      if (!deferredPrompt) { toast('التثبيت من قايمة المتصفح: ⋮ ثم تثبيت التطبيق'); return; }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        $('#installBtn').hidden = true;
      });
    });
    window.addEventListener('appinstalled', function () {
      $('#installBtn').hidden = true;
      toast('تم تثبيت الكاشير على الجهاز');
    });
  }

  /* ===== التشغيل ===== */
  function startClock() {
    function tick() {
      var d = new Date();
      $('#clock').textContent = p2(d.getHours()) + ':' + p2(d.getMinutes());
    }
    tick();
    setInterval(tick, 15000);
  }

  function startSync() {
    setInterval(function () {
      if (navigator.onLine) Store.sync();
    }, 7000);
    setInterval(function () {
      if (navigator.onLine) Store.refreshItems().then(renderGrid);
    }, 300000);
  }

  function boot() {
    renderCats();
    renderGrid();
    renderCart();
    renderShift();
    renderStatus({ net: Store.net, pending: Store.pending, syncing: false });
    bind();
    startClock();
    startSync();

    Store.refreshItems().then(function () { renderGrid(); });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
    setTimeout(function () { $('#search').focus(); }, 300);
  }

  boot();
})();
