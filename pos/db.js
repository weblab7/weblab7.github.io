/* WebLab POS — data layer: local-first with Supabase sync */
const SB_URL = 'https://odlxydomlcjihlfxxbzi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kbHh5ZG9tbGNqaWhsZnh4YnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTk4OTksImV4cCI6MjExMTczNTg5OX0.p8IPwidCKRWeQwoAwaPp_l9BAIEONR_STMGyt4M7Cls';

const LS = { items: 'wlpos.items', orders: 'wlpos.orders', queue: 'wlpos.queue', set: 'wlpos.settings', seq: 'wlpos.seq' };

/* data epoch — bump this to clear stale local caches on every device */
const EPOCH = 'choo-clean-2026-12-04';
(function () {
  try {
    if (localStorage.getItem('wlpos.epoch') !== EPOCH) {
      localStorage.removeItem(LS.orders); localStorage.removeItem(LS.queue);
      localStorage.removeItem(LS.seq); localStorage.removeItem('wlpos.shift');
      localStorage.setItem('wlpos.epoch', EPOCH);
    }
  } catch (e) { }
})();

function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function uid() { return (crypto.randomUUID ? crypto.randomUUID() : 'o' + Date.now() + Math.random().toString(16).slice(2)); }
function todayKey(d) { d = d || new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

const DEFAULTS = [
  { name: 'فول وطعمية', price: 35, cat: 'fatar', img: 'img/r-foul.jpg', sort: 1 },
  { name: 'فطير مشلتت', price: 90, cat: 'fatar', img: 'img/r-fateer.jpg', sort: 2 },
  { name: 'شاورما فراخ', price: 75, cat: 'sand', img: 'img/r-shawarma.jpg', sort: 3 },
  { name: 'كبدة إسكندراني', price: 65, cat: 'sand', img: 'img/r-kibda.jpg', sort: 4 },
  { name: 'كشري', price: 45, cat: 'main', img: 'img/r-koshary.jpg', sort: 5 },
  { name: 'رز معمر', price: 55, cat: 'main', img: 'img/r-roz.jpg', sort: 6 },
  { name: 'ملوخية بالفراخ', price: 85, cat: 'main', img: 'img/r-molokhia.jpg', sort: 7 },
  { name: 'مشويات مشكل', price: 220, cat: 'grill', img: 'img/r-grill.jpg', sort: 8 },
  { name: 'شيش طاووق', price: 150, cat: 'grill', img: 'img/r-shish.jpg', sort: 9 },
  { name: 'أم علي', price: 55, cat: 'sweet', img: 'img/r-omali.jpg', sort: 10 },
  { name: 'بسبوسة', price: 40, cat: 'sweet', img: 'img/r-basbousa.jpg', sort: 11 },
  { name: 'عصير مانجو', price: 45, cat: 'drink', img: 'img/r-mango.jpg', sort: 12 },
  { name: 'شاي بالنعناع', price: 15, cat: 'drink', img: 'img/r-tea.jpg', sort: 13 }
];

const CATS = [['fatar', 'فطار'], ['sand', 'ساندويتشات'], ['main', 'أطباق رئيسية'], ['grill', 'مشويات'], ['sweet', 'حلويات'], ['drink', 'مشروبات']];

function sb(path, opts) {
  opts = opts || {};
  var h = Object.assign({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, opts.headers || {});
  return fetch(SB_URL + '/rest/v1/' + path, Object.assign({}, opts, { headers: h, cache: 'no-store' }));
}

var DB = {
  items: jget(LS.items, []) || [],
  settings: jget(LS.set, null) || { cafe_name: 'مطعم چوو', pass: '1234' },
  queue: jget(LS.queue, []) || [],
  online: true,

  async loadItems() {
    try {
      var r = await sb('pos_items?select=*&order=sort.asc');
      if (!r.ok) throw new Error('items ' + r.status);
      var rows = await r.json();
      if (!rows.length) {
        var seed = DEFAULTS.map(function (it, i) { return Object.assign({}, it, { sort: i + 1, active: true }); });
        var p = await sb('pos_items', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(seed) });
        if (p.ok) rows = await p.json();
      }
      if (rows.length) { this.items = rows; jset(LS.items, rows); }
      this.online = true;
    } catch (e) { this.online = false; if (!this.items.length) this.items = DEFAULTS.map(function (it, i) { return Object.assign({ id: 'local-' + i, active: true }, it); }); }
    return this.items;
  },

  async saveItem(it) {
    var body = { name: it.name, price: Number(it.price) || 0, cat: it.cat, img: it.img || '', active: !!it.active, sort: Number(it.sort) || 0, updated_at: new Date().toISOString() };
    try {
      if (it.id && String(it.id).indexOf('local-') !== 0) {
        await sb('pos_items?id=eq.' + encodeURIComponent(it.id), { method: 'PATCH', body: JSON.stringify(body) });
      } else {
        var r = await sb('pos_items', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) });
        if (r.ok) { var rows = await r.json(); it.id = rows[0] && rows[0].id; }
      }
    } catch (e) { this.online = false; }
    jset(LS.items, this.items);
  },

  async deleteItem(id) {
    try { await sb('pos_items?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }); } catch (e) { this.online = false; }
  },

  async loadSettings() {
    try {
      var r = await sb('pos_settings?id=eq.1&select=*');
      if (r.ok) {
        var rows = await r.json();
        if (rows.length) {
          this.settings = { cafe_name: rows[0].cafe_name, pass: rows[0].pass };
          jset(LS.set, this.settings);
        }
      }
      this.online = true;
    } catch (e) { this.online = false; }
    return this.settings;
  },

  async saveSettings(s) {
    this.settings = { cafe_name: s.cafe_name, pass: s.pass };
    jset(LS.set, this.settings);
    try {
      await sb('pos_settings?id=eq.1', { method: 'PATCH', body: JSON.stringify({ cafe_name: s.cafe_name, pass: s.pass, updated_at: new Date().toISOString() }) });
    } catch (e) { this.online = false; }
  },

  async pushOrder(o) {
    try {
      var r = await sb('pos_orders?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([o]) });
      if (r.ok) { this.online = true; return true; }
      return false;
    } catch (e) { this.online = false; return false; }
  },

  async flush() {
    if (!this.queue.length || !navigator.onLine) return;
    var left = [];
    for (var i = 0; i < this.queue.length; i++) {
      var ok = await this.pushOrder(this.queue[i]);
      if (!ok) left.push(this.queue[i]);
    }
    this.queue = left; jset(LS.queue, this.queue);
  },

  enqueue(o) { this.queue.push(o); jset(LS.queue, this.queue); },

  async saveOrder(o) {
    var ok = await this.pushOrder(o);
    if (!ok) this.enqueue(o);
    return ok;
  },

  orders() { return jget(LS.orders, []) || []; },
  addOrderLocal(o) {
    var a = this.orders(); a.unshift(o);
    if (a.length > 2000) a = a.slice(0, 2000);
    jset(LS.orders, a);
  },
  async remoteOrders(limit) {
    try {
      var r = await sb('pos_orders?select=*&order=created_at.desc&limit=' + (limit || 400));
      if (!r.ok) return null;
      this.online = true;
      return await r.json();
    } catch (e) { this.online = false; return null; }
  },

  nextNo(day) {
    var s = jget(LS.seq, {}) || {};
    if (s.day !== day) s = { day: day, n: 0 };
    var local = this.orders().filter(function (o) { return o.day === day; }).length;
    s.n = Math.max(s.n || 0, local);
    s.n = s.n + 1;
    jset(LS.seq, s);
    return s.n;
  }
};

/* ---------- shifts (وردة) ---------- */
Object.assign(DB, {
  shift: jget('wlpos.shift', null),

  async currentShift() {
    var local = jget('wlpos.shift', null);
    try {
      var r = await sb('pos_shifts?status=eq.open&select=*&order=opened_at.desc&limit=1');
      if (r.ok) {
        var rows = await r.json();
        if (rows.length) { this.shift = rows[0]; jset('wlpos.shift', rows[0]); return this.shift; }
      }
    } catch (e) { }
    if (local && local.status === 'open') { this.shift = local; return local; }
    return this.newShift();
  },

  async newShift() {
    var s = { id: uid(), opened_at: new Date().toISOString(), day: todayKey(), status: 'open', order_count: 0, total: 0, cash_total: 0, visa_total: 0, best_item: '', device: 'cashier' };
    this.shift = s; jset('wlpos.shift', s);
    try { await sb('pos_shifts', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([s]) }); } catch (e) { this.online = false; }
    return s;
  },

  async closeShift(t) {
    var s = this.shift; if (!s) return null;
    var patch = { status: 'closed', closed_at: new Date().toISOString(), order_count: t.count, total: t.total, cash_total: t.cash, visa_total: t.visa, best_item: t.best };
    Object.assign(s, patch); jset('wlpos.shift', s);
    try { await sb('pos_shifts?id=eq.' + encodeURIComponent(s.id), { method: 'PATCH', body: JSON.stringify(patch) }); } catch (e) { this.online = false; }
    return s;
  },

  async shiftList(limit) {
    try {
      var r = await sb('pos_shifts?select=*&order=opened_at.desc&limit=' + (limit || 40));
      if (r.ok) return await r.json();
    } catch (e) { this.online = false; }
    return null;
  },

  nextNo(shiftId) {
    var s = jget(LS.seq, {}) || {};
    if (s.shift !== shiftId) s = { shift: shiftId, n: 0 };
    s.n = (s.n || 0) + 1;
    jset(LS.seq, s);
    return s.n;
  }
});
