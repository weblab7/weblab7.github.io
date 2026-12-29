/* MYANO menu — data lives on the server (Supabase). DEFAULT_MENU is the offline fallback. */
const SUPABASE_URL = 'https://bvaiifpnxpoxmabjadfn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_f-FNL5-pc7XFA2cziBMJaA_jR2ZXI5n';

const DEFAULT_MENU = [
{
"id": "hot",
"name": "هوت درينك",
"img": null,
"items": [
[
"شاي بريك فاست",
25
],
[
"شاي فروت",
35
],
[
"شاي كرك",
60
],
[
"نسكافيه",
60
],
[
"هوت سيدار",
50
]
]
},
{
"id": "turkish",
"name": "قهوة تركي",
"img": "img/turk.webp",
"items": [
[
"قهوة تركي",
30
],
[
"قهوة تركي محوج",
35
],
[
"قهوة تركي غامق",
35
],
[
"قهوه العميد",
50
]
]
},
{
"id": "french",
"name": "كلاسيك فرنساوي",
"img": null,
"items": [
[
"فرنساوي",
60
],
[
"بندق",
60
],
[
"قرفه",
60
],
[
"نيوتيلا",
70
],
[
"لوتس",
70
]
]
},
{
"id": "choco",
"name": "هوت شوكلت",
"img": null,
"items": [
[
"هوت شوكلت دارك",
70
],
[
"هوت شوكلت اوريو",
80
],
[
"هوت شوكلت وايت كراميل",
80
],
[
"هوت شوكلت مارشيملو",
80
],
[
"هوت شوكلت ويب كريم",
80
],
[
"هوت شوكلت لوتس",
80
],
[
"هوت شوكلت مالتيزر",
100
],
[
"هوت شوكلت ترامسيو",
100
]
]
},
{
"id": "espresso",
"name": "هوت اسبرسو",
"img": "img/coffee1.webp",
"items": [
[
"ديبو",
50
],
[
"فلات وايت",
80
],
[
"كروتادو",
70
],
[
"لاتيه",
80
],
[
"كابتشينو",
80
],
[
"سولتد كراميل",
100
],
[
"وايت دراك موكا",
100
],
[
"اسبانش",
100
],
[
"امريكان",
80
],
[
"اسبرسو افوكادو",
80
],
[
"ماتشا",
120
]
]
},
{
"id": "filter",
"name": "قهوة فلتر",
"img": "img/coffee2.webp",
"items": [
[
"V60 كولومبي",
null
],
[
"V60 اربيكا",
null
],
[
"V60 رواندي",
null
],
[
"كولد كوفي",
null
]
],
"note": "السعر عند الطلب"
},
{
"id": "iced",
"name": "ايس كوفي",
"img": "img/iced.webp",
"items": [
[
"ايس لاتيه",
80
],
[
"ايس سولتد كراميل",
100
],
[
"ايس كراميل ميكاتو",
100
],
[
"ايس اسبانش لاتيه",
120
],
[
"ايس كريم بروليه",
120
],
[
"ايس موكا",
100
],
[
"ايس امريكان",
80
],
[
"ايس لاتيه ميجا",
120
],
[
"ايس لاتيه بوبا",
120
],
[
"ماتشا",
120
]
]
},
{
"id": "frappe",
"name": "فرابيه",
"img": null,
"items": [
[
"فرابيه موكا",
100
],
[
"فرابيه كوفي",
100
],
[
"فرابيه وايت موكا",
100
],
[
"فرابيه كراميل",
100
],
[
"فرابيه تشيز كيك",
150
],
[
"فرابيه كوفي كريمي",
120
],
[
"فرابيه كوكيز",
150
]
]
},
{
"id": "fresh",
"name": "فريش",
"img": null,
"items": [
[
"مانجا",
80
],
[
"فراوله",
70
],
[
"برتقال",
70
],
[
"ليمون",
70
],
[
"كيوي",
100
],
[
"افوكادو",
100
],
[
"افوكادو مكسرات",
120
]
]
},
{
"id": "soda",
"name": "صودا",
"img": "img/cloud.webp",
"items": [
[
"موهيتو كلاسك",
80
],
[
"موهيتو فليفر",
100
],
[
"بلو باشون",
100
],
[
"بلو بيتش",
100
],
[
"شيري كولا",
80
],
[
"جيلي كولا",
80
],
[
"يوسفي فراوله كلاودي",
120
],
[
"جيلي اناناس كلاودي",
120
],
[
"مانجا فراوله كلاودي",
120
],
[
"كيوي تفاح اخضر كلاودي",
120
],
[
"جوز هند اناناس تفاح",
120
],
[
"رد بول فليفر",
100
]
]
},
{
"id": "shake",
"name": "ميلك شيك",
"img": "img/sign.webp",
"items": [
[
"ميلك شيك مانجا",
80
],
[
"ميلك شيك باشون",
80
],
[
"ميلك شيك تشيز كيك",
120
],
[
"ميلك شيك براونيز",
120
],
[
"ميلك شيك كاجو",
100
],
[
"ميلك شيك بلوبيري",
100
],
[
"ميلك شيك اوريو",
100
],
[
"ميلك شيك كيندر",
120
],
[
"ميلك شيك لوتس",
100
],
[
"ميلك شيك فسدق",
150
],
[
"ميلك شيك نيوتيلا بندق",
120
]
]
},
{
"id": "ichoco",
"name": "ايس شوكلت",
"img": null,
"items": [
[
"ايس شوكلت دراك",
80
],
[
"ايس شوكلت نيوتيلا",
100
],
[
"ايس شوكلت براونيز",
100
],
[
"ايس شوكلت كراميل",
80
],
[
"ايس شوكلت لوتس",
100
]
]
},
{
"id": "boba",
"name": "ايس بوبا",
"img": null,
"items": [
[
"ايس بوبا فراوله",
80
],
[
"ايس بوبا مانجا",
80
],
[
"ايس بوبا بلوبيري",
80
],
[
"ايس بوبا خوخ",
80
]
]
},
{
"id": "waffle",
"name": "وافل",
"img": null,
"items": [
[
"وافل نيوتيلا",
null
],
[
"وافل اوريو",
null
],
[
"وافل وايت شوكلت",
null
],
[
"وافل كيندر",
null
],
[
"وافل لوتس",
null
],
[
"وافل فسدق",
null
],
[
"وافل فروت",
null
],
[
"وافل ميجا",
null
],
[
"وافل ويتش",
null
]
],
"note": "السعر عند الطلب"
},
{
"id": "dessert",
"name": "الديزرت",
"img": "img/cake3.webp",
"items": [
[
"كوكيز",
80
],
[
"كوكيز تارت",
120
],
[
"براونيز",
100
],
[
"تشيز كيك",
100
],
[
"تراميسو",
120
],
[
"مولتن كيك",
100
],
[
"مولتن ميجا",
120
],
[
"سان سبتيان",
120
],
[
"هاني كيك",
100
],
[
"روشيه بندق",
100
],
[
"موسي جلاكسي",
100
],
[
"دراجون بولز",
100
],
[
"كرواسان",
80
],
[
"كرواسان باستري",
120
]
]
},
{
"id": "extra",
"name": "إضافات",
"img": null,
"items": [
[
"ويب كريم / صوص مارشميلو / ميجا بوبا",
null
]
],
"note": "السعر عند الطلب"
},
{
"id": "soft",
"name": "سوفت درينك",
"img": null,
"items": [
[
"مياه",
10
],
[
"بيبسي",
40
],
[
"بيبسي فري",
40
],
[
"في كولا",
40
],
[
"في كولا فري",
40
],
[
"رد بول",
90
],
[
"رد بول فري",
90
],
[
"رد بول توت",
90
],
[
"رد بول وايت",
90
]
]
},
{
"id": "shisha",
"name": "شيشه",
"img": null,
"items": [
[
"شيشه ايمي",
120
],
[
"شيشه تيبول",
100
]
]
}
];

