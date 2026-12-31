/* TWIST — منيو الكافيه. كل البيانات محلية في المتصفح (localStorage) — مفيش سيرفر ومفيش داتا بيس. */

const STORE_KEY = 'twist-menu-v2';
const REV_KEY = 'twist-reviews-v1';

const DEFAULT_MENU = [
 { id:'hot', name:'قهوة ساخنة', items:[
   ['إسبريسو', 40, 'img/i-hot-2.webp'],
   ['أمريكانو', 80, 'img/i-hot-1.webp'],
   ['كابتشينو', 105, 'img/i-hot-4.webp'],
   ['لاتيه', 80, 'img/f-coffee.webp'],
   ['فلات وايت', 105, 'img/i-hot-3.webp'],
   ['سبانيش لاتيه', 100, 'img/i-hot-1.webp']
 ]},
 { id:'iced', name:'آيس كوفي', items:[
   ['آيس أمريكانو', 80, 'img/i-iced-1.webp'],
   ['آيس لاتيه', 125, 'img/i-iced-2.webp'],
   ['آيس سبانيش لاتيه', 175, 'img/i-iced-3.webp'],
   ['آيس موكا', 145, 'img/i-iced-4.webp'],
   ['كولد برو', 80, 'img/i-iced-1.webp']
 ]},
 { id:'frappe', name:'فرابيه وميلك شيك', items:[
   ['فرابيه كراميل', 100, 'img/i-frappe-1.webp'],
   ['فرابيه فانيلا', 85, 'img/i-frappe-2.webp'],
   ['فرابيه بندق', 85, 'img/i-frappe-3.webp'],
   ['ميلك شيك شوكليت', 125, 'img/i-frappe-4.webp'],
   ['ميلك شيك لوتس', 100, 'img/f-frappe.webp']
 ]},
 { id:'juice', name:'عصاير فريش', items:[
   ['برتقال', 140, 'img/i-juice-1.webp'],
   ['مانجا', 135, 'img/i-juice-2.webp'],
   ['فراولة', 125, 'img/i-juice-3.webp'],
   ['ليمون بالنعناع', 125, 'img/i-juice-4.webp']
 ]},
 { id:'soda', name:'موهيتو وصودا', items:[
   ['موهيتو كلاسيك', 125, 'img/i-soda-1.webp'],
   ['موهيتو بلو', 100, 'img/i-soda-2.webp'],
   ['صودا بلوباشون', 100, 'img/i-soda-3.webp'],
   ['شيري كولا', 80, 'img/i-soda-4.webp']
 ]},
 { id:'waffle', name:'وافل', items:[
   ['وافل بلجيكي', 90, 'img/i-waffle-1.webp'],
   ['وافل نوتيلا', 145, 'img/i-waffle-2.webp'],
   ['وافل لوتس', 145, 'img/i-waffle-3.webp'],
   ['وافل فستق', 240, 'img/i-waffle-4.webp']
 ]},
 { id:'pancake', name:'بان كيك', items:[
   ['بان كيك نوتيلا', 115, 'img/i-pancake-1.webp'],
   ['ميني بان كيك', 90, 'img/i-pancake-2.webp'],
   ['بان كيك لوتس', 115, 'img/i-pancake-3.webp']
 ]},
 { id:'dessert', name:'حلويات', items:[
   ['تشيز كيك لوتس', 150, 'img/i-dessert-1.webp'],
   ['براوني بالآيس كريم', 105, 'img/i-dessert-2.webp'],
   ['تراميسو', 120, 'img/i-dessert-3.webp'],
   ['كيكة الشوكولاتة', 90, 'img/i-dessert-4.webp']
 ]},
 { id:'snack', name:'سناكس', items:[
   ['بانيني فراخ', 95, 'img/i-snack-1.webp'],
   ['كلوب ساندويتش', 110, 'img/i-snack-2.webp'],
   ['بطاطس ودجز', 60, 'img/i-snack-3.webp'],
   ['أصابع موتزاريلا', 85, 'img/i-snack-4.webp']
 ]}
];

