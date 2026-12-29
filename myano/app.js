/* MYANO cafe — menu data (names and prices exactly as supplied by the cafe) */
const MENU = [
  { id:'hot', name:'هوت درينك', img:null, items:[
    ['شاي بريك فاست',25],['شاي فروت',35],['شاي كرك',60],['نسكافيه',60],['هوت سيدار',50]
  ]},
  { id:'turkish', name:'قهوه تركي', img:'img/turk.webp', items:[
    ['قهوه تركي',30],['قهوه تركي محوج',35],['قهوه تركي غامق',35],['قهوه العميد',50]
  ]},
  { id:'french', name:'كلاسيك فرنساوي', img:null, items:[
    ['فرنساوي',60],['بندق',60],['قرفه',60],['نيوتيلا',70],['لوتس',70]
  ]},
  { id:'choco', name:'هوت شوكلت', img:null, items:[
    ['هوت شوكلت دارك',70],['هوت شوكلت اوريو',80],['هوت شوكلت وايت كراميل',80],['هوت شوكلت مارشيملو',80],
    ['هوت شوكلت ويب كريم',80],['هوت شوكلت لوتس',80],['هوت شوكلت مالتيزر',100],['هوت شوكلت ترامسيو',100]
  ]},
  { id:'espresso', name:'هوت اسبرسو', img:'img/coffee1.webp', items:[
    ['ديبو',50],['فلات وايت',80],['كروتادو',70],['لاتيه',80],['كابتشينو',80],['سولتد كراميل',100],
    ['وايت دراك موكا',100],['اسبانش',100],['امريكان',80],['اسبرسو افوكادو',80],['ماتشا',120]
  ]},
  { id:'filter', name:'قهوه فلتر', img:'img/coffee2.webp', items:[
    ['V60 كولومبي',null],['V60 اربيكا',null],['V60 رواندي',null],['كولد كوفي',null]
  ], note:'السعر عند الطلب'},
  { id:'iced', name:'ايس كوفي', img:'img/iced.webp', items:[
    ['ايس لاتيه',80],['ايس سولتد كراميل',100],['ايس كراميل ميكاتو',100],['ايس اسبانش لاتيه',120],
    ['ايس كريم بروليه',120],['ايس موكا',100],['ايس امريكان',80],['ايس لاتيه ميجا',120],
    ['ايس لاتيه بوبا',120],['ماتشا',120]
  ]},
  { id:'frappe', name:'فرابيه', img:null, items:[
    ['فرابيه موكا',100],['فرابيه كوفي',100],['فرابيه وايت موكا',100],['فرابيه كراميل',100],
    ['فرابيه تشيز كيك',150],['فرابيه كوفي كريمي',120],['فرابيه كوكيز',150]
  ]},
  { id:'fresh', name:'فريش', img:null, items:[
    ['مانجا',80],['فراوله',70],['برتقال',70],['ليمون',70],['كيوي',100],['افوكادو',100],['افوكادو مكسرات',120]
  ]},
  { id:'soda', name:'صودا', img:'img/cloud.webp', items:[
    ['موهيتو كلاسك',80],['موهيتو فليفر',100],['بلو باشون',100],['بلو بيتش',100],['شيري كولا',80],
    ['جيلي كولا',80],['يوسفي فراوله كلاودي',120],['جيلي اناناس كلاودي',120],['مانجا فراوله كلاودي',120],
    ['كيوي تفاح اخضر كلاودي',120],['جوز هند اناناس تفاح',120],['رد بول فليفر',100]
  ]},
  { id:'shake', name:'ميلك شيك', img:'img/sign.webp', items:[
    ['ميلك شيك مانجا',80],['ميلك شيك باشون',80],['ميلك شيك تشيز كيك',120],['ميلك شيك براونيز',120],
    ['ميلك شيك كاجو',100],['ميلك شيك بلوبيري',100],['ميلك شيك اوريو',100],['ميلك شيك كيندر',120],
    ['ميلك شيك لوتس',100],['ميلك شيك فسدق',150],['ميلك شيك نيوتيلا بندق',120]
  ]},
  { id:'ichoco', name:'ايس شوكلت', img:null, items:[
    ['ايس شوكلت دراك',80],['ايس شوكلت نيوتيلا',100],['ايس شوكلت براونيز',100],['ايس شوكلت كراميل',80],['ايس شوكلت لوتس',100]
  ]},
  { id:'boba', name:'ايس بوبا', img:null, items:[
    ['ايس بوبا فراوله',80],['ايس بوبا مانجا',80],['ايس بوبا بلوبيري',80],['ايس بوبا خوخ',80]
  ]},
  { id:'waffle', name:'وافل', img:null, items:[
    ['وافل نيوتيلا',null],['وافل اوريو',null],['وافل وايت شوكلت',null],['وافل كيندر',null],['وافل لوتس',null],
    ['وافل فسدق',null],['وافل فروت',null],['وافل ميجا',null],['وافل ويتش',null]
  ], note:'السعر عند الطلب'},
  { id:'dessert', name:'الديزرت', img:'img/cake3.webp', items:[
    ['كوكيز',80],['كوكيز تارت',120],['براونيز',100],['تشيز كيك',100],['تراميسو',120],['مولتن كيك',100],
    ['مولتن ميجا',120],['سان سبتيان',120],['هاني كيك',100],['روشيه بندق',100],['موسي جلاكسي',100],
    ['دراجون بولز',100],['كرواسان',80],['كرواسان باستري',120]
  ]},
  { id:'extra', name:'إضافات', img:null, items:[
    ['ويب كريم / صوص مارشميلو / ميجا بوبا',null]
  ], note:'السعر عند الطلب'},
  { id:'soft', name:'سوفت درينك', img:null, items:[
    ['مياه',10],['بيبسي',40],['بيبسي فري',40],['في كولا',40],['في كولا فري',40],
    ['رد بول',90],['رد بول فري',90],['رد بول توت',90],['رد بول وايت',90]
  ]},
  { id:'shisha', name:'شيشه', img:null, items:[
    ['شيشه ايمي',120],['شيشه تيبول',100]
  ]}
];