/* one photo per item, keyed by section + name, from the same shoot */
const PHOTOS = {
  "hot|شاي بريك فاست":"img/d-tea-black.webp",
  "hot|شاي فروت":"img/d-tea-fruit.webp",
  "hot|شاي كرك":"img/d-tea-karak.webp",
  "hot|نسكافيه":"img/d-nescafe.webp",
  "hot|هوت سيدار":"img/d-cider.webp",
  "turkish|قهوة تركي":"img/d-turkish.webp",
  "turkish|قهوة تركي محوج":"img/d-turkish-spiced.webp",
  "turkish|قهوة تركي غامق":"img/d-turkish.webp",
  "turkish|قهوه العميد":"img/d-turkish.webp",
  "french|فرنساوي":"img/d-french.webp",
  "french|بندق":"img/d-french.webp",
  "french|قرفه":"img/d-french.webp",
  "french|نيوتيلا":"img/d-french-nutella.webp",
  "french|لوتس":"img/d-french-lotus.webp",
  "choco|هوت شوكلت دارك":"img/d-hotchoc-dark.webp",
  "choco|هوت شوكلت اوريو":"img/d-hotchoc-oreo.webp",
  "choco|هوت شوكلت وايت كراميل":"img/d-hotchoc-white.webp",
  "choco|هوت شوكلت مارشيملو":"img/d-hotchoc-cream.webp",
  "choco|هوت شوكلت ويب كريم":"img/d-hotchoc-cream.webp",
  "choco|هوت شوكلت لوتس":"img/d-hotchoc-lotus.webp",
  "choco|هوت شوكلت مالتيزر":"img/d-hotchoc-malteser.webp",
  "choco|هوت شوكلت ترامسيو":"img/d-hotchoc-tiramisu.webp",
  "espresso|ديبو":"img/d-piccolo.webp",
  "espresso|فلات وايت":"img/d-flatwhite.webp",
  "espresso|كروتادو":"img/d-cortado.webp",
  "espresso|لاتيه":"img/d-latte.webp",
  "espresso|كابتشينو":"img/d-cappuccino.webp",
  "espresso|سولتد كراميل":"img/d-salted-caramel.webp",
  "espresso|وايت دراك موكا":"img/d-white-mocha.webp",
  "espresso|اسبانش":"img/d-spanish-latte.webp",
  "espresso|امريكان":"img/d-americano.webp",
  "espresso|اسبرسو افوكادو":"img/d-espresso-avocado.webp",
  "espresso|ماتشا":"img/d-matcha-hot.webp",
  "filter|V60 كولومبي":"img/d-v60.webp",
  "filter|V60 اربيكا":"img/d-v60.webp",
  "filter|V60 رواندي":"img/d-v60.webp",
  "filter|كولد كوفي":"img/d-coldbrew.webp",
  "iced|ايس لاتيه":"img/d-iced-latte.webp",
  "iced|ايس سولتد كراميل":"img/d-iced-salted-caramel.webp",
  "iced|ايس كراميل ميكاتو":"img/d-iced-caramel-macchiato.webp",
  "iced|ايس اسبانش لاتيه":"img/d-iced-spanish.webp",
  "iced|ايس كريم بروليه":"img/d-iced-creme-brulee.webp",
  "iced|ايس موكا":"img/d-iced-mocha.webp",
  "iced|ايس امريكان":"img/d-iced-americano.webp",
  "iced|ايس لاتيه ميجا":"img/d-iced-latte-mega.webp",
  "iced|ايس لاتيه بوبا":"img/d-iced-boba-latte.webp",
  "iced|ماتشا":"img/d-iced-matcha.webp",
  "frappe|فرابيه موكا":"img/d-frappe-mocha.webp",
  "frappe|فرابيه كوفي":"img/d-frappe-coffee.webp",
  "frappe|فرابيه وايت موكا":"img/d-frappe-white-mocha.webp",
  "frappe|فرابيه كراميل":"img/d-frappe-caramel.webp",
  "frappe|فرابيه تشيز كيك":"img/d-frappe-cheesecake.webp",
  "frappe|فرابيه كوفي كريمي":"img/d-frappe-coffee.webp",
  "frappe|فرابيه كوكيز":"img/d-frappe-cookies.webp",
  "fresh|مانجا":"img/d-juice-mango.webp",
  "fresh|فراوله":"img/d-juice-strawberry.webp",
  "fresh|برتقال":"img/d-juice-orange.webp",
  "fresh|ليمون":"img/d-juice-lemon.webp",
  "fresh|كيوي":"img/d-juice-kiwi.webp",
  "fresh|افوكادو":"img/d-juice-avocado.webp",
  "fresh|افوكادو مكسرات":"img/d-juice-avocado-nuts.webp",
  "soda|موهيتو كلاسك":"img/d-mojito.webp",
  "soda|موهيتو فليفر":"img/d-mojito-berry.webp",
  "soda|بلو باشون":"img/d-blue-passion.webp",
  "soda|بلو بيتش":"img/d-blue-peach.webp",
  "soda|شيري كولا":"img/d-cherry-cola.webp",
  "soda|جيلي كولا":"img/d-jelly-cola.webp",
  "soda|يوسفي فراوله كلاودي":"img/d-cloudy-tangerine-strawberry.webp",
  "soda|جيلي اناناس كلاودي":"img/d-cloudy-pineapple-jelly.webp",
  "soda|مانجا فراوله كلاودي":"img/d-cloudy-mango-strawberry.webp",
  "soda|كيوي تفاح اخضر كلاودي":"img/d-cloudy-kiwi-apple.webp",
  "soda|جوز هند اناناس تفاح":"img/d-cloudy-coconut-pineapple.webp",
  "soda|رد بول فليفر":"img/d-energy.webp",
  "shake|ميلك شيك مانجا":"img/d-shake-mango.webp",
  "shake|ميلك شيك باشون":"img/d-shake-passion.webp",
  "shake|ميلك شيك تشيز كيك":"img/d-shake-cheesecake.webp",
  "shake|ميلك شيك براونيز":"img/d-shake-brownies.webp",
  "shake|ميلك شيك كاجو":"img/d-shake-cashew.webp",
  "shake|ميلك شيك بلوبيري":"img/d-shake-blueberry.webp",
  "shake|ميلك شيك اوريو":"img/d-shake-oreo.webp",
  "shake|ميلك شيك كيندر":"img/d-shake-kinder.webp",
  "shake|ميلك شيك لوتس":"img/d-shake-lotus.webp",
  "shake|ميلك شيك فسدق":"img/d-shake-pistachio.webp",
  "shake|ميلك شيك نيوتيلا بندق":"img/d-shake-nutella.webp",
  "ichoco|ايس شوكلت دراك":"img/d-ichoco-dark.webp",
  "ichoco|ايس شوكلت نيوتيلا":"img/d-ichoco-nutella.webp",
  "ichoco|ايس شوكلت براونيز":"img/d-ichoco-brownies.webp",
  "ichoco|ايس شوكلت كراميل":"img/d-ichoco-caramel.webp",
  "ichoco|ايس شوكلت لوتس":"img/d-ichoco-lotus.webp",
  "boba|ايس بوبا فراوله":"img/d-boba-strawberry.webp",
  "boba|ايس بوبا مانجا":"img/d-boba-mango.webp",
  "boba|ايس بوبا بلوبيري":"img/d-boba-blueberry.webp",
  "boba|ايس بوبا خوخ":"img/d-boba-peach.webp",
  "waffle|وافل نيوتيلا":"img/d-waffle-nutella.webp",
  "waffle|وافل اوريو":"img/d-waffle-oreo.webp",
  "waffle|وافل وايت شوكلت":"img/d-waffle-white.webp",
  "waffle|وافل كيندر":"img/d-waffle-kinder.webp",
  "waffle|وافل لوتس":"img/d-waffle-lotus.webp",
  "waffle|وافل فسدق":"img/d-waffle-pistachio.webp",
  "waffle|وافل فروت":"img/d-waffle-fruit.webp",
  "waffle|وافل ميجا":"img/d-waffle-mega.webp",
  "waffle|وافل ويتش":"img/d-waffle-mega.webp",
  "dessert|كوكيز":"img/d-cookies.webp",
  "dessert|كوكيز تارت":"img/d-cookie-tart.webp",
  "dessert|براونيز":"img/d-brownies.webp",
  "dessert|تشيز كيك":"img/d-cheesecake.webp",
  "dessert|تراميسو":"img/d-tiramisu.webp",
  "dessert|مولتن كيك":"img/d-molten.webp",
  "dessert|مولتن ميجا":"img/d-molten.webp",
  "dessert|سان سبتيان":"img/d-san-sebastian.webp",
  "dessert|هاني كيك":"img/d-honey-cake.webp",
  "dessert|روشيه بندق":"img/d-rocher.webp",
  "dessert|موسي جلاكسي":"img/d-galaxy-mousse.webp",
  "dessert|دراجون بولز":"img/d-dragon-balls.webp",
  "dessert|كرواسان":"img/d-croissant.webp",
  "dessert|كرواسان باستري":"img/d-croissant.webp",
  "extra|ويب كريم / صوص مارشميلو / ميجا بوبا":"img/d-whipped.webp",
  "soft|مياه":"img/d-water.webp",
  "soft|بيبسي":"img/d-cola.webp",
  "soft|بيبسي فري":"img/d-cola.webp",
  "soft|في كولا":"img/d-cola.webp",
  "soft|في كولا فري":"img/d-cola.webp",
  "soft|رد بول":"img/d-energy.webp",
  "soft|رد بول فري":"img/d-energy.webp",
  "soft|رد بول توت":"img/d-energy.webp",
  "soft|رد بول وايت":"img/d-energy.webp",
  "shisha|شيشه ايمي":"img/d-shisha.webp",
  "shisha|شيشه تيبول":"img/d-shisha.webp"
};