const FEATURED = [
  { sec:'hot',    img:'img/f-coffee.webp', title:'القهوة',   sub:'إسبريسو ولاتيه' },
  { sec:'iced',   img:'img/f-iced.webp',   title:'آيس كوفي', sub:'ساقعة وثقيلة' },
  { sec:'waffle', img:'img/f-waffle.webp', title:'الوافل',   sub:'نوتيلا ولوتس وفستق' },
  { sec:'frappe', img:'img/f-frappe.webp', title:'الميلك شيك', sub:'فرابيه وشيك' }
];

const CFG = {
  ig: 'https://www.instagram.com/twist.cafe/',
  fb: '',
  tt: '',
  phone: '',
  open: '10:00',
  close: '03:00',
  map: 'https://maps.google.com/?q=Twist+cafe+شارع+الوزير',
  banner: ''
};

/* ---------- local store ---------- */
function readStore(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return null;
    const o = JSON.parse(raw);
    if(!o || !Array.isArray(o.sections) || !o.sections.length) return null;
    return o;
  }catch(e){ return null; }
}
function writeStore(o){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(o)); return true; }catch(e){ return false; }
}
function currentData(){
  const s = readStore();
  if(!s) return { sections: DEFAULT_MENU, cfg: Object.assign({}, CFG) };
  return { sections: s.sections, cfg: Object.assign({}, CFG, s.cfg || {}) };
}

const money = n => n + ' ج.م';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $ = (s, r = document) => r.querySelector(s);

function normItem(it, secId) {
  const o = Array.isArray(it)
    ? { n: it[0], p: it[1], photo: it[2] || null }
    : { n: it.n, p: (it.p === undefined ? null : it.p), hidden: !!it.hidden, photo: it.photo || null };
  o.sec = secId;
  return o;
}

const sectionsEl = $('#menu-sections');
const railEl = $('#rail');
const cardsEl = $('#cards');

function dishCard(it, sec) {
  const flat = it.p === null || it.p === undefined;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dish' + (flat ? ' flat' : '') + (it.hidden ? ' out' : '');
  b.dataset.name = it.n;
  b.dataset.sec = sec.id;
  if (!flat) b.dataset.price = it.p;

  const ph = it.photo
    ? '<span class="ph"><img src="' + it.photo + '" alt="' + esc(it.n) + '" loading="lazy" decoding="async" width="420" height="420"></span>'
    : '<span class="ph ph-empty"><b>' + esc(it.n.slice(0, 1)) + '</b></span>';

  b.innerHTML = ph +
    (it.hidden ? '<span class="out-tag">خلصان</span>' : '') +
    '<span class="body">' +
      '<span class="nm">' + esc(it.n) + '</span>' +
      (flat ? '<span class="pr ask">السعر عند الطلب</span>'
            : '<span class="pr">' + it.p + '<i>ج.م</i></span>') +
    '</span>';

  if (!it.hidden) b.addEventListener('click', () => openViewer(it));
  return b;
}

function buildMenu(menu) {
  sectionsEl.innerHTML = '';
  railEl.innerHTML = '';
  cardsEl.innerHTML = '';
  let total = 0;

  menu.forEach((sec, i) => {
    const items = (sec.items || []).map(it => normItem(it, sec.id));
    if (!items.length) return;
    total += items.length;

    const el = document.createElement('section');
    el.className = 'sec reveal';
    el.id = 'sec-' + sec.id;

    const head = document.createElement('div');
    head.className = 'sec-head';
    head.innerHTML =
      '<span class="sec-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<h3>' + esc(sec.name) + '</h3>' +
      '<span class="sec-count">' + items.length + ' صنف</span>';
    el.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'grid';
    items.forEach(it => grid.appendChild(dishCard(it, sec)));
    el.appendChild(grid);

    sectionsEl.appendChild(el);

    const tile = document.createElement('a');
    tile.href = '#sec-' + sec.id;
    tile.className = 'tile';
    tile.dataset.target = 'sec-' + sec.id;
    tile.innerHTML = '<span class="tnm">' + esc(sec.name) + '</span>' +
      '<span class="tct">' + items.length + ' صنف</span>';
    railEl.appendChild(tile);
  });

  const cf = $('#count-facts');
  if (cf) cf.textContent = total + ' صنف';

  if (window.railState) requestAnimationFrame(window.railState);
  queueSync();

  FEATURED.forEach(f => {
    const sec = menu.find(s => s.id === f.sec);
    if (!sec) return;
    const prices = (sec.items || []).map(it => normItem(it, sec.id)).filter(x => !x.hidden && x.p !== null).map(x => x.p);
    const from = prices.length ? Math.min.apply(null, prices) : null;
    const a = document.createElement('div');
    a.className = 'card reveal';
    a.innerHTML =
      '<span class="ph"><img src="' + f.img + '" alt="' + esc(f.title) + '" loading="lazy" decoding="async" width="420" height="525"></span>' +
      '<span class="card-row"><h3>' + esc(f.title) + '</h3>' +
      (from !== null ? '<span>من ' + from + ' ج.م</span>' : '') + '</span>';
    cardsEl.appendChild(a);
  });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  observeSections();
}