const FEATURED = [
  { sec:'espresso', img:'img/coffee1.webp', title:'القهوة', sub:'هوت اسبرسو وفلتر' },
  { sec:'iced',     img:'img/iced.webp',    title:'آيس كوفي', sub:'ساقعة وثقيلة' },
  { sec:'dessert',  img:'img/cake2.webp',   title:'الحلويات', sub:'تشيز كيك، براونيز، تراميسو' },
  { sec:'shake',    img:'img/sign.webp',    title:'ميلك شيك', sub:'فرابيه وشيك' }
];

const PHONE = '201001223343';
const money = n => n + ' ج.م';
const $ = (s, r = document) => r.querySelector(s);

/* ---------- build sections ---------- */
const sectionsEl = $('#menu-sections');
const railEl = $('#rail');

MENU.forEach((sec, i) => {
  const el = document.createElement('section');
  el.className = 'sec reveal';
  el.id = 'sec-' + sec.id;

  const head = document.createElement('div');
  head.className = 'sec-head';
  head.innerHTML =
    '<span class="sec-num">' + String(i + 1).padStart(2, '0') + '</span>' +
    '<h3>' + sec.name + '</h3>' +
    '<span class="sec-count">' + sec.items.length + ' صنف</span>';
  el.appendChild(head);

  if (sec.img) {
    const ban = document.createElement('div');
    ban.className = 'sec-banner';
    ban.innerHTML = '<img src="' + sec.img + '" alt="' + sec.name + '" loading="lazy">';
    el.appendChild(ban);
  }

  const list = document.createElement('div');
  list.className = 'items';

  sec.items.forEach(([name, price]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'item';
    b.dataset.sec = sec.name;
    b.dataset.name = name;
    if (price !== null) b.dataset.price = price;
    if (price === null) b.classList.add('flat');
    b.innerHTML =
      '<span class="item-name">' + name + '</span>' +
      '<span class="item-dots"></span>' +
      (price !== null ? '<span class="item-price">' + price + '<small>ج.م</small></span>' : '') +
      (price !== null ? '<span class="item-add" aria-hidden="true">+</span>' : '');
    b.addEventListener('click', () => {
      if (price === null) return;
      addToCart(name, price, sec.name);
      b.classList.add('added');
      setTimeout(() => b.classList.remove('added'), 900);
    });
    list.appendChild(b);
  });

  el.appendChild(list);

  if (sec.note) {
    const n = document.createElement('p');
    n.className = 'item-note';
    n.textContent = sec.note;
    el.appendChild(n);
  }

  sectionsEl.appendChild(el);

  const chip = document.createElement('a');
  chip.href = '#sec-' + sec.id;
  chip.className = 'chip';
  chip.textContent = sec.name;
  chip.dataset.target = 'sec-' + sec.id;
  railEl.appendChild(chip);
});