const FEATURED = [
  { sec:'espresso', img:'img/d-cappuccino.webp',   title:'القهوة',   sub:'هوت اسبرسو وفلتر' },
  { sec:'iced',     img:'img/d-iced-latte.webp',   title:'آيس كوفي', sub:'ساقعة وثقيلة' },
  { sec:'dessert',  img:'img/d-cheesecake.webp',   title:'الحلويات', sub:'تشيز كيك، براونيز، تراميسو' },
  { sec:'shake',    img:'img/d-shake-mango.webp',  title:'ميلك شيك', sub:'فرابيه وشيك' }
];

const PHONE = '201001223343';
const money = n => n + ' ج.م';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $ = (s, r = document) => r.querySelector(s);

function api(fn, body) {
  return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.ok ? r.json() : Promise.reject(r.status));
}

function normItem(it, secId) {
  const o = Array.isArray(it)
    ? { n: it[0], p: it[1] }
    : { n: it.n, p: (it.p === undefined ? null : it.p), hidden: !!it.hidden, photo: it.photo || null };
  o.sec = secId;
  o.photo = o.photo || PHOTOS[secId + '|' + o.n] || PHOTOS['*|' + o.n] || null;
  return o;
}

const sectionsEl = $('#menu-sections');
const railEl = $('#rail');
const cardsEl = $('#cards');