/* ---------- item viewer ---------- */
const viewer = $('#viewer'), viewerImg = $('#viewer-img'),
      viewerName = $('#viewer-name'), viewerPrice = $('#viewer-price');
function openViewer(it) {
  if (!viewer) return;
  if (it.photo) { viewerImg.src = it.photo; viewerImg.alt = it.n; viewerImg.hidden = false; }
  else { viewerImg.removeAttribute('src'); viewerImg.hidden = true; }
  viewerName.textContent = it.n;
  viewerPrice.textContent = (it.p === null || it.p === undefined) ? 'السعر عند الطلب' : it.p + ' ج.م';
  viewer.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeViewer() {
  if (!viewer) return;
  viewer.hidden = true;
  document.body.style.overflow = '';
}
if (viewer) {
  $('#viewer-close').addEventListener('click', closeViewer);
  $('#viewer-backdrop').addEventListener('click', closeViewer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeViewer(); });
}

function nrm(v){
  return (v == null ? '' : String(v))
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/* ---------- search ---------- */
const search = $('#search');
if (search) {
  search.addEventListener('input', () => {
    const q = search.value.trim();
    const nq = nrm(q);
    document.querySelectorAll('.sec').forEach(sec => {
      let shown = 0;
      sec.querySelectorAll('.dish').forEach(el => {
        const hit = !q || nrm(el.dataset.name).indexOf(nq) !== -1;
        el.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      sec.style.display = shown ? '' : 'none';
      const chip = railEl.querySelector('[data-target="' + sec.id + '"]');
      if (chip) chip.style.display = shown ? '' : 'none';
    });
    const anyShown = [].some.call(document.querySelectorAll('.sec'), s => s.style.display !== 'none');
    const nh = $('#no-hit'); if (nh) nh.hidden = !q || anyShown;
  });
}

/* ---------- section rail arrows ---------- */
(function(){
  const rail = $('#rail'), btnP = $('#rail-prev'), btnN = $('#rail-next');
  if (!rail || !btnP || !btnN) return;
  const rtl = () => getComputedStyle(rail).direction === 'rtl';
  function railState() {
    const max = rail.scrollWidth - rail.clientWidth;
    const pos = Math.abs(rail.scrollLeft);
    btnP.disabled = pos <= 2;
    btnN.disabled = pos >= max - 2;
  }
  function firstIndex() {
    const tiles = Array.prototype.slice.call(rail.querySelectorAll('.tile'));
    const rr = rail.getBoundingClientRect();
    const edge = rtl() ? rr.right : rr.left;
    let idx = 0, best = 1e9;
    tiles.forEach((t, i) => {
      const tr = t.getBoundingClientRect();
      const d = Math.abs((rtl() ? tr.right : tr.left) - edge);
      if (d < best) { best = d; idx = i; }
    });
    return idx;
  }
  function step(dir) {
    const tiles = Array.prototype.slice.call(rail.querySelectorAll('.tile'));
    if (!tiles.length) return;
    const cur = firstIndex();
    const target = Math.max(0, Math.min(tiles.length - 1, cur + dir * 3));
    if (target === cur) { railState(); return; }
    tiles[target].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  }
  function bindHold(btn, dir) {
    let holdTimer = null, repTimer = null, didRepeat = false;
    const stop = () => { clearTimeout(holdTimer); clearInterval(repTimer); holdTimer = repTimer = null; };
    btn.addEventListener('click', () => { if (!didRepeat) step(dir); didRepeat = false; });
    btn.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      didRepeat = false;
      holdTimer = setTimeout(() => {
        didRepeat = true;
        step(dir);
        repTimer = setInterval(() => step(dir), 420);
      }, 420);
    });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => btn.addEventListener(ev, stop));
  }
  bindHold(btnP, -1);
  bindHold(btnN, 1);
  rail.addEventListener('scroll', railState, { passive: true });
  window.addEventListener('resize', railState);
  window.railState = railState;
  railState();
})();

