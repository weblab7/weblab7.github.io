/* لوحة المالك */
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
  var allShifts = [];
  var items = [];
  var customers = [];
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

  /* ===== الدخول والجلسة ===== */
  var SESSION_KEY = 'resto.session.v1';
  var session = readCache(SESSION_KEY, null);
  var THEMES = [
    { id: 'emerald', name: 'زيتوني', desc: 'زيتوني وطيني', c1: '#4e5a3a', c2: '#b98a5e' },
    { id: 'midnight', name: 'ليلي', desc: 'فحمي وأخضر مغبر', c1: '#3f5a52', c2: '#c2a173' },
    { id: 'navy', name: 'بحري', desc: 'كحلي مطفي ونحاسي', c1: '#3a4459', c2: '#bd9a6d' },
    { id: 'terracotta', name: 'طيني', desc: 'طيني محروق وكريمي', c1: '#8a5442', c2: '#b58f5f' }
  ];

  function setSession(v) {
    session = v;
    if (v) writeCache(SESSION_KEY, v); else localStorage.removeItem(SESSION_KEY);
  }

  function brandName() {
    return (window.RESTO_CONFIG && window.RESTO_CONFIG.shopName) || '';
  }

  function applyBrand() {
    var s = Store.cachedSettings() || {};
    document.documentElement.setAttribute('data-theme', s.theme || 'emerald');
    $('#brandName').textContent = brandName();
    $('#brandLogo').src = s.logo || '../icons/icon-192.png';
    document.title = brandName() + ' — لوحة المالك';
  }

  function showErr(msg) {
    var el = $('#gateErr');
    el.textContent = msg;
    el.hidden = false;
  }

  function gate() {
    $('#app').hidden = true;
    $('#gate').hidden = false;
    Store.rpc('resto_has_account').then(function (has) {
      $('#loginForm').hidden = has !== true;
      $('#setupForm').hidden = has === true;
      if ($('#forgotBtn')) $('#forgotBtn').hidden = has !== true;
      $('#gateSub').hidden = has !== true;
      if (has !== true) $('#gateSub').textContent = 'أول مرة تفتح النظام: اختار اسم مستخدم وكلمة مرور لحسابك.';
      setTimeout(function () { (has === true ? $('#loginUser') : $('#setupUser')).focus(); }, 200);
    }).catch(function () {
      $('#loginForm').hidden = false;
      $('#setupForm').hidden = true;
    });
  }

  function showRecovery(code) {
    if (!code) return;
    if (localStorage.getItem('resto.recoveryShown') === '1') return;
    $('#rcodeText').textContent = code;
    $('#recoverySheet').hidden = false;
  }

  function maybeShowRecovery(force) {
    if (!force && localStorage.getItem('resto.recoveryShown') === '1') return;
    if (!session || !session.token) return;
    Store.rpc('resto_issue_recovery', { p_token: session.token }).then(function (code) {
      if (!code) return;
      showRecovery(code);
    }).catch(function () {});
  }

  function enterApp() {
    $('#gate').hidden = true;
    $('#app').hidden = false;
    applyBrand();
    Store.loadSettings().then(applyBrand);
    startDashboard();
  }

  function doLogin(user, pass, btn) {
    $('#gateErr').hidden = true;
    if (btn) btn.disabled = true;
    return Store.rpc('resto_login', { p_user: user, p_pass: pass }).then(function (res) {
      if (btn) btn.disabled = false;
      if (!res || !res.token) { showErr('اسم المستخدم أو كلمة المرور غلط'); return false; }
      setSession({ token: res.token, username: res.username });
      enterApp();
      return true;
    }).catch(function () {
      if (btn) btn.disabled = false;
      showErr('مش قادر أوصل للسيرفر دلوقتي، جرّب تاني');
      return false;
    });
  }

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
    var sales = 0, cash = 0, wallet = 0, card = 0, profit = 0, counts = {};
    todays.forEach(function (o) {
      sales += +o.total;
      if (o.payment === 'wallet') wallet += +o.total; else if (o.payment === 'card') card += +o.total; else cash += +o.total;
      if (o.refunded_at) {
        var rf = +o.refund_total || 0;
        sales -= rf;
        if (o.payment === 'wallet') wallet -= rf; else if (o.payment === 'card') card -= rf; else cash -= rf;
      }
      (o.lines || []).forEach(function (l) {
        profit += ((+l.price) - (+l.cost || 0)) * (+l.qty);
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
    $('#cardTotal').textContent = money(card) + ' ج.م';
    $('#todayProfit').textContent = money(profit) + ' ج.م';
    $('#todayDate').textContent = fmtDay(new Date());

    var list = Object.keys(counts).map(function (n) { return { name: n, qty: counts[n].qty, total: counts[n].total }; })
      .sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5);

    if (!list.length) {
      $('#bestList').innerHTML = '<div class="best-empty">لسه مفيش مبيعات النهاردة.<br>أول طلب يتعمل على الكاشير هيظهر هنا على طول.</div>';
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

  function renderShifts() {
    var box = $('#shiftList'); if (!box) return;
    if (!allShifts.length) {
      box.innerHTML = '<div class="shift-empty">لسه مفيش ورديات مقفولة.<br>أول ما تقفل وردية على الكاشير هتلاقيها هنا.</div>';
      return;
    }
    box.innerHTML = allShifts.map(function (s) {
      var counted = (+s.counted_cash >= 0);
      var diff = +s.cash_diff || 0;
      var cashLine;
      if (!counted) { cashLine = '<div class="shift-cash">الدرج ماتعدّش في الوردية دي</div>'; }
      else if (Math.abs(diff) < 0.005) { cashLine = '<div class="shift-cash ok">الدرج مطابق — ' + money(s.counted_cash) + ' ج.م</div>'; }
      else if (diff > 0) { cashLine = '<div class="shift-cash bad">زيادة في الدرج ' + money(diff) + ' ج.م (معدود ' + money(s.counted_cash) + ')</div>'; }
      else { cashLine = '<div class="shift-cash bad">عجز في الدرج ' + money(-diff) + ' ج.م (معدود ' + money(s.counted_cash) + ')</div>'; }
      return '<div class="shift-row">' +
        '<div class="shift-top"><b>' + fmtDate(s.opened_at) + '</b><span>' + fmtTime(s.opened_at) + ' — ' + (s.closed_at ? fmtTime(s.closed_at) : '—') + ' · ' + (s.orders_count || 0) + ' طلب</span></div>' +
        '<div class="shift-figs">' +
          '<div><span>نقدي</span><b>' + money(s.cash_total) + '</b></div>' +
          '<div><span>فودافون كاش</span><b>' + money(s.wallet_total) + '</b></div>' +
          '<div><span>فيزا</span><b>' + money(s.card_total) + '</b></div>' +
        '</div>' + cashLine +
      '</div>';
    }).join('');
  }

  function renderOrders() {
    var rows = allOrders.filter(inRange).filter(matches);
    var sum = rows.reduce(function (a, o) { return a + (+o.total); }, 0);
    $('#ordersCount').textContent = rows.length ? (rows.length + ' طلب · ' + money(sum) + ' ج.م') : 'مفيش طلبات';

    if (!rows.length) {
      $('#ordersList').innerHTML = '<div class="empty">مفيش طلبات في الفترة دي.<br>أي طلب يتسجل على الكاشير بيوصل هنا لوحده.</div>';
      return;
    }
    $('#ordersList').innerHTML = rows.map(function (o) {
      var lines = (o.lines || []).map(function (l) {
        return esc(l.name) + ' ×' + l.qty + ' — ' + money(l.price * l.qty);
      }).join('<br>');
      var badge = o.payment === 'wallet'
        ? '<span class="badge wallet">فودافون كاش</span>'
        : (o.payment === 'card'
          ? '<span class="badge card">فيزا</span>'
          : '<span class="badge cash">كاش</span>');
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

  function custDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso), now = new Date();
    var same = d.toDateString() === now.toDateString();
    return same ? ('النهاردة ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))
                : d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  }

  function renderCustomers() {
    var el = $('#custList');
    if (!el) return;
    $('#custCount').textContent = customers.length ? (customers.length + ' عميل') : '';
    if (!customers.length) {
      el.innerHTML = '<div class="empty">لسه مفيش عملاء محفوظين.<br>أول ما تسجل عميل على الكاشير باسمه ورقمه، هيظهر هنا بإجمالي مشترياته وعدد طلباته وآخر زيارة.</div>';
      return;
    }
    el.innerHTML = customers.map(function (c) {
      return '<button class="cust" data-cust="' + c.id + '">' +
        '<span class="c-top"><b>' + esc(c.name) + '</b><i>' + esc(c.phone) + '</i></span>' +
        '<span class="c-bot"><b>' + (+c.total_spent).toFixed(2) + ' ج.م</b>' +
        '<i>' + c.orders_count + ' طلب · آخر زيارة ' + custDate(c.last_visit) + '</i></span>' +
        '</button>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('.cust'), function (b) {
      b.addEventListener('click', function () { openCustomer(b.getAttribute('data-cust')); });
    });
  }

  function openCustomer(id) {
    var c = customers.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    $('#custSheetName').textContent = c.name;
    $('#custSheetPhone').textContent = c.phone + ' · ' + c.orders_count + ' طلب · ' + (+c.total_spent).toFixed(2) + ' ج.م';
    var mine = (allOrders || []).filter(function (o) { return o.customer_id === id; });
    $('#custOrders').innerHTML = mine.length ? mine.map(function (o) {
      return '<div class="order"><div class="o-top"><b>#' + (o.order_no || '') + '</b><span>' + custDate(o.created_at) + '</span></div>' +
        '<div class="o-items">' + (o.lines || []).map(function (l) { return esc(l.name) + ' ×' + l.qty; }).join(' · ') + '</div>' +
        '<div class="o-bot"><b>' + (+o.total).toFixed(2) + ' ج.م</b><span>' + (o.payment === 'wallet' ? 'فودافون كاش' : (o.payment === 'card' ? 'فيزا' : 'كاش')) + '</span></div></div>';
    }).join('') : '<div class="empty">مفيش طلبات مسجلة للعميل ده لسه.</div>';
    $('#custSheet').hidden = false;
  }

  function renderItems() {
    $('#itemsCount').textContent = items.length ? (items.length + ' صنف') : '';
    if (!items.length) {
      $('#itemsList').innerHTML = '<div class="empty">لسه مفيش أصناف في المنيو.<br>ضيف أصنافك من شاشة الكاشير على الكمبيوتر، وهتظهر هنا بأسعارها.</div>';
      return;
    }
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
    if (!session) return;
    var p1 = Store.rpc('resto_orders_feed', { p_token: session.token, p_limit: 500 })
      .then(function (rows) {
        allOrders = rows || [];
        writeCache(CACHE_ORDERS, allOrders);
        setUpdated(true);
      })
      .catch(function (e) {
        if (e && (e.status === 400 || e.status === 401 || e.status === 403)) {
          setSession(null);
          gate();
          return;
        }
        allOrders = readCache(CACHE_ORDERS, []);
        setUpdated(false);
      });

    var p2i = Store.fetchItems()
      .then(function (rows) {
        if (rows && rows.length) { items = rows; writeCache(CACHE_ITEMS, items); }
        else { items = []; writeCache(CACHE_ITEMS, []); }
      })
      .catch(function () { items = readCache(CACHE_ITEMS, []); });

    var p3 = Store.rpc('resto_customers_feed', { p_token: session.token })
      .then(function (rows) { customers = rows || []; })
      .catch(function () { customers = []; });

    var p4 = Store.rpc('resto_shifts_feed', { p_token: session.token, p_limit: 20 })
      .then(function (rows) { allShifts = rows || []; })
      .catch(function () { allShifts = []; });

    return Promise.all([p1, p2i, p3, p4]).then(function () {
      renderToday(); renderOrders(); renderItems(); renderCustomers(); renderShifts();
    });
  }

  function on(id, ev, fn) { var el = document.getElementById(id.replace('#', '')); if (el) el.addEventListener(ev, fn); }

  function bindAuth() {
    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      doLogin($('#loginUser').value.trim(), $('#loginPass').value, $('#loginBtn'));
    });

    $('#setupForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var u = $('#setupUser').value.trim(), p = $('#setupPass').value;
      $('#gateErr').hidden = true;
      Store.rpc('resto_setup', { p_user: u, p_pass: p }).then(function (ok) {
        if (!ok) { showErr('الاسم لازم ٣ حروف على الأقل وكلمة المرور ٦ على الأقل'); return; }
        return doLogin(u, p, null).then(function () {
          setTimeout(function () { maybeShowRecovery(true); }, 900);
        });
      }).catch(function () { showErr('مش قادر أوصل للسيرفر دلوقتي، جرّب تاني'); });
    });

    on('#forgotBtn', 'click', function () {
      $('#loginForm').hidden = true; $('#setupForm').hidden = true;
      $('#forgotBtn').hidden = true; $('#gateErr').hidden = true;
      $('#resetForm').hidden = false;
      $('#resetUser').focus();
    });
    on('#resetBack', 'click', function () {
      $('#resetForm').hidden = true; $('#forgotBtn').hidden = false;
      $('#loginForm').hidden = false; $('#gateErr').hidden = true;
    });
    on('#resetForm', 'submit', function (e) {
      e.preventDefault();
      $('#gateErr').hidden = true;
      Store.rpc('resto_recovery_reset', {
        p_user: $('#resetUser').value.trim(),
        p_code: $('#resetCode').value.trim(),
        p_pass: $('#resetPass').value
      }).then(function (ok) {
        if (!ok) { showErr('الكود غلط أو كلمة المرور قصيرة (٦ حروف على الأقل)'); return; }
        $('#resetForm').hidden = true; $('#forgotBtn').hidden = false; $('#loginForm').hidden = false;
        $('#loginPass').value = '';
        $('#loginUser').value = $('#resetUser').value.trim();
        toast('تم تغيير كلمة المرور، ادخل بيها دلوقتي');
      }).catch(function () { showErr('مش قادر أوصل للسيرفر دلوقتي، جرّب تاني'); });
    });
    on('#copyCode', 'click', function () {
      var t = $('#rcodeText').textContent || '';
      if (navigator.clipboard) navigator.clipboard.writeText(t);
      toast('تم نسخ الكود');
    });
    on('#doneCode', 'click', function () {
      localStorage.setItem('resto.recoveryShown', '1');
      $('#recoverySheet').hidden = true;
    });
    on('#newRecovery', 'click', function () { maybeShowRecovery(true); });
    on('#wipeItems', 'click', function () {
      if (!confirm('هتمسح كل أصناف المنيو من الكاشير ومن اللوحة. الطلبات والمبيعات مش هتتأثر. تكمل؟')) return;
      Store.fetchItems().then(function (rows) {
        rows = rows || [];
        if (!rows.length) { toast('المنيو فاضي أصلاً'); return; }
        return rows.reduce(function (p, r) { return p.then(function () { return Store.deleteItem(r.id); }); }, Promise.resolve())
          .then(function () { toast('تم مسح ' + rows.length + ' صنف'); setTimeout(function () { location.reload(); }, 900); });
      }).catch(function () { toast('مش قادر أمسح دلوقتي'); });
    });

    $('#closeCustSheet') && $('#closeCustSheet').addEventListener('click', function () { $('#custSheet').hidden = true; });
    Array.prototype.forEach.call(document.querySelectorAll('#segTabs .seg-btn'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('#segTabs .seg-btn'), function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var tab = b.getAttribute('data-tab');
        $('#tabOverview').hidden = tab !== 'overview';
        $('#tabCustomers').hidden = tab !== 'customers';
        if (tab === 'customers') renderCustomers();
        window.scrollTo(0, 0);
      });
    });

    $('#settingsBtn').addEventListener('click', openSettings);
    bindPinSettings();
    $('#closeSettings').addEventListener('click', function () { $('#settingsSheet').hidden = true; });

    $('#setLogo').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if ($('#logoName')) $('#logoName').textContent = f.name;
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var k = Math.min(1, 400 / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          var data = c.toDataURL('image/png');
          Store.saveSettings({ logo: data }).then(function () {
            applyBrand();
            $('#logoPrev').src = data;
            toast('تم حفظ الشعار');
          }).catch(function () { toast('مش قادر أحفظ الشعار دلوقتي'); });
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(f);
    });

    $('#saveCreds').addEventListener('click', function () {
      var cur = $('#setCur').value, u = $('#setUser').value.trim(), p = $('#setPass').value;
      if (!cur) { toast('اكتب كلمة المرور الحالية'); return; }
      if (u.length < 1 || p.length < 1) { toast('اكتب اسم المستخدم وكلمة المرور الجديدة'); return; }
      Store.rpc('resto_login', { p_user: session.username, p_pass: cur }).then(function (res) {
        if (!res || !res.token) { toast('كلمة المرور الحالية غلط'); return; }
        return Store.rpc('resto_set_credentials', { p_token: session.token, p_user: u, p_pass: p }).then(function (ok) {
          if (!ok) { toast('مش قادر أغير البيانات، جرّب تاني'); return; }
          setSession({ token: session.token, username: u });
          $('#setCur').value = ''; $('#setPass').value = '';
          toast('تم تغيير بيانات الدخول');
        });
      }).catch(function () { toast('مش قادر أوصل للسيرفر دلوقتي'); });
    });

    $('#logoutBtn').addEventListener('click', function () {
      var t = session && session.token;
      setSession(null);
      $('#settingsSheet').hidden = true;
      if (t) Store.rpc('resto_logout', { p_token: t }).catch(function () {});
      gate();
    });

    $('#themeList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-theme]');
      if (!b) return;
      Store.saveSettings({ theme: b.getAttribute('data-theme') }).then(function () {
        applyBrand();
        renderThemes();
        toast('تم تغيير شكل النظام');
      }).catch(function () { toast('مش قادر أحفظ الشكل دلوقتي'); });
    });
  }

  function renderThemes() {
    var cur = (Store.cachedSettings() || {}).theme || 'emerald';
    $('#themeList').innerHTML = THEMES.map(function (t) {
      return '<button class="theme' + (t.id === cur ? ' active' : '') + '" data-theme="' + t.id + '">' +
        '<span class="sw" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"></span>' +
        '<b>' + t.name + '</b><span class="td">' + t.desc + '</span></button>';
    }).join('');
  }

  function refreshPinState() {
    Store.rpc('resto_owner_pin_state').then(function (r) {
      var el = $('#pinState'); if (!el) return;
      el.textContent = (r && r.set) ? 'الرمز مفعّل — الكاشير بيطلبه قبل الفواتير وقفل الوردية.' : 'مفيش رمز — الكاشير بيفتح الفواتير ويقفل الوردية من غير رمز.';
    }).catch(function () {});
  }

  function bindPinSettings() {
    $('#savePin').addEventListener('click', function () {
      var v = ($('#setPin').value || '').trim();
      if (!/^[0-9]{4,6}$/.test(v)) { toast('الرمز 4 أرقام على الأقل'); return; }
      Store.rpc('resto_set_owner_pin', { p_token: session.token, p_pin: v }).then(function () {
        $('#setPin').value = '';
        toast('تم حفظ رمز المالك');
        refreshPinState();
      }).catch(function () { toast('مش قادر أحفظ دلوقتي'); });
    });
    $('#clearPin').addEventListener('click', function () {
      Store.rpc('resto_clear_owner_pin', { p_token: session.token }).then(function () {
        toast('تم إزالة رمز المالك');
        refreshPinState();
      }).catch(function () { toast('مش قادر أعدّل دلوقتي'); });
    });
  }

  function openSettings() {
    var s = Store.cachedSettings() || {};
    loadUsers();
    $('#logoPrev').src = s.logo || '../icons/icon-192.png';
    if ($('#setTax')) $('#setTax').value = (s.tax_rate ? s.tax_rate : '');
    if ($('#setLines')) $('#setLines').value = s.receipt_lines || '';
    $('#setUser').value = session ? session.username : '';
    renderThemes();
    refreshPinState();
    $('#settingsSheet').hidden = false;
  }

  function toast(msg) {
    var el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = 'position:fixed;bottom:20px;right:50%;transform:translateX(50%);background:#14231e;color:#f7f3ea;' +
      'padding:11px 18px;border-radius:12px;font-size:13px;font-weight:700;z-index:99;box-shadow:0 14px 30px rgba(0,0,0,.3)';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function renderUsers(list) {
    var el = $('#userList');
    if (!el) return;
    if (!list || !list.length) { el.innerHTML = '<p class="set-hint">مفيش مستخدمين زيادة. المدير الحالي هو حسابك، وأي كاشير تضيفه هيبان هنا.</p>'; return; }
    el.innerHTML = list.map(function (u) {
      return '<div class="user-row"><b>' + esc(u.username) + '</b><span>' + (u.role === 'admin' ? 'مدير' : 'كاشير') + '</span>' +
        '<button class="btn ghost small" type="button" data-deluser="' + esc(u.username) + '">حذف</button></div>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('[data-deluser]'), function (b) {
      b.addEventListener('click', function () {
        var u = b.getAttribute('data-deluser');
        Store.rpc('resto_user_del', { p_token: session.token, p_user: u }).then(function (ok) {
          toast(ok ? 'اتحذف ' + u : 'مش قادر أحذف المستخدم');
          loadUsers();
        }).catch(function () { toast('مش قادر أحذف دلوقتي'); });
      });
    });
  }

  function loadUsers() {
    if (!session || !session.token) return;
    Store.rpc('resto_users_list', { p_token: session.token }).then(renderUsers).catch(function () {});
  }

  function bindUsers() {
    var b = $('#addUserBtn');
    if (!b) return;
    b.addEventListener('click', function () {
      var u = ($('#newUserName').value || '').trim();
      var p = $('#newUserPass').value || '';
      var r = $('#newUserRole').value;
      if (u.length < 3 || p.length < 4) { toast('اسم المستخدم 3 حروف على الأقل وكلمة المرور 4 على الأقل'); return; }
      b.disabled = true;
      Store.rpc('resto_user_add', { p_token: session.token, p_user: u, p_pass: p, p_role: r }).then(function (ok) {
        if (ok) { toast('تمت إضافة ' + u); $('#newUserName').value = ''; $('#newUserPass').value = ''; loadUsers(); }
        else toast('مش قادر أضيف المستخدم');
      }).catch(function () { toast('مش قادر أضيف دلوقتي'); }).then(function () { b.disabled = false; });
    });
  }

  function bindSettingsTax() {
    var b = $('#saveTaxLines');
    if (!b) return;
    b.addEventListener('click', function () {
      var rate = Math.max(0, Math.min(100, parseFloat($('#setTax').value) || 0));
      var lines = String($('#setLines').value || '');
      b.disabled = true;
      Store.saveSettings({ tax_rate: rate, receipt_lines: lines }).then(function () {
        toast('تم حفظ الضريبة وسطور الفاتورة');
      }).catch(function () { toast('مش قادر أحفظ دلوقتي، جرّب تاني'); })
        .then(function () { b.disabled = false; });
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
  }

  function startDashboard() {
    allOrders = readCache(CACHE_ORDERS, []);
    items = readCache(CACHE_ITEMS, []);
    renderToday(); renderOrders(); renderItems();
    load();
    if (!timer) timer = setInterval(load, 10000);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('../sw.js').catch(function () {});
    }
  }

  function boot() {
    bindAuth();
    bind();
    bindSettingsTax();
    bindUsers();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && session) load(); });
    if (session && session.token) {
      Store.rpc('resto_check', { p_token: session.token }).then(function (name) {
        if (name) enterApp();
        else { setSession(null); gate(); }
      }).catch(function () { enterApp(); });
    } else {
      gate();
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'doneCode') {
      localStorage.setItem('resto.recoveryShown', '1');
      var s = document.getElementById('recoverySheet'); if (s) s.hidden = true;
    }
    if (t.id === 'copyCode') {
      var c = document.getElementById('rcodeText');
      if (c && navigator.clipboard) navigator.clipboard.writeText(c.textContent || '');
    }
  });

  boot();
})();
