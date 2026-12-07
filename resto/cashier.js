/* شاشة الكاشير */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* الأقسام بقت من قاعدة البيانات: أي قسم يضيفه صاحب المطعم يظهر هنا وفي فورم الصنف */
  var CATS = [['all', 'الكل']];
  var CAT_NAMES = {};

  function refreshCats() {
    var rows = Store.cachedCategories();
    CATS = [['all', 'الكل']].concat(rows.map(function (c) { return [c.id, c.name]; }));
    CAT_NAMES = {};
    rows.forEach(function (c) { CAT_NAMES[c.id] = c.name; });
    if (activeCat !== 'all' && !CAT_NAMES[activeCat]) activeCat = 'all';
  }

  var currentCustomer = null;
  var editingCustomer = null;

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'i-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function brandName() {
    return (window.RESTO_CONFIG && window.RESTO_CONFIG.shopName) || '';
  }

  function applyBrand() {
    var s = Store.cachedSettings() || {};
    document.documentElement.setAttribute('data-theme', s.theme || 'emerald');
    $('#brandName').textContent = brandName();
    $('#brandLogo').src = s.logo || 'icons/icon-192.png';
    if ($('#loginLogo')) $('#loginLogo').src = s.logo || 'icons/icon-192.png';
    if ($('#loginShop')) $('#loginShop').textContent = brandName();
    document.title = brandName() + ' — كاشير';
  }

  var cart = [];
  var discount = 0;
  var payment = 'cash';
  /* ===== الجلسة: تسجيل دخول أولاً، وبعدها كل الشاشات متاحة للي داخل ===== */
  var SESSION_KEY = 'resto.session.v1';
  var CRED_KEY = 'resto.cred.v1';
  var session = null;

  function saveSession(s) {
    session = s || null;
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function loadCreds() {
    try { return JSON.parse(localStorage.getItem(CRED_KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  function hashPass(salt, pass) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pass)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    }).catch(function () { return ''; });
  }

  function saveCred(user, pass) {
    var salt = uid();
    return hashPass(salt, pass).then(function (h) {
      if (!h) return;
      try {
        var creds = loadCreds();
        creds[String(user).toLowerCase()] = { salt: salt, hash: h };
        localStorage.setItem(CRED_KEY, JSON.stringify(creds));
      } catch (e) {}
    }).catch(function () {});
  }

  function offlineCredFor(user) {
    var seed = window.RESTO_OFFLINE_CRED;
    if (seed && seed.user && seed.hash && String(seed.user).toLowerCase() === String(user).toLowerCase()) {
      return { salt: seed.salt || '', hash: seed.hash };
    }
    return loadCreds()[String(user).toLowerCase()] || null;
  }

  function checkCredOffline(user, pass) {
    var c = offlineCredFor(user);
    if (!c || !c.hash) return Promise.resolve(false);
    return hashPass(c.salt || '', pass).then(function (h) { return !!h && h === c.hash; });
  }

  function showGate(msg) {
    saveSession(null);
    document.body.classList.add('locked');
    if ($('#loginPassT')) $('#loginPassT').value = '';
    if ($('#loginErr')) {
      $('#loginErr').hidden = !msg;
      if (msg) $('#loginErr').textContent = msg;
    }
    $('#loginOverlay').hidden = false;
    setTimeout(function () { if ($('#loginUserT')) $('#loginUserT').focus(); }, 150);
  }

  function applySession() {
    var b = $('#roleBtn');
    if (!b) return;
    b.hidden = false;
    b.textContent = session ? (session.username + ' · خروج') : 'دخول';
  }

  function enterApp(name, offline, token) {
    saveSession({ username: name, token: token || '', at: Date.now() });
    document.body.classList.remove('locked');
    $('#loginOverlay').hidden = true;
    $('#loginErr').hidden = true;
    $('#loginPassT').value = '';
    applySession();
    toast((offline ? 'دخلت بدون نت · ' : 'أهلاً ') + name);
    setTimeout(function () { $('#search').focus(); }, 200);
    setTimeout(offerRegistration, 1200);
  }

  var LO_KEY = 'resto.localowner.v1';

  function loadLocalOwner() {
    try { return JSON.parse(localStorage.getItem(LO_KEY) || 'null'); } catch (e) { return null; }
  }

  function saveLocalOwner(o) {
    try { localStorage.setItem(LO_KEY, JSON.stringify(o)); } catch (e) {}
  }

  function hasAccounts() {
    if (Object.keys(loadCreds()).length) return true;
    return !!(window.RESTO_OFFLINE_CRED && window.RESTO_OFFLINE_CRED.hash);
  }

  function showSetup(on) {
    var box = $('#loginSetup');
    if (!box) return;
    box.hidden = !on;
    if ($('#loginHint')) $('#loginHint').hidden = !!on;
    if (on) setTimeout(function () { if ($('#suUser')) $('#suUser').focus(); }, 120);
  }

  function doLocalSetup() {
    var u = ($('#suUser').value || '').trim();
    var p = $('#suPass').value || '';
    var p2 = $('#suPass2').value || '';
    var err = function (m) { $('#suErr').textContent = m; $('#suErr').hidden = false; };
    $('#suErr').hidden = true;
    if (!u) return err('اكتب اسم المستخدم');
    if (p.length < 4) return err('كلمة المرور 4 حروف أو أرقام على الأقل');
    if (p !== p2) return err('كلمتا المرور مش زي بعض');
    $('#suSave').disabled = true;
    saveCred(u, p).then(function () {
      saveLocalOwner({ user: u, synced: false, blocked: false });
      enterApp(u, true);
      toast('اتعمل حساب المالك على الجهاز ده');
    }).then(function () { $('#suSave').disabled = false; });
  }

  function offerRegistration() {
    var lo = loadLocalOwner();
    if (!lo || lo.synced || lo.blocked || !navigator.onLine) return;
    if ($('#regOverlay').hidden === false) return;
    $('#regPass').value = '';
    $('#regErr').hidden = true;
    $('#regOverlay').hidden = false;
  }

  function registerLocalOwner() {
    var lo = loadLocalOwner();
    if (!lo) { $('#regOverlay').hidden = true; return; }
    var p = $('#regPass').value || '';
    if (!p) { $('#regErr').textContent = 'اكتب كلمة المرور'; $('#regErr').hidden = false; return; }
    $('#regOk').disabled = true;
    Store.rpc('resto_setup', { p_user: lo.user, p_pass: p }).then(function (ok) {
      if (ok) {
        saveLocalOwner({ user: lo.user, synced: true, blocked: false });
        $('#regOverlay').hidden = true;
        toast('تم تسجيل حساب المالك في قاعدة البيانات');
      } else {
        saveLocalOwner({ user: lo.user, synced: false, blocked: true });
        $('#regErr').textContent = 'قاعدة البيانات فيها حساب مالك بالفعل — الحساب ده هيفضل على الجهاز ده بس';
        $('#regErr').hidden = false;
      }
    }).catch(function () {
      $('#regErr').textContent = 'مش قادر أسجل دلوقتي، جرّب تاني';
      $('#regErr').hidden = false;
    }).then(function () { $('#regOk').disabled = false; });
  }

  function doSignIn() {
    var u = ($('#loginUserT').value || '').trim();
    var p = $('#loginPassT').value || '';
    if (!u || !p) { $('#loginErr').textContent = 'اكتب اسم المستخدم وكلمة المرور'; $('#loginErr').hidden = false; return; }
    var btn = $('#loginOk');
    btn.disabled = true;
    $('#loginErr').hidden = true;
    Store.rpc('resto_login_user', { p_user: u, p_pass: p }).then(function (res) {
      if (res && res.ok) {
        saveCred(u, p);
        enterApp(res.username || u, false, res.token);
        return;
      }
      $('#loginErr').textContent = 'اسم المستخدم أو كلمة المرور غلط';
      $('#loginErr').hidden = false;
    }).catch(function () {
      /* مفيش نت: نقبل الحساب المحفوظ على الجهاز ده */
      checkCredOffline(u, p).then(function (ok) {
        if (ok) { enterApp(u, true); return; }
        if (!navigator.onLine && !hasAccounts()) {
          $('#loginErr').hidden = true;
          showSetup(true);
          return;
        }
        $('#loginErr').textContent = navigator.onLine
          ? 'مش قادر أدخل دلوقتي، جرّب تاني'
          : 'كلمة المرور مش مظبوطة على الجهاز ده — جرّب تاني';
        $('#loginErr').hidden = false;
      });
    }).then(function () { btn.disabled = false; });
  }

  function signOut() {
    saveSession(null);
    applySession();
    showGate('');
  }

  function payLabel(p) { return p === 'wallet' ? 'فودافون كاش' : (p === 'card' ? 'فيزا' : 'كاش'); }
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
  function netTotal() { return Math.max(0, subtotal() - discount); }
  function taxRate() { var s = Store.cachedSettings() || {}; var r = +s.tax_rate || 0; return r > 0 ? r : 0; }
  function taxAmount() { return Math.round(netTotal() * taxRate()) / 100; }
  function total() { return Math.round((netTotal() + taxAmount()) * 100) / 100; }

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

  function welcomeHTML() {
    return '<div class="welcome">' +
      '<div class="wicon">🍽️</div>' +
      '<h3>منيو مطعمك لسه فاضي</h3>' +
      '<p>ضيف أول صنف بالاسم والسعر والصورة، وهيظهر على طول هنا وعلى فونك في لوحة المالك.</p>' +
      '<p class="hint">بعد ما تضيف أصنافك، افتح وردية وابدأ تسجل طلبات.</p>' +
      '<button class="btn primary" data-open-add>إضافة أول صنف</button>' +
      '</div>';
  }

  function custStats() {
    var map = {};
    Store.customers().forEach(function (c) { map[c.id] = { id: c.id, name: c.name, phone: c.phone, count: 0, total: 0, last: null }; });
    Store.orders().forEach(function (o) {
      var m = o && o.customer_id ? map[o.customer_id] : null;
      if (!m) return;
      m.count++; m.total += Number(o.total || 0);
      if (!m.last || String(o.created_at) > String(m.last)) m.last = o.created_at;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function custRowHTML(c) {
    return '<button class="crow" type="button" data-cust="' + c.id + '">' +
      '<span class="cr-main"><b>' + esc(c.name) + '</b><i>' + esc(c.phone) + '</i></span>' +
      '<span class="cr-side"><b>' + money(c.total) + ' ج.م</b><i>' + c.count + ' طلب</i></span>' +
      '</button>';
  }

  function invMatches(o, q) {
    if (!q) return true;
    var s = String(o.order_no || '') + ' ' + String(o.customer_name || '') + ' ' + (o.lines || []).map(function (l) { return l.name; }).join(' ');
    return s.toLowerCase().indexOf(q) >= 0;
  }

  function renderInvList() {
    var q = ($('#invSearch').value || '').trim().toLowerCase();
    var rows = Store.orders().filter(function (o) { return invMatches(o, q); }).slice(0, 200);
    var el = $('#invRows');
    if (!rows.length) {
      el.innerHTML = '<div class="empty">' + (q ? 'مفيش فاتورة بالرقم أو الاسم ده.' : 'لسه مفيش فواتير على الجهاز.<br>أول طلب تقفله هيظهر هنا ويفضل محفوظ حتى لو النت قطع.') + '</div>';
      return;
    }
    el.innerHTML = rows.map(function (o) {
      var rf = o.refunded_at
        ? '<span class="rfd-badge">مسترجعة ' + money(o.refund_total) + '</span>'
        : '<button class="rfd-btn" type="button" data-refund="' + esc(o.id) + '">استرجاع</button>';
      return '<div class="invrow">' +
        '<button class="crow" type="button" data-inv="' + esc(o.id) + '">' +
        '<span class="cr-main"><b>#' + esc(o.order_no) + ' · ' + money(o.total) + ' ج.م</b><i>' + esc(fmtDate(o.created_at)) + ' · ' + payLabel(o.payment) + '</i></span>' +
        '<span class="cr-side"><b>' + (o.lines || []).length + ' صنف</b><i>' + esc((o.lines || []).map(function (l) { return l.name; }).slice(0, 2).join(' · ')) + '</i></span>' +
        '</button>' + rf + '</div>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('[data-refund]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-refund');
        var o = Store.orders().filter(function (x) { return String(x.id) === id; })[0];
        if (!o) return;
        openRefund(o);
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll('.crow'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-inv');
        var o = Store.orders().filter(function (x) { return String(x.id) === id; })[0];
        if (o) showReceipt(o);
      });
    });
  }

  function renderCustList() {
    var q = ($('#custSearch').value || '').trim().toLowerCase();
    var rows = custStats().filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) >= 0 || c.phone.indexOf(q) >= 0;
    }).sort(function (a, b) { return (String(b.last || '') > String(a.last || '')) ? 1 : -1; });
    var el = $('#custRows');
    if (!rows.length) {
      el.innerHTML = '<div class="empty">' + (q ? 'مفيش عميل بالاسم أو الرقم ده.' : 'لسه مفيش عملاء محفوظين.<br>اضغط "عميل جديد" أو احفظ عميل من شاشة الطلب.') + '</div>';
      return;
    }
    el.innerHTML = rows.map(custRowHTML).join('');
    Array.prototype.forEach.call(el.querySelectorAll('.crow'), function (b) {
      b.addEventListener('click', function () { openCustDetail(b.getAttribute('data-cust')); });
    });
  }

  function openCustDetail(id) {
    var c = custStats().filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var mine = Store.orders().filter(function (o) { return o.customer_id === id; });
    var html = '<div class="cd-head"><div><b>' + esc(c.name) + '</b><span>' + esc(c.phone) + '</span></div>' +
      '<div class="cd-actions"><button class="btn ghost small" type="button" id="editCustBtn">تعديل</button>' +
      '<button class="btn ghost small" type="button" id="closeCustDetail">رجوع</button></div></div>' +
      '<div class="cd-sum"><span>إجمالي المشتريات <b>' + money(c.total) + ' ج.م</b></span><span>عدد الطلبات <b>' + c.count + '</b></span></div>';
    if (!mine.length) html += '<div class="empty">مفيش طلبات مسجلة للعميل ده على الجهاز.</div>';
    else html += '<div class="cd-orders">' + mine.map(function (o) {
      return '<div class="cd-order"><div class="co-top"><b>#' + (o.order_no || '') + '</b><span>' + fmtDate(o.created_at) + '</span></div>' +
        '<div class="co-items">' + (o.lines || []).map(function (l) { return esc(l.name) + ' ×' + l.qty; }).join(' · ') + '</div>' +
        '<div class="co-bot"><b>' + money(o.total) + ' ج.م</b><span>' + payLabel(o.payment) + '</span></div></div>';
    }).join('') + '</div>';
    var d = $('#custDetail');
    d.innerHTML = html; d.hidden = false;
    $('#custRows').hidden = true; $('#custSearch').hidden = true;
    $('#closeCustDetail').addEventListener('click', function () { d.hidden = true; $('#custRows').hidden = false; $('#custSearch').hidden = false; });
    $('#editCustBtn').addEventListener('click', function () { openCustForm(c); });
  }

  function openCustForm(c) {
    editingCustomer = c || null;
    $('#custOverlay').hidden = false;
    $('#custNameInput').value = c ? c.name : '';
    $('#custPhoneInput').value = c ? c.phone : '';
    renderCustSuggest();
    setTimeout(function () { $('#custNameInput').focus(); }, 120);
  }

  function renderCustSuggest() {
    var el = $('#custSuggest'); if (!el) return;
    var list = Store.customers();
    if (!list.length) { el.innerHTML = ''; return; }
    el.innerHTML = '<span class="s-lbl">عملاء محفوظين</span>' + list.slice(0, 6).map(function (c) {
      return '<button class="s-chip" type="button" data-cu="' + c.id + '" data-nm="' + esc(c.name) + '" data-ph="' + esc(c.phone) + '">' + esc(c.name) + ' · ' + esc(c.phone) + '</button>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('.s-chip'), function (b) {
      b.addEventListener('click', function () {
        currentCustomer = { id: b.getAttribute('data-cu'), name: b.getAttribute('data-nm'), phone: b.getAttribute('data-ph') };
        renderCart(); $('#custOverlay').hidden = true; toast('العميل اتحفظ على الطلب');
      });
    });
  }

  function renderGrid() {
    if (!Store.cachedItems().length) { $('#grid').innerHTML = welcomeHTML(); return; }
    var items = visibleItems();
    if (!items.length) {
      $('#grid').innerHTML = '<div class="empty" style="grid-column:1/-1"><b>مفيش صنف بالاسم ده</b>جرّب كلمة تانية أو اختار قسم مختلف.</div>';
      return;
    }
    $('#grid').innerHTML = items.map(function (it, idx) {
      return '<div class="card" role="button" tabindex="0" data-add="' + it.id + '">' +
        (it.img ? '<img src="' + esc(it.img) + '" alt="" loading="' + (idx < 8 ? 'eager' : 'lazy') + '">' : '') +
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
    else cart.push({ id: item.id, name: item.name, price: +item.price, cost: +(item.cost || 0), qty: 1 });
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
    var tr = $('#taxRow');
    if (tr) {
      var r0 = taxRate();
      tr.hidden = !(r0 > 0);
      if (r0 > 0) { $('#taxRateLbl').textContent = 'ضريبة ' + r0 + '%'; $('#taxVal').textContent = money(taxAmount()) + ' ج.م'; }
    }
    $('#orderNoPreview').textContent = '#' + peekNo();
    $('#confirmBtn').disabled = !cart.length;
    if ($('#custBtn')) $('#custBtn').textContent = currentCustomer ? currentCustomer.name : 'بدون عميل';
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
    $('#startShiftOverlay').hidden = !!s || !Store.cachedItems().length;
  }

  function summaryHTML(st, opened, closed) {
    return '' +
      '<div><span>وقت الفتح</span><b>' + (opened ? fmtTime(opened) : '—') + '</b></div>' +
      '<div><span>وقت القفل</span><b>' + (closed ? fmtTime(closed) : 'الآن') + '</b></div>' +
      '<div><span>عدد الطلبات</span><b>' + st.orders + '</b></div>' +
      '<div><span>إجمالي المبيعات</span><b>' + money(st.total) + ' ج.م</b></div>' +
      '<div class="wide pay3">' +
      '<div><span>نقدي</span><b>' + money(st.cash) + ' ج.م</b></div>' +
      '<div><span>فودافون كاش</span><b>' + money(st.wallet) + ' ج.م</b></div>' +
      '<div><span>فيزا</span><b>' + money(st.card) + ' ج.م</b></div>' +
      '</div>' +
      '<div><span>ربح الوردية</span><b>' + money(st.profit) + ' ج.م</b></div>' +
      '<div class="wide"><span>الأكثر مبيعًا</span><b>' + (st.best || '—') + '</b></div>';
  }

  /* ===== الفاتورة ===== */
  function receiptHTML(order) {
    var rows = order.lines.map(function (l) {
      return '<tr><td>' + esc(l.name) + '</td><td class="n">' + l.qty + '</td><td class="n">' + money(l.price * l.qty) + '</td></tr>';
    }).join('');
    var disc = order.discount > 0
      ? '<div><span>خصم</span><span>-' + money(order.discount) + '</span></div>' : '';
    var pay = payLabel(order.payment);
    return '' +
      '<div class="r-head"><strong>' + esc(brandName()) + '</strong><span>فاتورة</span></div>' +
      '<div class="r-meta"><span>فاتورة رقم #' + order.order_no + '</span><span>' + fmtDate(order.created_at) + ' — ' + fmtTime(order.created_at) + '</span></div>' +
      '<table><thead><tr><th>الصنف</th><th class="n">عدد</th><th class="n">الإجمالي</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="r-tot">' +
      '<div><span>الإجمالي الفرعي</span><span>' + money(order.subtotal) + '</span></div>' +
      disc +
      (order.tax > 0 ? '<div><span>ضريبة ' + (order.tax_rate || 0) + '%</span><span>' + money(order.tax) + '</span></div>' : '') +
      '<div class="grand"><span>الإجمالي</span><span>' + money(order.total) + ' ج.م</span></div>' +
      '<div><span>طريقة الدفع</span><span>' + pay + '</span></div>' +
      '</div>' +
      '<div class="r-foot">' + extraLinesHTML() + 'شكرًا لزيارتكم — نورتونا</div>';
  }

  function extraLinesHTML() {
    var s = Store.cachedSettings() || {};
    var txt = String(s.receipt_lines || '').trim();
    if (!txt) return '';
    return txt.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      return '<div>' + esc(l.trim()) + '</div>';
    }).join('');
  }

  var refundOrderRef = null;

  function openRefund(order) {
    refundOrderRef = order;
    $('#refundOrderNo').textContent = '#' + order.order_no + ' · ' + money(order.total) + ' ج.م';
    $('#refundAmount').value = money(order.total);
    $('#refundReason').value = '';
    $('#refundErr').hidden = true;
    $('#refundOverlay').hidden = false;
    setTimeout(function () { $('#refundAmount').focus(); }, 120);
  }

  function submitRefund() {
    if (!refundOrderRef) return;
    var amt = Math.round((parseFloat($('#refundAmount').value) || 0) * 100) / 100;
    var reason = ($('#refundReason').value || '').trim();
    if (!(amt > 0) || amt > (+refundOrderRef.total + 0.001)) {
      $('#refundErr').textContent = 'المبلغ لازم يكون أكبر من صفر ومش أكتر من إجمالي الفاتورة';
      $('#refundErr').hidden = false; return;
    }
    $('#refundOk').disabled = true;
    Store.refundOrder(refundOrderRef.id, amt, reason, '').then(function () {
      $('#refundOverlay').hidden = true;
      renderInvList(); renderShift();
      toast('تم تسجيل استرجاع ' + money(amt) + ' ج.م');
    }).catch(function (e) {
      var map = { pin: 'رمز المالك غلط', already: 'الفاتورة دي مسترجعة قبل كده', amount: 'المبلغ مش مظبوط', not_found: 'الفواتير مش موجودة' };
      $('#refundErr').textContent = map[e.code] || 'مش قادر أسجل الاسترجاع دلوقتي، جرّب تاني';
      $('#refundErr').hidden = false;
    }).then(function () { $('#refundOk').disabled = false; });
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
      if (e.target.closest('[data-open-add]')) { openItemForm(null); return; }
      var b = e.target.closest('[data-add]'); if (!b) return;
      addItem(b.getAttribute('data-add'));
    });

    $('#menuBtn').addEventListener('click', openMenu);
    $('#closeMenuBtn').addEventListener('click', function () { $('#menuOverlay').hidden = true; });
    $('#addItemBtn').addEventListener('click', function () { openItemForm(null); });
    if ($('#addCatBtn')) {
      $('#setBtn').addEventListener('click', openSettings);
    $('#closeSet').addEventListener('click', function () { $('#setOverlay').hidden = true; document.body.classList.remove('panel-open'); });
    $('#savePassBtn').addEventListener('click', saveOwnPassword);
    $('#saveSetBtn').addEventListener('click', saveShopSettings);
    $('#addUserBtn').addEventListener('click', addUser);
    $('#backupBtn').addEventListener('click', backupNow);
    $('#restoreBtn').addEventListener('click', function () { $('#restoreFile').click(); });
    $('#restoreFile').addEventListener('change', function (e) { restoreFromFile(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('#addCatBtn').addEventListener('click', function () { openCatForm(null); });
      $('#catSave').addEventListener('click', saveCat);
      $('#catCancel').addEventListener('click', function () { $('#catOverlay').hidden = true; });
      $('#catName').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveCat(); } });
    }
    $('#cancelItemBtn').addEventListener('click', function () { $('#itemOverlay').hidden = true; });
    $('#itemForm').addEventListener('submit', saveItem);
    $('#itemPhoto').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) pickPhoto(e.target.files[0]);
    });
    $('#adminList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-edit],[data-del]');
      if (!b) return;
      var id = b.getAttribute('data-edit') || b.getAttribute('data-del');
      var item = Store.cachedItems().filter(function (i) { return i.id === id; })[0];
      if (!item) return;
      if (b.hasAttribute('data-edit')) { openItemForm(item); return; }
      if (!confirm('تحذف "' + item.name + '" من المنيو؟')) return;
      if (!navigator.onLine) { toast('محتاج نت عشان تحذف صنف'); return; }
      Store.deleteItem(id)
        .then(function () { return Store.refreshItems(); })
        .then(function () { renderGrid(); renderAdmin(); renderShift(); toast('تم حذف الصنف'); })
        .catch(function () { toast('مش عارف أحذف دلوقتي، جرّب تاني'); });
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
        var code = e.target.value.trim();
        var byCode = code ? Store.cachedItems().filter(function (it) { return it.barcode && String(it.barcode) === code; })[0] : null;
        if (byCode) { addItem(byCode.id); e.target.value = ''; term = ''; renderGrid(); e.target.select(); return; }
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

    $('#custBtn').addEventListener('click', function () { openCustForm(null); });
    $('#invBtn').addEventListener('click', function () {
      $('#invOverlay').hidden = false; document.body.classList.add('panel-open');
      $('#invSearch').value = '';
      renderInvList();
    });
    $('#closeInv').addEventListener('click', function () { $('#invOverlay').hidden = true; document.body.classList.remove('panel-open'); });
    $('#invSearch').addEventListener('input', renderInvList);
    $('#custListBtn').addEventListener('click', function () {
      $('#custListOverlay').hidden = false; document.body.classList.add('panel-open');
      $('#custDetail').hidden = true; $('#custRows').hidden = false; $('#custSearch').hidden = false;
      $('#custSearch').value = '';
      renderCustList();
    });
    $('#closeCustList').addEventListener('click', function () { $('#custListOverlay').hidden = true; document.body.classList.remove('panel-open'); });
    $('#newCustBtn').addEventListener('click', function () { openCustForm(null); });
    $('#custSearch').addEventListener('input', renderCustList);
    $('#custNoneBtn').addEventListener('click', function () {
      currentCustomer = null; renderCart(); $('#custOverlay').hidden = true; toast('الطلب من غير عميل');
    });
    $('#custForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var nm = $('#custNameInput').value.trim(), ph = $('#custPhoneInput').value.trim();
      if (!nm || ph.replace(/\D/g, '').length < 7) { toast('اكتب اسم العميل ورقم موبايل صحيح'); return; }
      $('#custSaveBtn').disabled = true;
      var job = editingCustomer ? Store.updateCustomer(editingCustomer.id, nm, ph).then(function () { return { id: editingCustomer.id, name: nm, phone: ph }; }) : Store.saveCustomer(nm, ph);
      job.then(function (cu) {
        currentCustomer = cu; renderCart();
        $('#custOverlay').hidden = true;
        $('#custNameInput').value = ''; $('#custPhoneInput').value = '';
        editingCustomer = null;
        renderCustList();
        toast('تم حفظ العميل');
      }).catch(function () { toast('مش قادر أحفظ العميل دلوقتي'); })
        .then(function () { $('#custSaveBtn').disabled = false; });
    });

    $('#confirmBtn').addEventListener('click', function () {
      if (!cart.length) return;
      if (!Store.shift()) { renderShift(); return; }
      var order = Store.placeOrder(cart, { discount: discount, payment: payment, customer: currentCustomer });
      currentCustomer = null;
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
    $('#loginOk').addEventListener('click', doSignIn);
    $('#loginPassT').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSignIn(); } });
    $('#loginUserT').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#loginPassT').focus(); } });
    if ($('#suSave')) {
      $('#suSave').addEventListener('click', doLocalSetup);
      $('#suPass2').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doLocalSetup(); } });
    }
    if ($('#regOk')) {
      $('#regOk').addEventListener('click', registerLocalOwner);
      $('#regLater').addEventListener('click', function () { $('#regOverlay').hidden = true; });
    }
    if ($('#roleBtn')) {
      $('#roleBtn').addEventListener('click', function () {
        if (!session) { showGate(''); return; }
        signOut();
      });
    }
    if ($('#refundOk')) {
      $('#refundOk').addEventListener('click', submitRefund);
      $('#refundCancel').addEventListener('click', function () { $('#refundOverlay').hidden = true; });
    }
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
      openCloseSummary();
    });

    function openCloseSummary() {
      var s = Store.shift(); if (!s) return;
      var st = Store.shiftStats();
      $('#shiftSummary').innerHTML = summaryHTML(st, s.opened_at, null);
      $('#countedCash').value = '';
      $('#cashDiff').textContent = 'اكتب المبلغ اللي عدته';
      $('#cashDiff').className = 'cash-diff';
      $('#closeShiftOverlay').hidden = false;
      setTimeout(function () { $('#countedCash').focus(); }, 100);
    }

    $('#cancelCloseBtn').addEventListener('click', function () { $('#closeShiftOverlay').hidden = true; });

    $('#confirmCloseBtn').addEventListener('click', function () {
      var counted = parseFloat($('#countedCash').value);
      var closed = Store.closeShift({ counted_cash: isNaN(counted) ? -1 : counted });
      $('#closeShiftOverlay').hidden = true;
      renderShift(); renderCart();
      if (closed) toast('تم قفل الوردية — إجمالي ' + money(closed.total) + ' ج.م في ' + closed.orders_count + ' طلب');
    });

    $('#countedCash').addEventListener('input', function () {
      var st = Store.shiftStats(); if (!st) return;
      var v = parseFloat(this.value); var el = $('#cashDiff');
      if (isNaN(v)) { el.textContent = 'اكتب المبلغ اللي عدته'; el.className = 'cash-diff'; return; }
      var d = Math.round((v - st.cash) * 100) / 100;
      if (Math.abs(d) < 0.005) { el.textContent = 'مطابق للنقدي'; el.className = 'cash-diff'; }
      else if (d > 0) { el.textContent = 'زيادة ' + money(d) + ' ج.م'; el.className = 'cash-diff up'; }
      else { el.textContent = 'عجز ' + money(-d) + ' ج.م'; el.className = 'cash-diff down'; }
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

  /* ===== إدارة المنيو ===== */
  var editingId = null, editingImg = '', editingSort = 0, pendingPhoto = null;

  function fillCats() {
    $('#itemCat').innerHTML = CATS.filter(function (c) { return c[0] !== 'all'; })
      .map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('');
  }

  function setPhotoPreview(src) {
    var box = $('#photoPrev');
    if (src) box.innerHTML = '<img src="' + src + '" alt="">';
    else box.textContent = 'من غير صورة — الصنف هيبان باسمه وسعره بس';
  }

  /* ===== الإعدادات ===== */
  function openSettings() {
    var st = Store.cachedSettings() || {};
    if ($('#setWho')) $('#setWho').textContent = 'انت داخل بحساب: ' + (session ? session.username : '—');
    if ($('#setShopName')) $('#setShopName').textContent = brandName();
    if ($('#setTax')) $('#setTax').value = (st.tax_rate ? st.tax_rate : '');
    if ($('#setReceipt')) $('#setReceipt').value = (st.receipt_lines || []).join('\n');
    if ($('#setCur')) $('#setCur').value = '';
    if ($('#setNew')) $('#setNew').value = '';
    if ($('#setNew2')) $('#setNew2').value = '';
    if ($('#backupState')) $('#backupState').textContent = '';
    loadUsers();
    $('#setOverlay').hidden = false;
    document.body.classList.add('panel-open');
  }

  function saveOwnPassword() {
    var cur = $('#setCur').value || '', np = $('#setNew').value || '', np2 = $('#setNew2').value || '';
    if (!cur) { toast('اكتب كلمة المرور الحالية'); return; }
    if (np.length < 4) { toast('كلمة المرور الجديدة 4 حروف أو أرقام على الأقل'); return; }
    if (np !== np2) { toast('كلمتا المرور الجديدتين مش زي بعض'); return; }
    if (!navigator.onLine) { toast('محتاج نت عشان تغير كلمة المرور'); return; }
    $('#savePassBtn').disabled = true;
    Store.rpc('resto_login', { p_user: session.username, p_pass: cur }).then(function (res) {
      if (!res || !res.token) { toast('كلمة المرور الحالية غلط'); return; }
      return Store.rpc('resto_set_credentials', { p_token: session.token || res.token, p_user: session.username, p_pass: np }).then(function (ok) {
        if (!ok) { toast('مش قادر أغير دلوقتي، جرّب تاني'); return; }
        saveCred(session.username, np);
        $('#setCur').value = ''; $('#setNew').value = ''; $('#setNew2').value = '';
        toast('تم تغيير كلمة المرور');
      });
    }).catch(function () { toast('مش قادر أغير دلوقتي، جرّب تاني'); })
      .then(function () { $('#savePassBtn').disabled = false; });
  }

  function saveShopSettings() {
    var lines = ($('#setReceipt').value || '').split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x; }).slice(0, 6);
    var tax = Math.round((parseFloat($('#setTax').value) || 0) * 100) / 100;
    if (tax < 0 || tax > 100) { toast('نسبة الضريبة من 0 لـ 100'); return; }
    if (!navigator.onLine) { toast('محتاج نت عشان تحفظ الإعدادات'); return; }
    $('#saveSetBtn').disabled = true;
    Store.saveSettings({ receipt_lines: lines, tax_rate: tax }).then(function () {
      return Store.loadSettings().then(function () { applyBrand(); renderCart(); });
    }).then(function () { toast('تم حفظ بيانات الإيصال'); })
      .catch(function () { toast('مش قادر أحفظ دلوقتي، جرّب تاني'); })
      .then(function () { $('#saveSetBtn').disabled = false; });
  }

  function loadUsers() {
    var el = $('#userList');
    if (!el) return;
    if (!session || !session.token || !navigator.onLine) {
      el.innerHTML = '<p class="set-hint">قائمة المستخدمين بتحتاج نت.</p>';
      return;
    }
    Store.rpc('resto_users_list', { p_token: session.token }).then(function (rows) {
      var list = rows || [];
      if (!list.length) { el.innerHTML = '<p class="set-hint">مفيش مستخدمين غير حسابك.</p>'; return; }
      el.innerHTML = list.map(function (u) {
        var name = u.username || u.user || '';
        return '<div class="user-row"><b>' + esc(name) + '</b>' +
          '<button class="mini danger" data-user-del="' + esc(name) + '">حذف</button></div>';
      }).join('');
      Array.prototype.forEach.call(el.querySelectorAll('[data-user-del]'), function (b) {
        b.addEventListener('click', function () { delUser(b.getAttribute('data-user-del')); });
      });
    }).catch(function () { el.innerHTML = '<p class="set-hint">مش قادر أجيب المستخدمين دلوقتي.</p>'; });
  }

  function addUser() {
    var u = ($('#newUserName').value || '').trim();
    var p = $('#newUserPass').value || '';
    if (!u || p.length < 4) { toast('اكتب اسم المستخدم وكلمة مرور 4 حروف على الأقل'); return; }
    if (!session || !session.token) { toast('محتاج نت عشان تضيف مستخدم'); return; }
    $('#addUserBtn').disabled = true;
    Store.rpc('resto_user_add', { p_token: session.token, p_user: u, p_pass: p, p_role: 'cashier' }).then(function (ok) {
      if (!ok) { toast('الاسم ده موجود بالفعل'); return; }
      $('#newUserName').value = ''; $('#newUserPass').value = '';
      loadUsers(); toast('تمت إضافة المستخدم');
    }).catch(function () { toast('مش قادر أضيف دلوقتي، جرّب تاني'); })
      .then(function () { $('#addUserBtn').disabled = false; });
  }

  function delUser(name) {
    if (!session || !session.token) { toast('محتاج نت عشان تحذف مستخدم'); return; }
    if (!window.confirm('تحذف المستخدم "' + name + '"؟')) return;
    Store.rpc('resto_user_del', { p_token: session.token, p_user: name }).then(function (ok) {
      if (!ok) { toast('مش قادر أحذف المستخدم ده'); return; }
      loadUsers(); toast('تم حذف المستخدم');
    }).catch(function () { toast('مش قادر أحذف دلوقتي، جرّب تاني'); });
  }

  function backupNow() {
    var st = Store.cachedSettings() || {};
    var orders = [];
    try { orders = Store.orders(); } catch (e) {}
    var data = {
      app: 'choo-resto', version: 1, at: new Date().toISOString(),
      shop: brandName(),
      settings: { tax_rate: st.tax_rate || 0, receipt_lines: st.receipt_lines || [], theme: st.theme || 'emerald' },
      categories: Store.cachedCategories(),
      items: Store.cachedItems(),
      orders: orders
    };
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'choo-resto-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    if ($('#backupState')) $('#backupState').textContent = 'اتنزلت نسخة فيها ' + data.items.length + ' صنف و' + orders.length + ' فاتورة.';
  }

  function restoreFromFile(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      var d;
      try { d = JSON.parse(fr.result); } catch (e) { toast('الملف مش نسخة صالحة'); return; }
      if (!d || d.app !== 'choo-resto') { toast('الملف مش نسخة من البرنامج ده'); return; }
      if (!navigator.onLine) { toast('الاسترجاع محتاج نت عشان يرفع البيانات'); return; }
      if (!window.confirm('هيتم استرجاع المنيو والأقسام والإعدادات من الملف. نكمل؟')) return;
      var cats = d.categories || [], items = d.items || [], st = d.settings || {};
      var chain = Promise.resolve();
      cats.forEach(function (c) { chain = chain.then(function () { return Store.upsertCategory({ id: c.id, name: c.name, sort: c.sort || 100 }); }); });
      items.forEach(function (it) { chain = chain.then(function () { return Store.upsertItem(it); }); });
      chain.then(function () { return Store.saveSettings({ tax_rate: st.tax_rate || 0, receipt_lines: st.receipt_lines || [] }); })
        .then(function () { return Store.refreshCategories(); })
        .then(function () { return Store.refreshItems(); })
        .then(function () {
          refreshCats(); renderCats(); fillCats(); renderGrid(); renderAdmin(); applyBrand(); renderCart();
          if ($('#backupState')) $('#backupState').textContent = 'تم الاسترجاع: ' + items.length + ' صنف و' + cats.length + ' قسم.';
          toast('تم الاسترجاع من الملف');
        })
        .catch(function () { toast('مش قادر أستورد دلوقتي، جرّب تاني'); });
    };
    fr.readAsText(file);
  }


  var editingCat = null;

  function renderCatList() {
    var el = $('#catList'); if (!el) return;
    var rows = Store.cachedCategories();
    if (!rows.length) { el.innerHTML = '<div class="admin-empty">لسه مفيش أقسام. اضغط "قسم جديد".</div>'; return; }
    el.innerHTML = rows.map(function (c) {
      var n = Store.cachedItems().filter(function (it) { return it.cat === c.id; }).length;
      return '<div class="cm-row"><b>' + esc(c.name) + '</b><i>' + n + ' صنف</i>' +
        '<button class="mini" data-cat-edit="' + esc(c.id) + '">تعديل</button>' +
        '<button class="mini danger" data-cat-del="' + esc(c.id) + '">حذف</button></div>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('[data-cat-edit]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cat-edit');
        var c = Store.cachedCategories().filter(function (x) { return String(x.id) === id; })[0];
        openCatForm(c || null);
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll('[data-cat-del]'), function (b) {
      b.addEventListener('click', function () { delCat(b.getAttribute('data-cat-del')); });
    });
  }

  function openCatForm(cat) {
    editingCat = cat || null;
    $('#catTitle').textContent = cat ? 'تعديل القسم' : 'قسم جديد';
    $('#catName').value = cat ? cat.name : '';
    $('#catErr').hidden = true;
    $('#catOverlay').hidden = false;
    setTimeout(function () { $('#catName').focus(); }, 120);
  }

  function saveCat() {
    var name = ($('#catName').value || '').trim();
    if (!name) { $('#catErr').textContent = 'اكتب اسم القسم'; $('#catErr').hidden = false; return; }
    var dupe = Store.cachedCategories().filter(function (c) {
      return c.name === name && (!editingCat || String(c.id) !== String(editingCat.id));
    }).length;
    if (dupe) { $('#catErr').textContent = 'فيه قسم بالاسم ده'; $('#catErr').hidden = false; return; }
    var sort = editingCat ? (editingCat.sort || 100) : Store.cachedCategories().reduce(function (m, c) { return Math.max(m, c.sort || 0); }, 0) + 10;
    var cat = { id: editingCat ? editingCat.id : ('c' + Date.now().toString(36)), name: name, sort: sort };
    $('#catSave').disabled = true;
    Store.upsertCategory(cat).then(function () {
      refreshCats(); renderCats(); fillCats(); renderCatList(); renderGrid(); renderAdmin();
      $('#catOverlay').hidden = true;
      toast(editingCat ? 'تم تعديل القسم' : 'تمت إضافة القسم');
    }).catch(function () {
      $('#catErr').textContent = navigator.onLine ? 'مش قادر أحفظ دلوقتي، جرّب تاني' : 'محتاج نت عشان تضيف قسم';
      $('#catErr').hidden = false;
    }).then(function () { $('#catSave').disabled = false; });
  }

  function delCat(id) {
    var used = Store.cachedItems().filter(function (it) { return it.cat === id; }).length;
    if (used) { toast('فيه ' + used + ' صنف في القسم ده — انقلهم لقسم تاني الأول'); return; }
    var c = Store.cachedCategories().filter(function (x) { return String(x.id) === id; })[0];
    if (!c) return;
    if (!window.confirm('تحذف قسم "' + c.name + '"؟')) return;
    Store.deleteCategory(id).then(function () {
      refreshCats(); renderCats(); fillCats(); renderCatList(); renderGrid(); renderAdmin();
      toast('تم حذف القسم');
    }).catch(function () { toast('مش قادر أحذف دلوقتي، جرّب تاني'); });
  }

  function renderAdmin() {
    renderCatList();
    var items = Store.cachedItems().slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    if (!items.length) {
      $('#adminList').innerHTML = '<div class="admin-empty">لسه مفيش أصناف. اضغط "إضافة صنف" وابدأ بأول واحد.</div>';
      return;
    }
    $('#adminList').innerHTML = items.map(function (it) {
      return '<div class="admin-row">' +
        (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '<div class="noimg">لا صورة</div>') +
        '<div class="ai"><b>' + esc(it.name) + '</b><span>' + (CAT_NAMES[it.cat] || '') + '</span></div>' +
        '<div class="ap">' + money(it.price) + ' ج.م</div>' +
        '<button class="mini" data-edit="' + it.id + '">تعديل</button>' +
        '<button class="mini danger" data-del="' + it.id + '">حذف</button>' +
        '</div>';
    }).join('');
  }

  function openMenu() { renderAdmin(); $('#menuOverlay').hidden = false; }

  function openItemForm(item) {
    fillCats();
    editingId = item ? item.id : null;
    editingImg = item ? (item.img || '') : '';
    editingSort = item ? (item.sort || 0) : Store.cachedItems().reduce(function (m, i) { return Math.max(m, i.sort || 0); }, 0) + 1;
    pendingPhoto = null;
    $('#itemTitle').textContent = item ? 'تعديل الصنف' : 'إضافة صنف جديد';
    $('#itemName').value = item ? item.name : '';
    $('#itemPrice').value = item ? item.price : '';
    $('#itemCost').value = item && item.cost ? item.cost : '';
    if ($('#itemBarcode')) $('#itemBarcode').value = item ? (item.barcode || '') : '';
    $('#itemCat').value = item ? item.cat : 'main';
    $('#itemPhoto').value = '';
    setPhotoPreview(editingImg);
    $('#itemOverlay').hidden = false;
    setTimeout(function () { $('#itemName').focus(); }, 120);
  }

  function pickPhoto(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, 700 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        pendingPhoto = c.toDataURL('image/jpeg', 0.72);
        setPhotoPreview(pendingPhoto);
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function saveItem(e) {
    e.preventDefault();
    var name = $('#itemName').value.trim();
    var price = parseFloat($('#itemPrice').value);
    var cat = $('#itemCat').value;
    if (!name || isNaN(price) || price < 0) { toast('اكتب اسم الصنف وسعر صحيح'); return; }
    if (!navigator.onLine) { toast('محتاج نت عشان تحفظ تعديل في المنيو'); return; }
    var item = {
      id: editingId || uid(),
      name: name,
      price: Math.round(price * 100) / 100,
      cost: Math.round((parseFloat($('#itemCost').value) || 0) * 100) / 100,
      barcode: $('#itemBarcode') ? $('#itemBarcode').value.trim() : '',
      cat: cat,
      img: pendingPhoto !== null ? pendingPhoto : editingImg,
      active: true,
      sort: editingSort
    };
    var wasEdit = !!editingId;
    $('#saveItemBtn').disabled = true;
    Store.upsertItem(item)
      .then(function () { return Store.refreshItems(); })
      .then(function () {
        renderGrid(); renderAdmin(); renderShift(); $('#itemOverlay').hidden = true;
        toast(wasEdit ? 'تم تعديل الصنف' : 'تمت إضافة الصنف');
      })
      .catch(function () { toast('مش عارف أحفظ دلوقتي، جرّب تاني'); })
      .then(function () { $('#saveItemBtn').disabled = false; });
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
    document.body.classList.add('locked');
    $('#loginOverlay').hidden = false;
    refreshCats();
    renderCats();
    renderGrid();
    renderCart();
    renderShift();
    renderStatus({ net: Store.net, pending: Store.pending, syncing: false });
    bind();
    startClock();
    startSync();

    applyBrand();
    Store.loadSettings().then(applyBrand);
    Store.refreshCategories().then(function () {
      refreshCats(); renderCats(); fillCats(); renderGrid(); renderCatList();
    });
    Store.refreshItems().then(function () { renderGrid(); renderCatList(); });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
    setTimeout(function () { if ($('#loginUserT')) $('#loginUserT').focus(); }, 300);
  }

  boot();
})();