/* ---------- scroll ---------- */
const bar = $('#bar');
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -6% 0px', threshold: .06 });

let secObserver = null;
function observeSections() {
  if (secObserver) secObserver.disconnect();
  secObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) queueSync(); });
  }, { rootMargin: '-56px 0px -68% 0px' });
  document.querySelectorAll('.sec').forEach(s => secObserver.observe(s));
}

function currentSectionId() {
  const probe = window.scrollY + 130;
  let best = null, bestTop = -Infinity, inside = null;
  document.querySelectorAll('.sec').forEach(el => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    if (probe >= top && probe < top + r.height) { inside = el.id; return; }
    if (top <= probe && top > bestTop) { bestTop = top; best = el.id; }
  });
  return inside || best;
}
let syncQueued = false;
function syncCurrent() {
  syncQueued = false;
  const id = currentSectionId();
  document.querySelectorAll('.tile').forEach(c => c.classList.toggle('on', c.dataset.target === id));
}
function queueSync() {
  if (syncQueued) return;
  syncQueued = true;
  requestAnimationFrame(syncCurrent);
}

let lastY = 0;
function onScroll() {
  queueSync();
  const y = window.scrollY;
  bar.classList.toggle('solid', y > 60);
  if (y > 320 && y > lastY + 6) bar.classList.add('hide');
  else if (y < lastY - 6 || y < 320) bar.classList.remove('hide');
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- quick tab bar ---------- */
const tabs = Array.prototype.slice.call(document.querySelectorAll('.tabbar .tab'));
const tabTargets = tabs.map(t => document.querySelector(t.getAttribute('href')));

function syncTabs() {
  const probe = window.scrollY + 130;
  let best = -1, bestTop = -Infinity;
  tabTargets.forEach((el, i) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    if (probe >= top && probe < top + r.height) { best = i; bestTop = Infinity; return; }
    if (bestTop === Infinity) return;
    if (top <= probe && top > bestTop) { bestTop = top; best = i; }
  });
  tabs.forEach((t, i) => {
    const on = i === best;
    t.classList.toggle('on', on);
    if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', ev => {
    const el = tabTargets[i];
    if (!el) return;
    ev.preventDefault();
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 74);
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = prev;
    try { history.replaceState(null, '', t.getAttribute('href')); } catch (e) {}
    syncTabs();
  });
});
window.addEventListener('scroll', syncTabs, { passive: true });
window.addEventListener('resize', syncTabs);
window.addEventListener('load', syncTabs);

/* ---------- place settings ---------- */
const SOC_ICON = {
  'فيسبوك': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 8.5H17V5.6h-2.6A3.9 3.9 0 0 0 10.5 9.5v2H8v3h2.5V21h3.2v-6.5h2.6l.5-3h-3.1V9.6c0-.7.3-1.1.8-1.1z"/></svg>',
  'انستجرام': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.7"/><circle cx="16.9" cy="7.1" r=".9" fill="currentColor" stroke="none"/></svg>',
  'تيك توك': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 19.4a3.4 3.4 0 1 0 3.4-3.4V5.2c.6 1.9 2.1 3 4.3 3.2"/></svg>',
  'جوجل ماب': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.8-6.1 6.8-10.8a6.8 6.8 0 1 0-13.6 0C5.2 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/></svg>'
};