/* ---------- featured cards ---------- */
const cardsEl = $('#cards');
FEATURED.forEach(f => {
  const sec = MENU.find(s => s.id === f.sec);
  const prices = sec.items.map(i => i[1]).filter(p => p !== null);
  const from = prices.length ? Math.min(...prices) : null;
  const a = document.createElement('a');
  a.className = 'card reveal';
  a.href = '#sec-' + sec.id;
  a.innerHTML =
    '<img src="' + f.img + '" alt="' + f.title + '" loading="lazy">' +
    (from !== null ? '<span class="card-price">من ' + from + ' ج.م</span>' : '') +
    '<div class="card-body"><h3>' + f.title + '</h3><p>' + f.sub + '</p></div>';
  cardsEl.appendChild(a);
});

/* ---------- cart ---------- */
const KEY = 'myano-cart-v1';
let cart = {};
try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }

const orderbar = $('#orderbar');
const obCount = $('#ob-count');
const obTotal = $('#ob-total');
const sheet = $('#sheet');
const sheetBody = $('#sheet-body');
const sheetTotal = $('#sheet-total');
const sheetSend = $('#sheet-send');

function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

function totals() {
  let count = 0, sum = 0;
  Object.values(cart).forEach(l => { count += l.qty; sum += l.qty * l.price; });
  return { count, sum };
}

function addToCart(name, price, secName) {
  const k = secName + '|' + name;
  if (!cart[k]) cart[k] = { name, price, sec: secName, qty: 0 };
  cart[k].qty += 1;
  save(); render();
}

function render() {
  const { count, sum } = totals();
  obCount.textContent = count;
  obTotal.textContent = money(sum);
  orderbar.hidden = count === 0;
  orderbar.classList.toggle('show', count > 0);
  document.body.style.paddingBottom = count > 0 ? '74px' : '0';

  sheetBody.innerHTML = '';
  if (count === 0) {
    sheetBody.innerHTML = '<p class="empty">السلة فاضية — دوس على أي صنف في المنيو.</p>';
  } else {
    Object.entries(cart).forEach(([k, l]) => {
      const row = document.createElement('div');
      row.className = 'line';
      row.innerHTML =
        '<div class="qty">' +
          '<button type="button" data-act="minus" data-k="' + k + '" aria-label="أقل">−</button>' +
          '<b>' + l.qty + '</b>' +
          '<button type="button" data-act="plus" data-k="' + k + '" aria-label="أكتر">+</button>' +
        '</div>' +
        '<span class="line-name">' + l.name + '</span>' +
        '<span class="line-price">' + (l.qty * l.price) + '</span>';
      sheetBody.appendChild(row);
    });
  }
  sheetTotal.textContent = money(sum);
  sheetSend.href = waLink();
}

function waLink() {
  const lines = Object.values(cart).map(l => '• ' + l.qty + ' × ' + l.name + ' — ' + (l.qty * l.price) + ' ج.م');
  const { sum } = totals();
  const text = 'السلام عليكم، عايز أطلب من ميانـو:\n' + lines.join('\n') + '\n\nالإجمالي: ' + sum + ' ج.م';
  return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
}

sheetBody.addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const k = btn.dataset.k;
  if (!cart[k]) return;
  if (btn.dataset.act === 'plus') cart[k].qty += 1;
  else { cart[k].qty -= 1; if (cart[k].qty <= 0) delete cart[k]; }
  save(); render();
});

$('#ob-open').addEventListener('click', () => openSheet(true));
$('#sheet-close').addEventListener('click', () => openSheet(false));
$('#sheet-backdrop').addEventListener('click', () => openSheet(false));
$('#ob-send').addEventListener('click', () => { window.open(waLink(), '_blank', 'noopener'); });
$('#sheet-clear').addEventListener('click', () => { cart = {}; save(); render(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') openSheet(false); });

function openSheet(open) {
  sheet.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
}

/* ---------- scroll behaviour ---------- */
const topbar = $('#topbar');
function onScroll() {
  topbar.classList.toggle('solid', window.scrollY > 40);
  let current = '';
  document.querySelectorAll('.sec').forEach(s => {
    const top = s.getBoundingClientRect().top;
    if (top <= 120) current = s.id;
  });
  document.querySelectorAll('.chip').forEach(c => {
    c.classList.toggle('on', c.dataset.target === current);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- reveal ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* marquee duplicate for seamless loop */
const mq = $('#marquee');
if (mq) mq.innerHTML += mq.innerHTML;

render();
onScroll();