function dishCard(it, sec) {
  const flat = it.p === null || it.p === undefined;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dish' + (flat ? ' flat' : '');
  b.dataset.name = it.n;
  b.dataset.sec = sec.id;
  if (!flat) b.dataset.price = it.p;

  const ph = it.photo
    ? '<span class="ph"><img src="' + it.photo + '" alt="' + esc(it.n) + '" loading="lazy" decoding="async" width="420" height="420">' +
      (flat ? '' : '<span class="add" aria-hidden="true">+</span>') + '</span>'
    : '<span class="ph ph-empty"><b>' + esc(it.n.slice(0, 1)) + '</b></span>';

  b.innerHTML = ph +
    '<span class="body">' +
      '<span class="nm">' + esc(it.n) + '</span>' +
      (flat ? '<span class="pr ask">السعر عند الطلب</span>'
            : '<span class="pr">' + it.p + '<i>ج.م</i></span>') +
    '</span>';

  if (!flat) {
    b.addEventListener('click', () => {
      addToCart(it.n, it.p, sec.name);
      b.classList.add('added');
      setTimeout(() => b.classList.remove('added'), 800);
    });
  }
  return b;
}

function buildMenu(menu) {
  sectionsEl.innerHTML = '';
  railEl.innerHTML = '';
  cardsEl.innerHTML = '';

  menu.forEach((sec, i) => {
    const items = (sec.items || []).map(it => normItem(it, sec.id)).filter(x => !x.hidden);
    if (!items.length) return;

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

    if (sec.note) {
      const n = document.createElement('p');
      n.className = 'sec-note';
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

  FEATURED.forEach(f => {
    const sec = menu.find(s => s.id === f.sec);
    if (!sec) return;
    const prices = (sec.items || []).map(it => normItem(it, sec.id)).filter(x => !x.hidden && x.p !== null).map(x => x.p);
    const from = prices.length ? Math.min.apply(null, prices) : null;
    const a = document.createElement('a');
    a.className = 'card reveal';
    a.href = '#sec-' + sec.id;
    a.innerHTML =
      '<span class="ph"><img src="' + f.img + '" alt="' + esc(f.title) + '" loading="lazy" decoding="async" width="420" height="525"></span>' +
      '<span class="card-row"><h3>' + esc(f.title) + '</h3>' +
      (from !== null ? '<span>من ' + from + ' ج.م</span>' : '') + '</span>';
    cardsEl.appendChild(a);
  });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  observeSections();
  render();
}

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
  const t = totals();
  obCount.textContent = t.count;
  obTotal.textContent = money(t.sum);
  orderbar.hidden = t.count === 0;
  orderbar.classList.toggle('show', t.count > 0);
  document.body.style.paddingBottom = t.count > 0 ? '76px' : '0';

  sheetBody.innerHTML = '';
  if (t.count === 0) {
    sheetBody.innerHTML = '<p class="empty">السلة فاضية — دوس على أي صنف في المنيو.</p>';
  } else {
    Object.entries(cart).forEach(([k, l]) => {
      const row = document.createElement('div');
      row.className = 'line';
      row.innerHTML =
        '<div class="qty">' +
          '<button type="button" data-act="minus" data-k="' + esc(k) + '" aria-label="أقل">−</button>' +
          '<b>' + l.qty + '</b>' +
          '<button type="button" data-act="plus" data-k="' + esc(k) + '" aria-label="أكتر">+</button>' +
        '</div>' +
        '<span class="line-name">' + esc(l.name) + '</span>' +
        '<span class="line-price">' + (l.qty * l.price) + '</span>';
      sheetBody.appendChild(row);
    });
  }
  sheetTotal.textContent = money(t.sum);
  sheetSend.href = waLink();
}
function waLink() {
  const lines = Object.values(cart).map(l => '• ' + l.qty + ' × ' + l.name + ' — ' + (l.qty * l.price) + ' ج.م');
  const text = 'السلام عليكم، عايز أطلب من MYANO:\n' + lines.join('\n') + '\n\nالإجمالي: ' + totals().sum + ' ج.م';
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

/* ---------- search ---------- */
const search = $('#search');
if (search) {
  search.addEventListener('input', () => {
    const q = search.value.trim();
    document.querySelectorAll('.sec').forEach(sec => {
      let shown = 0;
      sec.querySelectorAll('.dish').forEach(el => {
        const hit = !q || el.dataset.name.indexOf(q) !== -1;
        el.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      sec.style.display = shown ? '' : 'none';
      const chip = railEl.querySelector('[data-target="' + sec.id + '"]');
      if (chip) chip.style.display = shown ? '' : 'none';
    });
  });
}

/* ---------- scroll ---------- */
const bar = $('#bar');
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -6% 0px', threshold: .06 });

let secObserver = null;
function observeSections() {
  if (secObserver) secObserver.disconnect();
  secObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.target === e.target.id));
      }
    });
  }, { rootMargin: '-56px 0px -68% 0px' });
  document.querySelectorAll('.sec').forEach(s => secObserver.observe(s));
}

let lastY = 0;
function onScroll() {
  const y = window.scrollY;
  bar.classList.toggle('solid', y > 60);
  if (y > 320 && y > lastY + 6) bar.classList.add('hide');
  else if (y < lastY - 6 || y < 320) bar.classList.remove('hide');
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- boot ---------- */
buildMenu(DEFAULT_MENU);
onScroll();

api('menu_read', {}).then(d => {
  if (d && d.sections && d.sections.length) {
    buildMenu(d.sections);
  }
}).catch(() => {});