const AR_D = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
function arNum(n){ return String(n).split('').map(c => /[0-9]/.test(c) ? AR_D[+c] : c).join(''); }
function pad2(n){ return (n < 10 ? '0' : '') + n; }
function parseHM(v){ const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); if (!m) return null; return { h: (+m[1]) % 24, mi: +m[2] }; }
function hourLabel(h, mi, latin){
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h <= 4 ? 'ف' : (h <= 11 ? 'ص' : 'م');
  const hh = latin ? String(h12) : arNum(h12);
  const mm = latin ? ':' + pad2(mi) : (mi ? ':' + arNum(mi) : '');
  return hh + mm + ' ' + suffix;
}
function hoursText(c, latin){
  const o = parseHM(c && c.open), cl = parseHM(c && c.close);
  if (!o || !cl) return '';
  return hourLabel(o.h, o.mi, latin) + ' — ' + hourLabel(cl.h, cl.mi, latin);
}
function digitsOnly(v){ return String(v || '').replace(/[^0-9]/g, ''); }
function formatPhone(d){
  if (d.length === 11) return d.slice(0,4) + ' ' + d.slice(4,7) + ' ' + d.slice(7);
  if (d.length === 10) return d.slice(0,3) + ' ' + d.slice(3,6) + ' ' + d.slice(6);
  return d.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
}

function renderPlace(c) {
  const ph = digitsOnly(c && c.phone);
  const setT = (id, v) => { const el = document.getElementById(id); if (el && v && el.textContent !== v) el.textContent = v; };
  const hvLat = hoursText(c, true), hvAr = hoursText(c, false);
  if (hvLat) { setT('hr-facts', hvLat); setT('hr-visit', hvLat); }
  if (hvAr) setT('hr-place', hvAr);
  const o = parseHM(c && c.open), cl = parseHM(c && c.close);
  if (o && cl) setT('hr-hero', 'من ' + hourLabel(o.h, o.mi, false) + ' لحد ' + hourLabel(cl.h, cl.mi, false));

  const rows = $('#visit-rows');
  if (rows) {
    let phRow = rows.querySelector('.ph-row');
    if (ph) {
      if (!phRow) { phRow = document.createElement('li'); phRow.className = 'ph-row'; rows.appendChild(phRow); }
      phRow.innerHTML = '<span>تليفون</span><b><a dir="ltr" href="tel:+20' + ph.replace(/^0+/, '') + '">' + formatPhone(ph) + '</a></b>';
    } else if (phRow) { phRow.remove(); }
  }

  const s = $('#socials');
  if (s) {
    const L = [];
    if (c.fb) L.push(['فيسبوك', c.fb]);
    if (c.ig) L.push(['انستجرام', c.ig]);
    if (c.tt) L.push(['تيك توك', c.tt]);
    if (!L.length && c.map) L.push(['جوجل ماب', c.map]);
    s.innerHTML = L.map(([t, u]) =>
      '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + (SOC_ICON[t] || '') + esc(t) + '</a>').join('');
    const h = $('#socials-h'); if (h) h.hidden = !L.length;
  }
  const ml = $('#map-link'); if (ml && c.map) ml.href = c.map;
  const mc = $('#map-card'); if (mc && c.map) mc.href = c.map;
}

/* ---------- reviews (local) ---------- */
const VISITOR = (() => {
  try {
    let v = localStorage.getItem('twist-visitor');
    if (!v) { v = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('twist-visitor', v); }
    return v;
  } catch (e) { return 'anon'; }
})();
const REV_ERR = {
  name: 'اكتب اسمك (حرفين على الأقل).',
  body: 'اكتب رأيك في جملة قصيرة (٤ حروف على الأقل).',
  links: 'بلاش لينكات أو إيميلات في التقييم.',
  rate: 'استنى شوية قبل ما تكتب تقييم تاني.'
};
let revStars = 5;

function paintStars(n) {
  document.querySelectorAll('#rev-stars button').forEach(b => {
    b.classList.toggle('on', Number(b.dataset.star) <= n);
  });
}

const AR_MONTHS = ['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','اغسطس','سبتمبر','اكتوبر','نوفمبر','ديسمبر'];
function timeAgo(iso) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (isNaN(t)) return '';
  const now = Date.now();
  const secs = Math.max(0, Math.floor((now - t) / 1000));
  if (secs < 60) return 'دلوقتي';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return mins === 1 ? 'من دقيقة' : (mins === 2 ? 'من دقيقتين' : 'من ' + arNum(mins) + ' دقيقة');
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs === 1 ? 'من ساعة' : (hrs === 2 ? 'من ساعتين' : 'من ' + arNum(hrs) + ' ساعات');
  const dayStart = x => { const q = new Date(x); q.setHours(0,0,0,0); return q.getTime(); };
  const days = Math.round((dayStart(now) - dayStart(t)) / 86400000);
  if (days <= 1) return 'امبارح';
  if (days < 7) return days === 2 ? 'من يومين' : 'من ' + arNum(days) + ' ايام';
  const dt = new Date(t);
  const s = arNum(dt.getDate()) + ' ' + AR_MONTHS[dt.getMonth()];
  return dt.getFullYear() === new Date(now).getFullYear() ? s : s + ' ' + arNum(dt.getFullYear());
}
let revCache = [];
function renderReviews(list) {
  const g = $('#rev-grid');
  if (!g) return;
  revCache = Array.isArray(list) ? list : [];
  if (!revCache.length) {
    g.innerHTML = '<p class="rev-empty">لسه مفيش تقييمات — كن أول واحد يقول رأيه في TWIST.</p>';
    return;
  }
  g.innerHTML = revCache.slice(0, 30).map(r => {
    const st = Math.max(0, Math.min(5, Number(r.stars) || 0));
    const when = timeAgo(r.created_at);
    return '<figure class="rev"><blockquote>' + esc(r.body) + '</blockquote>' +
      '<figcaption><span class="rev-who">' + esc(r.name) + (st ? ' · ' + '★'.repeat(st) : '') + '</span>' +
      (when ? '<span class="rev-when">' + esc(when) + '</span>' : '') + '</figcaption></figure>';
  }).join('');
}
setInterval(() => { if (revCache.length) renderReviews(revCache); }, 60000);

