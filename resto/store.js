/* طبقة البيانات: التخزين المحلي أولاً ثم المزامنة مع قاعدة البيانات */
(function (global) {
  'use strict';

  var CFG = global.RESTO_CONFIG || {};
  var SB_URL = CFG.supabaseUrl || 'https://odlxydomlcjihlfxxbzi.supabase.co';
  var SB_KEY = CFG.supabaseKey || '';

  var K = {
    items: 'resto.items.v1',
    cats: 'resto.cats.v1',
    orders: 'resto.orders.v1',
    queue: 'resto.queue.v1',
    customers: 'resto.customers.v1',
    shift: 'resto.shift.v1',
    shifts: 'resto.shifts.v1',
    shiftQueue: 'resto.shiftqueue.v1',
    settings: 'resto.settings.v1',
    seq: 'resto.seq.v1'
  };

/* الأقسام الافتراضية — تُستخدم لو الجهاز لسه ما نزّلش الأقسام من قاعدة البيانات */
var DEFAULT_CATS = [
  { id: 'fatar', name: 'فطار', sort: 10 },
  { id: 'sand', name: 'ساندويتشات', sort: 20 },
  { id: 'main', name: 'أطباق رئيسية', sort: 30 },
  { id: 'grill', name: 'مشويات', sort: 40 },
  { id: 'sweet', name: 'حلويات', sort: 50 },
  { id: 'drink', name: 'مشروبات', sort: 60 }
];


  function read(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function uid() {
    if (global.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function round2(n) { return Math.round((+n || 0) * 100) / 100; }

  function req(path, opts) {
    opts = opts || {};
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, opts.timeout || 9000);
    var headers = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (opts.headers) { for (var h in opts.headers) headers[h] = opts.headers[h]; }
    return fetch(SB_URL + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body,
      cache: 'no-store',
      signal: ctrl.signal
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) { var err = new Error('HTTP ' + r.status); err.status = r.status; throw err; }
      return r;
    }, function (e) { clearTimeout(timer); throw e; });
  }

  var Store = {
    items: [],
    cats: [],
    net: 'unknown',
    pending: 0,
    syncing: false,
    _subs: [],

    onStatus: function (cb) { this._subs.push(cb); },
    _emit: function () {
      var s = { net: this.net, pending: this.pending, syncing: this.syncing };
      this._subs.forEach(function (cb) { try { cb(s); } catch (e) {} });
    },

    init: function () {
      this.items = read(K.items, null) || [];
      if (!this.items.length && window.RESTO_SEED && window.RESTO_SEED.items && window.RESTO_SEED.items.length) {
        this.items = window.RESTO_SEED.items;
        write(K.items, this.items);
      }
      this.pending = read(K.queue, []).length;
      return this;
    },

    cachedItems: function () { return this.items || []; },

    cachedCategories: function () {
      var list = this.cats || read(K.cats, null);
      if (list && list.length) return list;
      return DEFAULT_CATS.slice();
    },

    refreshCategories: function () {
      var self = this;
      return req('resto_categories?select=*&order=sort.asc')
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (rows && rows.length) { self.cats = rows; write(K.cats, rows); }
          return self.cachedCategories();
        })
        .catch(function () { return self.cachedCategories(); });
    },

    upsertCategory: function (cat) {
      var self = this;
      return req('resto_categories?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([cat])
      }).then(function () { return self.refreshCategories(); });
    },

    deleteCategory: function (id) {
      var self = this;
      return req('resto_categories?id=eq.' + encodeURIComponent(id), { method: 'DELETE' })
        .then(function () { return self.refreshCategories(); });
    },

    refreshItems: function () {
      var self = this;
      return req('resto_items?select=*&active=eq.true&order=sort.asc')
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (rows && rows.length) {
            self.items = rows.map(function (r) {
              return { id: r.id, name: r.name, price: +r.price, cost: +(r.cost || 0), cat: r.cat, img: r.img || '', sort: r.sort || 0, barcode: r.barcode || '' };
            });
            write(K.items, self.items);
          }
          self.net = 'ok'; self._emit();
          return self.items;
        })
        .catch(function () { self.net = 'down'; self._emit(); return self.items; });
    },

    localOrders: function () { return read(K.orders, []); },
    queue: function () { return read(K.queue, []); },

    nextOrderNo: function () {
      var s = read(K.seq, { day: '', n: 0 });
      var d = dayKey();
      if (s.day !== d) s = { day: d, n: 0 };
      s.n += 1;
      write(K.seq, s);
      return s.n;
    },

    placeOrder: function (cart, opts) {
      opts = opts || {};
      var subtotal = 0;
      cart.forEach(function (l) { subtotal += (+l.price) * (+l.qty); });
      subtotal = round2(subtotal);
      var discount = Math.max(0, Math.min(round2(opts.discount || 0), subtotal));
      var st = this.cachedSettings() || {};
      var rate = Math.max(0, +st.tax_rate || 0);
      var tax = round2((subtotal - discount) * rate / 100);
      var shift = read(K.shift, null);
      var order = {
        id: uid(),
        order_no: this.nextOrderNo(),
        day: dayKey(),
        created_at: new Date().toISOString(),
        subtotal: subtotal,
        discount: discount,
        tax: tax,
        tax_rate: rate,
        total: round2(subtotal - discount + tax),
        payment: (opts.payment === 'wallet' || opts.payment === 'card') ? opts.payment : 'cash',
        lines: cart.map(function (l) { return { id: l.id, name: l.name, price: +l.price, cost: +(l.cost || 0), qty: +l.qty }; }),
        customer_id: (opts.customer && opts.customer.id) || null,
        shift_id: shift ? shift.id : null,
        device: 'cashier'
      };
      var list = read(K.orders, []);
      list.unshift(order);
      write(K.orders, list.slice(0, 3000));
      var q = read(K.queue, []);
      q.push(order);
      write(K.queue, q);
      this.pending = q.length;
      this._emit();
      this.sync();
      return order;
    },

    sync: function () {
      var self = this;
      if (self.syncing) return Promise.resolve({ skipped: true });
      var q = read(K.queue, []);
      var sq = read(K.shiftQueue, []);
      self.pending = q.length;
      if (!q.length && !sq.length) { self._emit(); return Promise.resolve({ pushed: 0 }); }
      self.syncing = true;
      self._emit();

      var remaining = [];
      var pushed = 0;
      var dead = false;
      var chain = Promise.resolve();

      q.forEach(function (o) {
        chain = chain.then(function () {
          if (dead) { remaining.push(o); return; }
          return req('resto_orders', {
            method: 'POST',
            headers: { Prefer: 'return=minimal' },
            body: JSON.stringify([o])
          }).then(function () { pushed++; }).catch(function (e) {
            if (e && e.status === 409) { pushed++; return; }
            remaining.push(o); dead = true;
          });
        });
      });

      var shiftLeft = [];
      sq.forEach(function (s) {
        chain = chain.then(function () {
          return req('resto_shifts', {
            method: 'POST',
            headers: { Prefer: 'return=minimal' },
            body: JSON.stringify([s])
          }).catch(function (e) { if (!(e && e.status === 409)) shiftLeft.push(s); });
        });
      });

      return chain.then(function () {
        write(K.queue, remaining);
        write(K.shiftQueue, shiftLeft);
        self.pending = remaining.length;
        self.net = (dead && pushed === 0) ? 'down' : 'ok';
        self.syncing = false;
        self._emit();
        return { pushed: pushed, failed: remaining.length };
      });
    },

    shift: function () { return read(K.shift, null); },
    shiftHistory: function () { return read(K.shifts, []); },

    openShift: function () {
      var s = {
        id: uid(),
        opened_at: new Date().toISOString(),
        closed_at: null,
        status: 'open',
        orders_count: 0,
        total: 0,
        cash_total: 0,
        wallet_total: 0,
        card_total: 0,
        best_item: '',
        device: 'cashier'
      };
      write(K.shift, s);
      return s;
    },

    shiftStats: function () {
      var s = read(K.shift, null);
      if (!s) return null;
      var orders = read(K.orders, []).filter(function (o) { return o.shift_id === s.id; });
      var total = 0, cash = 0, wallet = 0, card = 0, profit = 0, refunds = 0, counts = {};
      orders.forEach(function (o) {
        total += +o.total;
        if (o.payment === 'wallet') wallet += +o.total; else if (o.payment === 'card') card += +o.total; else cash += +o.total;
        if (o.refunded_at) {
          var rf = +o.refund_total || 0;
          refunds += rf;
          if (o.payment === 'wallet') wallet -= rf; else if (o.payment === 'card') card -= rf; else cash -= rf;
        }
        (o.lines || []).forEach(function (l) {
          counts[l.name] = (counts[l.name] || 0) + (+l.qty);
          profit += ((+l.price) - (+l.cost || 0)) * (+l.qty);
        });
      });
      var best = '', bestN = 0;
      Object.keys(counts).forEach(function (n) { if (counts[n] > bestN) { bestN = counts[n]; best = n + ' ×' + counts[n]; } });
      return { orders: orders.length, total: round2(total), cash: round2(cash), wallet: round2(wallet), card: round2(card), profit: round2(profit), refunds: round2(refunds), best: best };
    },

    closeShift: function (opts) {
      var s = read(K.shift, null);
      if (!s) return null;
      var st = this.shiftStats();
      var counted = (opts && typeof opts.counted_cash === 'number') ? opts.counted_cash : -1;
      var closed = {
        id: s.id, opened_at: s.opened_at, closed_at: new Date().toISOString(),
        status: 'closed', orders_count: st.orders, total: st.total,
        cash_total: st.cash, wallet_total: st.wallet, card_total: st.card,
        counted_cash: counted, cash_diff: counted < 0 ? 0 : round2(counted - st.cash),
        best_item: st.best, device: 'cashier'
      };
      var hist = read(K.shifts, []);
      hist.unshift(closed);
      write(K.shifts, hist.slice(0, 200));
      write(K.shift, null);
      var sq = read(K.shiftQueue, []);
      sq.push(closed);
      write(K.shiftQueue, sq);
      this.sync();
      return closed;
    },


    rpc: function (name, body) {
      return req('rpc/' + name, { method: 'POST', body: JSON.stringify(body || {}) })
        .then(function (r) { return r.text(); })
        .then(function (t) { return t ? JSON.parse(t) : null; });
    },

    loadSettings: function () {
      var self = this;
      return req('resto_settings?select=*&id=eq.1')
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          var s = (rows && rows[0]) || { restaurant_name: '', logo: '', theme: 'emerald' };
          write(K.settings, s);
          self.settings = s;
          return s;
        })
        .catch(function () { self.settings = read(K.settings, { restaurant_name: '', logo: '', theme: 'emerald' }); return self.settings; });
    },

    cachedSettings: function () {
      return this.settings || read(K.settings, { restaurant_name: '', logo: '', theme: 'emerald' });
    },

    saveSettings: function (patch) {
      var self = this;
      return req('resto_settings?id=eq.1', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) })
        .then(function () {
          var cur = self.cachedSettings();
          for (var k in patch) cur[k] = patch[k];
          write(K.settings, cur);
          self.settings = cur;
          return cur;
        });
    },

    upsertItem: function (item) {
      return req('resto_items?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([item])
      });
    },

    saveCustomer: function (name, phone) {
      return this.rpc('resto_save_customer', { p_id: uid(), p_name: name, p_phone: phone })
        .then(function (cid) {
          if (!cid) throw new Error('bad customer');
          var list = read(K.customers, []);
          var found = false;
          for (var i = 0; i < list.length; i++) { if (list[i].id === cid) { list[i].name = name; found = true; } }
          if (!found) list.unshift({ id: cid, name: name, phone: phone });
          write(K.customers, list.slice(0, 300));
          return { id: cid, name: name, phone: phone };
        });
    },

    customers: function () { return read(K.customers, []); },

    orders: function () { return read(K.orders, []); },

    refundOrder: function (orderId, amount, reason, pin) {
      return this.rpc('resto_refund_order_pin', { p_pin: pin || '', p_order: orderId, p_amount: amount, p_reason: reason || '' })
        .then(function (res) {
          if (!res || !res.ok) {
            var e = new Error((res && res.err) || 'refund');
            e.code = res && res.err;
            throw e;
          }
          var list = read(K.orders, []).map(function (o) {
            if (String(o.id) !== String(orderId)) return o;
            o.refunded_at = new Date().toISOString();
            o.refund_total = amount;
            o.refund_reason = reason || '';
            return o;
          });
          write(K.orders, list);
          return res;
        });
    },

    updateCustomer: function (id, name, phone) {
      return this.rpc('resto_update_customer', { p_id: id, p_name: name, p_phone: phone }).then(function (ok) {
        if (!ok) throw new Error('dup');
        var list = read(K.customers, []);
        for (var i = 0; i < list.length; i++) { if (list[i].id === id) { list[i].name = name; list[i].phone = phone; } }
        write(K.customers, list);
        return true;
      });
    },

    deleteItem: function (id) {
      return req('resto_items?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
    },

    fetchOrders: function (opts) {
      opts = opts || {};
      var qs = 'resto_orders?select=*&order=created_at.desc&limit=' + (opts.limit || 500);
      if (opts.day) qs += '&day=eq.' + encodeURIComponent(opts.day);
      return req(qs).then(function (r) { return r.json(); });
    },

    fetchItems: function () {
      return req('resto_items?select=*&active=eq.true&order=sort.asc').then(function (r) { return r.json(); });
    },

    dayKey: dayKey,
    round2: round2
  };

  global.Store = Store;

  setInterval(function () { try { Store.sync(); } catch (e) {} }, 45000);
  window.addEventListener('online', function () { try { Store.sync(); } catch (e) {} });
  window.addEventListener('focus', function () { try { Store.sync(); } catch (e) {} });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { Store.sync(); } catch (e) {} } });
})(window);