function readReviews(){
  try { const a = JSON.parse(localStorage.getItem(REV_KEY) || '[]'); return Array.isArray(a) ? a : []; }
  catch(e){ return []; }
}
function loadReviews() { renderReviews(readReviews()); }

const revForm = $('#rev-form');
if (revForm) {
  paintStars(revStars);
  $('#rev-stars').addEventListener('click', e => {
    const b = e.target.closest('button[data-star]');
    if (!b) return;
    revStars = Number(b.dataset.star);
    paintStars(revStars);
  });
  revForm.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('#rev-msg');
    const name = $('#rev-name').value.trim();
    const body = $('#rev-body').value.trim();
    msg.className = 'rev-msg';
    if (name.length < 2) { msg.textContent = REV_ERR.name; msg.classList.add('bad'); return; }
    if (body.length < 4) { msg.textContent = REV_ERR.body; msg.classList.add('bad'); return; }
    if (/https?:\/\/|www\.|@[^\s]+\.(com|net|org)/i.test(body)) { msg.textContent = REV_ERR.links; msg.classList.add('bad'); return; }
    const btn = $('#rev-send');
    btn.disabled = true; msg.textContent = 'بننشر تقييمك…';
    const list = readReviews();
    const last = list.filter(r => r.visitor === VISITOR).map(r => new Date(r.created_at).getTime()).sort((a,b)=>b-a)[0];
    if (last && Date.now() - last < 60000) {
      btn.disabled = false; msg.textContent = REV_ERR.rate; msg.classList.add('bad'); return;
    }
    list.unshift({ name, body, stars: revStars, visitor: VISITOR, created_at: new Date().toISOString() });
    try { localStorage.setItem(REV_KEY, JSON.stringify(list.slice(0, 60))); } catch (err) {}
    btn.disabled = false;
    $('#rev-body').value = '';
    msg.textContent = 'شكرًا! تقييمك بقى على الموقع.';
    loadReviews();
  });
  loadReviews();
}

/* ---------- boot ---------- */
const boot = currentData();
buildMenu(boot.sections);
renderPlace(boot.cfg);
onScroll();
syncTabs();

/* changes saved from the panel appear here straight away */
window.addEventListener('storage', e => {
  if (e.key === STORE_KEY) {
    const d = currentData();
    buildMenu(d.sections);
    renderPlace(d.cfg);
  }
  if (e.key === REV_KEY) loadReviews();
});
