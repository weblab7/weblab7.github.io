/* MYANO menu — data lives on the server (Supabase). DEFAULT_MENU is the offline fallback. */
const SUPABASE_URL = 'https://bvaiifpnxpoxmabjadfn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_f-FNL5-pc7XFA2cziBMJaA_jR2ZXI5n';

const DEFAULT_MENU = [
 {
  "id": "fresh",
  "name": "فريش",
  "img": null,
  "items": [
   [
    "برقوق",
    140
   ],
   [
    "رمان",
    140
   ],
   [
    "ليمون نعناع",
    125
   ],
   [
    "كيوي",
    135
   ],
   [
    "فراولة",
    125
   ],
   [
    "خوخ",
    140
   ],
   [
    "برتقال",
    140
   ],
   [
    "ليمون",
    120
   ],
   [
    "مانجا",
    135
   ],
   [
    "بطيخ",
    130
   ],
   [
    "جوافة",
    125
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
  "img": null,
  "items": [
   [
    "موهيتو",
    125
   ],
   [
    "صن شاين",
    125
   ],
   [
    "ترايدنت",
    125
   ],
   [
    "ريد كلاود",
    125
   ],
   [
    "بلو فاير",
    125
   ],
   [
    "ميكس بيري",
    140
   ],
   [
    "ميكس ريدبول",
    160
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
  "id": "soft",
  "name": "مشروبات غازية",
  "img": null,
  "items": [
   [
    "ريدبول",
    120
   ],
   [
    "بيبسي",
    70
   ],
   [
    "ميراندا",
    70
   ],
   [
    "شويبس",
    75
   ],
   [
    "مياه",
    25
   ],
   [
    "سفن",
    70
   ],
   [
    "فيروز",
    75
   ],
   [
    "بيريل",
    75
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
  "id": "waffle",
  "name": "وافل وميني بان",
  "img": null,
  "items": [
   [
    "نوتيلا",
    145
   ],
   [
    "كندر",
    150
   ],
   [
    "بلوبيري",
    145
   ],
   [
    "فستق",
    240
   ],
   [
    "وايت",
    145
   ],
   [
    "كراميل",
    145
   ],
   [
    "لوتس",
    145
   ],
   [
    "ميكس",
    205
   ],
   [
    "دارك",
    145
   ],
   [
    "وافل اوريو",
    null
   ],
   [
    "وافل فروت",
    null
   ],
   [
    "وافل ويتش",
    null
   ]
  ]
 },
 {
  "id": "dessert",
  "name": "حلويات",
  "img": null,
  "items": [
   [
    "سان سيباستيان",
    150
   ],
   [
    "اميركان كوكيز",
    150
   ],
   [
    "سينابون",
    140
   ],
   [
    "ريد فيلفيد",
    145
   ],
   [
    "روشيه بندق",
    150
   ],
   [
    "هاني كيك",
    150
   ],
   [
    "فادج كيك",
    145
   ],
   [
    "براونز كوكيز",
    160
   ],
   [
    "دانلش فروت",
    160
   ],
   [
    "تشيز كيك",
    150
   ],
   [
    "مولتن كيك",
    150
   ],
   [
    "فانيليا كيك",
    150
   ],
   [
    "كوكيز تارت",
    120
   ],
   [
    "تراميسو",
    120
   ],
   [
    "مولتن ميجا",
    120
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
  "id": "breakfast",
  "name": "إفطار",
  "img": null,
  "items": [
   [
    "توست جبن",
    140
   ],
   [
    "توست تونه",
    200
   ],
   [
    "كرواسون ميكس",
    145
   ],
   [
    "حلو و حادق",
    145
   ]
  ]
 },
 {
  "id": "hot",
  "name": "المشروبات الساخنة",
  "img": null,
  "items": [
   [
    "شاي",
    55
   ],
   [
    "شاي اخضر",
    55
   ],
   [
    "شاي نعناع",
    55
   ],
   [
    "شاي اخضر نعناع",
    55
   ],
   [
    "شاي قرنفل",
    55
   ],
   [
    "خمسينه",
    55
   ],
   [
    "كشري",
    55
   ],
   [
    "شاي نكهات مانجا",
    60
   ],
   [
    "شاي نكهات فانيليا",
    60
   ],
   [
    "شاي نكهات فراوله",
    60
   ],
   [
    "شاي نكهات خوخ",
    60
   ],
   [
    "شاي نكهات تفاح",
    60
   ],
   [
    "شاي كرك فرد",
    60
   ],
   [
    "شاي كرك فردين",
    120
   ],
   [
    "شاي كرك 3 افراد",
    180
   ],
   [
    "شاي كرك 4 افراد",
    240
   ],
   [
    "شاي كرك 5 افراد",
    240
   ],
   [
    "شاي كرك 6 افراد",
    360
   ],
   [
    "شاي براد فرد",
    60
   ],
   [
    "شاي براد فردين",
    120
   ],
   [
    "شاي براد 3 افراد",
    180
   ],
   [
    "شاي براد 4 افراد",
    240
   ],
   [
    "شاي براد 5 افراد",
    300
   ],
   [
    "شاي براد 6 افراد",
    360
   ],
   [
    "ابل سيدر",
    80
   ],
   [
    "قهوه تركي فاتح",
    70
   ],
   [
    "قهوه تركي وسط",
    70
   ],
   [
    "قهوه تركي غامق",
    70
   ],
   [
    "قهوه تركي محوج فاتح",
    70
   ],
   [
    "قهوه تركي محوج وسط",
    70
   ],
   [
    "قهوه تركي محوج غامق",
    70
   ],
   [
    "قهوه عميد فاتح",
    90
   ],
   [
    "قهوه عميد وسط",
    90
   ],
   [
    "قهوه عميد غامق",
    90
   ],
   [
    "قهوه عميد محوج فاتح",
    90
   ],
   [
    "قهوه عميد محوج وسط",
    90
   ],
   [
    "قهوه عميد محوج غامق",
    90
   ],
   [
    "فرنساوي كلاسيك",
    90
   ],
   [
    "فرنساوي بندق",
    90
   ],
   [
    "كابتشينو",
    105
   ],
   [
    "نسكافيه",
    85
   ],
   [
    "فلات وايت",
    105
   ],
   [
    "ميكاتو سنجل",
    90
   ],
   [
    "ميكاتو دبل",
    110
   ],
   [
    "هامر هد",
    145
   ],
   [
    "توليفه",
    90
   ],
   [
    "قرفه بلبن",
    85
   ],
   [
    "حمص",
    100
   ],
   [
    "بليله",
    150
   ],
   [
    "شاي روسي",
    75
   ],
   [
    "قهوه جينسيك",
    95
   ],
   [
    "قهوه عربي",
    75
   ],
   [
    "شاي بريك فاست",
    25
   ],
   [
    "شاي فروت",
    35
   ],
   [
    "هوت سيدار",
    50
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
   ],
   [
    "ديبو",
    50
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
  "id": "iced",
  "name": "المشروبات الباردة",
  "img": null,
  "items": [
   [
    "ايس لاتيه",
    125
   ],
   [
    "ايس اسبانيش",
    175
   ],
   [
    "ايس موكا",
    145
   ],
   [
    "ايس ميكاتو كراميل",
    145
   ],
   [
    "V60",
    145
   ],
   [
    "افوجاتو",
    110
   ],
   [
    "لاتيه كراميل",
    125
   ],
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
   ],
   [
    "ايس سولتد كراميل",
    100
   ],
   [
    "ايس كريم بروليه",
    120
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
  "id": "milk",
  "name": "الميك والفرابيه",
  "img": null,
  "items": [
   [
    "ميلك فانيليا",
    125
   ],
   [
    "ميلك شوكلات",
    125
   ],
   [
    "ميلك فراوله",
    125
   ],
   [
    "ميلك مانجا",
    125
   ],
   [
    "ميلك توت",
    125
   ],
   [
    "ميلك اوريو",
    135
   ],
   [
    "ميلك كندر",
    145
   ],
   [
    "ميلك نوتس",
    145
   ],
   [
    "ميلك بيستاشيو",
    185
   ],
   [
    "ميلك نوتيلا",
    185
   ],
   [
    "ميلك كراميل",
    185
   ],
   [
    "ميلك مكسرات",
    200
   ],
   [
    "ميلك ليمون نعناع",
    120
   ],
   [
    "ميلك تشيز",
    145
   ],
   [
    "ميلك فرابيه",
    125
   ],
   [
    "ميلك موز شوكلت",
    135
   ],
   [
    "فرابتشينو",
    135
   ],
   [
    "سحلب",
    135
   ],
   [
    "سحلب اسبيشيال",
    150
   ]
  ]
 },
 {
  "id": "cocktail",
  "name": "الكوكتيلات",
  "img": null,
  "items": [
   [
    "افوكادو",
    145
   ],
   [
    "افوكادو مكسرات",
    185
   ],
   [
    "ماريتو",
    175
   ],
   [
    "نيتو",
    175
   ],
   [
    "فلوريدا",
    175
   ],
   [
    "باور اب",
    180
   ],
   [
    "كنج فروت",
    185
   ],
   [
    "بوس",
    185
   ],
   [
    "موز حليب",
    145
   ],
   [
    "جوافه حليب",
    145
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
  "id": "shake",
  "name": "ميلك شيك",
  "img": null,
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
  "id": "extra",
  "name": "إضافات",
  "img": null,
  "items": [
   [
    "ويب كريم / صوص مارشميلو / ميجا بوبا",
    null
   ]
  ]
 }
];

/* one photo per item, keyed by section + name, from the same shoot */
const PHOTOS = {
  "fresh|ليمون نعناع":"img/g-juice-lemon-mint.webp",
  "fresh|كيوي":"img/d-juice-kiwi.webp",
  "fresh|فراولة":"img/d-juice-strawberry.webp",
  "fresh|برتقال":"img/d-juice-orange.webp",
  "fresh|ليمون":"img/d-juice-lemon.webp",
  "fresh|مانجا":"img/d-juice-mango.webp",
  "fresh|افوكادو":"img/d-juice-avocado.webp",
  "fresh|افوكادو مكسرات":"img/d-juice-avocado-nuts.webp",
  "soda|موهيتو":"img/d-mojito.webp",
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
  "soft|بيبسي":"img/d-cola.webp",
  "soft|مياه":"img/d-water.webp",
  "soft|بيبسي فري":"img/d-pepsi-diet.webp",
  "soft|في كولا":"img/d-cola-red.webp",
  "soft|في كولا فري":"img/d-cola-zero.webp",
  "soft|رد بول فري":"img/d-energy.webp",
  "soft|رد بول توت":"img/d-energy.webp",
  "soft|رد بول وايت":"img/d-energy.webp",
  "waffle|وايت":"img/g-waffle-white.webp",
  "waffle|كراميل":"img/g-waffle-caramel.webp",
  "waffle|لوتس":"img/g-waffle-lotus.webp",
  "waffle|وافل اوريو":"img/d-waffle-oreo.webp",
  "waffle|وافل فروت":"img/d-waffle-fruit.webp",
  "waffle|وافل ويتش":"img/d-waffle-sandwich.webp",
  "dessert|اميركان كوكيز":"img/g-dessert-american-cookie.webp",
  "dessert|روشيه بندق":"img/d-rocher.webp",
  "dessert|هاني كيك":"img/d-honey-cake.webp",
  "dessert|براونز كوكيز":"img/g-dessert-cookie-brownie.webp",
  "dessert|تشيز كيك":"img/r-cheesecake.webp",
  "dessert|مولتن كيك":"img/d-molten.webp",
  "dessert|كوكيز تارت":"img/d-cookie-tart.webp",
  "dessert|تراميسو":"img/d-tiramisu.webp",
  "dessert|مولتن ميجا":"img/d-molten.webp",
  "dessert|موسي جلاكسي":"img/d-galaxy-mousse.webp",
  "dessert|دراجون بولز":"img/d-dragon-balls.webp",
  "dessert|كرواسان":"img/d-croissant.webp",
  "dessert|كرواسان باستري":"img/d-croissant-pastry.webp",
  "hot|شاي":"img/g-tea-plain.webp",
  "hot|شاي كرك فرد":"img/d-tea-karak.webp",
  "hot|شاي كرك فردين":"img/d-tea-karak.webp",
  "hot|شاي كرك 3 افراد":"img/d-tea-karak.webp",
  "hot|شاي كرك 4 افراد":"img/d-tea-karak.webp",
  "hot|شاي كرك 5 افراد":"img/d-tea-karak.webp",
  "hot|شاي كرك 6 افراد":"img/d-tea-karak.webp",
  "hot|قهوه تركي فاتح":"img/d-turkish.webp",
  "hot|قهوه تركي وسط":"img/d-turkish.webp",
  "hot|قهوه تركي غامق":"img/d-turkish.webp",
  "hot|قهوه تركي محوج فاتح":"img/d-turkish-spiced.webp",
  "hot|قهوه تركي محوج وسط":"img/d-turkish-spiced.webp",
  "hot|قهوه تركي محوج غامق":"img/d-turkish-spiced.webp",
  "hot|قهوه عميد غامق":"img/g-coffee-amide.webp",
  "hot|فرنساوي كلاسيك":"img/d-french.webp",
  "hot|فرنساوي بندق":"img/d-french.webp",
  "hot|كابتشينو":"img/d-cappuccino.webp",
  "hot|نسكافيه":"img/d-nescafe.webp",
  "hot|فلات وايت":"img/d-flatwhite.webp",
  "hot|قرفه بلبن":"img/g-coffee-cinnamon-milk.webp",
  "hot|شاي بريك فاست":"img/d-tea-black.webp",
  "hot|شاي فروت":"img/d-tea-fruit.webp",
  "hot|هوت سيدار":"img/d-hot-cider.webp",
  "hot|قرفه":"img/d-french.webp",
  "hot|نيوتيلا":"img/d-french-nutella.webp",
  "hot|لوتس":"img/d-french-lotus.webp",
  "hot|ديبو":"img/d-piccolo.webp",
  "hot|كروتادو":"img/d-cortado.webp",
  "hot|لاتيه":"img/d-latte.webp",
  "hot|سولتد كراميل":"img/d-salted-caramel.webp",
  "hot|وايت دراك موكا":"img/d-white-mocha.webp",
  "hot|اسبانش":"img/d-spanish-latte.webp",
  "hot|امريكان":"img/d-americano.webp",
  "hot|اسبرسو افوكادو":"img/d-espresso-avocado.webp",
  "hot|ماتشا":"img/d-matcha-hot.webp",
  "iced|ايس لاتيه":"img/d-iced-latte.webp",
  "iced|ايس موكا":"img/d-iced-mocha.webp",
  "iced|ايس ميكاتو كراميل":"img/d-iced-caramel-macchiato.webp",
  "iced|V60":"img/d-v60.webp",
  "iced|لاتيه كراميل":"img/g-iced-latte-caramel.webp",
  "iced|V60 كولومبي":"img/d-v60.webp",
  "iced|V60 اربيكا":"img/d-v60.webp",
  "iced|V60 رواندي":"img/d-v60.webp",
  "iced|كولد كوفي":"img/d-coldbrew.webp",
  "iced|ايس سولتد كراميل":"img/d-iced-salted-caramel.webp",
  "iced|ايس كريم بروليه":"img/d-iced-creme-brulee.webp",
  "iced|ايس امريكان":"img/d-iced-americano.webp",
  "iced|ايس لاتيه ميجا":"img/d-iced-latte-mega.webp",
  "iced|ايس لاتيه بوبا":"img/d-iced-boba-latte.webp",
  "iced|ماتشا":"img/d-iced-matcha.webp",
  "milk|ميلك فراوله":"img/g-milk-strawberry.webp",
  "milk|ميلك مانجا":"img/d-shake-mango.webp",
  "milk|ميلك اوريو":"img/d-shake-oreo.webp",
  "milk|ميلك تشيز":"img/d-shake-cheesecake.webp",
  "cocktail|افوكادو":"img/d-juice-avocado.webp",
  "cocktail|افوكادو مكسرات":"img/d-juice-avocado-nuts.webp",
  "choco|هوت شوكلت دارك":"img/d-hotchoc-dark.webp",
  "choco|هوت شوكلت اوريو":"img/d-hotchoc-oreo.webp",
  "choco|هوت شوكلت وايت كراميل":"img/d-hotchoc-white.webp",
  "choco|هوت شوكلت مارشيملو":"img/d-hotchoc-cream.webp",
  "choco|هوت شوكلت ويب كريم":"img/d-hotchoc-cream.webp",
  "choco|هوت شوكلت لوتس":"img/d-hotchoc-lotus.webp",
  "choco|هوت شوكلت مالتيزر":"img/d-hotchoc-malteser.webp",
  "choco|هوت شوكلت ترامسيو":"img/d-hotchoc-tiramisu.webp",
  "frappe|فرابيه موكا":"img/d-frappe-mocha.webp",
  "frappe|فرابيه كوفي":"img/d-frappe-coffee.webp",
  "frappe|فرابيه وايت موكا":"img/d-frappe-white-mocha.webp",
  "frappe|فرابيه كراميل":"img/d-frappe-caramel.webp",
  "frappe|فرابيه تشيز كيك":"img/d-frappe-cheesecake.webp",
  "frappe|فرابيه كوفي كريمي":"img/d-frappe-coffee.webp",
  "frappe|فرابيه كوكيز":"img/d-frappe-cookies.webp",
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
  "extra|ويب كريم / صوص مارشميلو / ميجا بوبا":"img/d-whipped.webp",
  "shisha|شيشه ايمي":"img/d-shisha.webp",
  "shisha|شيشه تيبول":"img/d-shisha.webp",
  "fresh|برقوق":"img/g-juice-plum.webp",
  "fresh|رمان":"img/g-juice-pomegranate.webp",
  "fresh|خوخ":"img/g-juice-peach.webp",
  "fresh|بطيخ":"img/g-juice-watermelon.webp",
  "fresh|جوافة":"img/g-juice-guava.webp",
  "soda|صن شاين":"img/g-soda-sunshine.webp",
  "soda|ترايدنت":"img/g-soda-tropical.webp",
  "soda|ريد كلاود":"img/g-soda-redcloud.webp",
  "soda|بلو فاير":"img/g-soda-bluefire.webp",
  "soda|ميكس بيري":"img/g-soda-mixberry.webp",
  "soda|ميكس ريدبول":"img/g-soda-mix-energy.webp",
  "soft|ريدبول":"img/d-energy.webp",
  "soft|ميراندا":"img/g-soft-miranda.webp",
  "soft|شويبس":"img/g-soft-schweppes.webp",
  "soft|سفن":"img/g-soft-seven.webp",
  "soft|فيروز":"img/g-soft-fayrouz.webp",
  "soft|بيريل":"img/g-soft-perrier.webp",
  "waffle|نوتيلا":"img/r-waffle-nutella.webp",
  "waffle|كندر":"img/d-waffle-kinder.webp",
  "waffle|بلوبيري":"img/g-waffle-blueberry.webp",
  "waffle|فستق":"img/d-waffle-pistachio.webp",
  "waffle|ميكس":"img/d-waffle-mega.webp",
  "waffle|دارك":"img/g-waffle-dark.webp",
  "dessert|سان سيباستيان":"img/d-san-sebastian.webp",
  "dessert|سينابون":"img/g-dessert-setabon.webp",
  "dessert|ريد فيلفيد":"img/g-dessert-redvelvet.webp",
  "dessert|فادج كيك":"img/g-dessert-fudge.webp",
  "dessert|دانلش فروت":"img/g-dessert-donut-fruit.webp",
  "dessert|فانيليا كيك":"img/g-dessert-vanilla.webp",
  "breakfast|توست جبن":"img/g-toast-cheese.webp",
  "breakfast|توست تونه":"img/g-toast-tuna.webp",
  "breakfast|كرواسون ميكس":"img/d-croissant-mix.webp",
  "breakfast|حلو و حادق":"img/g-breakfast-sweet-savory.webp",
  "hot|شاي اخضر":"img/g-tea-green.webp",
  "hot|شاي نعناع":"img/g-tea-mint.webp",
  "hot|شاي اخضر نعناع":"img/g-tea-green-mint.webp",
  "hot|شاي قرنفل":"img/g-tea-clove.webp",
  "hot|خمسينه":"img/g-tea-small.webp",
  "hot|كشري":"img/g-tea-koshary.webp",
  "hot|شاي نكهات مانجا":"img/g-tea-flavor-mango.webp",
  "hot|شاي نكهات فانيليا":"img/g-tea-flavor-vanilla.webp",
  "hot|شاي نكهات فراوله":"img/g-tea-flavor-strawberry.webp",
  "hot|شاي نكهات خوخ":"img/g-tea-flavor-peach.webp",
  "hot|شاي نكهات تفاح":"img/g-tea-flavor-apple.webp",
  "hot|شاي براد فرد":"img/g-tea-pot.webp",
  "hot|شاي براد فردين":"img/g-tea-pot.webp",
  "hot|شاي براد 3 افراد":"img/g-tea-pot.webp",
  "hot|شاي براد 4 افراد":"img/g-tea-pot.webp",
  "hot|شاي براد 5 افراد":"img/g-tea-pot.webp",
  "hot|شاي براد 6 افراد":"img/g-tea-pot.webp",
  "hot|ابل سيدر":"img/d-cider.webp",
  "hot|قهوه عميد فاتح":"img/g-coffee-amide.webp",
  "hot|قهوه عميد وسط":"img/g-coffee-amide.webp",
  "hot|قهوه عميد محوج فاتح":"img/g-coffee-amide-spiced.webp",
  "hot|قهوه عميد محوج وسط":"img/g-coffee-amide-spiced.webp",
  "hot|قهوه عميد محوج غامق":"img/g-coffee-amide-spiced.webp",
  "hot|ميكاتو سنجل":"img/g-macchiato-single.webp",
  "hot|ميكاتو دبل":"img/g-macchiato-double.webp",
  "hot|هامر هد":"img/g-coffee-hammerhead.webp",
  "hot|توليفه":"img/g-coffee-tawleefa.webp",
  "hot|حمص":"img/g-coffee-hummus.webp",
  "hot|بليله":"img/g-tea-baleela.webp",
  "hot|شاي روسي":"img/g-tea-russian.webp",
  "hot|قهوه جينسيك":"img/g-coffee-ginseng.webp",
  "hot|قهوه عربي":"img/g-coffee-arabic.webp",
  "iced|ايس اسبانيش":"img/d-iced-spanish.webp",
  "iced|افوجاتو":"img/g-affogato.webp",
  "milk|ميلك فانيليا":"img/g-milk-vanilla.webp",
  "milk|ميلك شوكلات":"img/g-milk-chocolate.webp",
  "milk|ميلك توت":"img/g-milk-berry.webp",
  "milk|ميلك كندر":"img/d-shake-kinder.webp",
  "milk|ميلك نوتس":"img/g-milk-nuts.webp",
  "milk|ميلك بيستاشيو":"img/d-shake-pistachio.webp",
  "milk|ميلك نوتيلا":"img/d-shake-nutella.webp",
  "milk|ميلك كراميل":"img/g-milk-caramel.webp",
  "milk|ميلك مكسرات":"img/d-shake-cashew.webp",
  "milk|ميلك ليمون نعناع":"img/g-milk-lemon-mint.webp",
  "milk|ميلك فرابيه":"img/g-milk-frappe.webp",
  "milk|ميلك موز شوكلت":"img/g-milk-banana-chocolate.webp",
  "milk|فرابتشينو":"img/g-frappuccino.webp",
  "milk|سحلب":"img/g-sahlab.webp",
  "milk|سحلب اسبيشيال":"img/g-sahlab-special.webp",
  "cocktail|ماريتو":"img/g-cocktail-marito.webp",
  "cocktail|نيتو":"img/g-cocktail-nito.webp",
  "cocktail|فلوريدا":"img/g-cocktail-florida.webp",
  "cocktail|باور اب":"img/g-cocktail-powerup.webp",
  "cocktail|كنج فروت":"img/g-cocktail-kingfruit.webp",
  "cocktail|بوس":"img/g-cocktail-boss.webp",
  "cocktail|موز حليب":"img/g-cocktail-banana-milk.webp",
  "cocktail|جوافه حليب":"img/g-cocktail-guava-milk.webp",
};


const FEATURED = [
  { sec:'espresso', img:'img/d-cappuccino.webp',   title:'القهوة',   sub:'هوت اسبرسو وفلتر' },
  { sec:'iced',     img:'img/d-iced-latte.webp',   title:'آيس كوفي', sub:'ساقعة وثقيلة' },
  { sec:'dessert',  img:'img/d-cheesecake.webp',   title:'الحلويات', sub:'تشيز كيك، براونيز، تراميسو' },
  { sec:'shake',    img:'img/d-shake-mango.webp',  title:'ميلك شيك', sub:'فرابيه وشيك' }
];

const money = n => n + ' ج.م';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $ = (s, r = document) => r.querySelector(s);

function api(fn, body) {
  return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    cache: 'no-store',
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.ok ? r.json() : Promise.reject(r.status));
}
/* المنيو من السيرفر: 3 محاولات قبل ما نرجع لنسخة قديمة */
function readMenu(tries) {
  const n = (tries === undefined ? 3 : tries);
  return api('menu_read', {}).catch(e => {
    if (n > 1) return new Promise(res => setTimeout(res, 900)).then(() => readMenu(n - 1));
    throw e;
  });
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

  menu.forEach((sec, i) => {
    const items = (sec.items || []).map(it => normItem(it, sec.id));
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

    sectionsEl.appendChild(el);

    const tile = document.createElement('a');
    tile.href = '#sec-' + sec.id;
    tile.className = 'tile';
    tile.dataset.target = 'sec-' + sec.id;
    tile.innerHTML = '<span class="tnm">' + esc(sec.name) + '</span>' +
      '<span class="tct">' + items.length + ' صنف</span>';
    railEl.appendChild(tile);

  });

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

/* ---------- item viewer (photo larger, no cart) ---------- */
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

/* Arabic-insensitive text normaliser: alef forms, ة/ه, ى/ي, tashkeel, tatweel */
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

/* ---------- section rail: arrows ---------- */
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
  /* tap once moves one screen; holding keeps moving */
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
    entries.forEach(e => {
      if (e.isIntersecting) {
        queueSync();
      }
    });
  }, { rootMargin: '-56px 0px -68% 0px' });
  document.querySelectorAll('.sec').forEach(s => secObserver.observe(s));
}

/* one source of truth: the section under the top of the viewport */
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
syncTabs();


/* ---------- place settings (editable from the owner panel) ---------- */
const CFG = {
  ig: 'https://www.instagram.com/myano.cafe/',
  fb: '',
  tt: '',
  banner: '',
  phone: '01001223343',
  open: '08:00',
  close: '03:00',
  map: 'https://www.google.com/maps/place/MYANO+cafe/@31.4369981,31.676366,17z',
  embed: 'https://maps.google.com/maps?q=31.4369981,31.676366&z=17&hl=ar&output=embed',
  review: 'https://www.google.com/maps/place/MYANO+cafe/@31.4369981,31.676366,17z',
  reviews: []
};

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
const HERO_DEFAULT = 'img/hero-warm2.webp';
function applyBanner(c) {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const src = (c && c.banner) ? c.banner : HERO_DEFAULT;
  hero.querySelectorAll('.hero-media img').forEach(i => { if (i.getAttribute('src') !== src) i.src = src; });
  hero.classList.toggle('has-banner', !!(c && c.banner));
}
function renderPlace(c) {
  applyBanner(c);
  const ph = digitsOnly(c && c.phone) || '01001223343';
  const phShown = formatPhone(ph);
  const tel = '+20' + ph.replace(/^0+/, '');
  const setT = (id, v) => { const el = document.getElementById(id); if (el && v && el.textContent !== v) el.textContent = v; };
  setT('ph-facts', phShown);
  setT('ph-foot', phShown);
  const pv = document.getElementById('ph-visit');
  if (pv) { if (pv.textContent !== phShown) pv.textContent = phShown; if (pv.getAttribute('href') !== 'tel:' + tel) pv.setAttribute('href', 'tel:' + tel); }
  const hvLat = hoursText(c, true), hvAr = hoursText(c, false);
  if (hvLat) { setT('hr-facts', hvLat); setT('hr-visit', hvLat); }
  if (hvAr) setT('hr-place', hvAr);
  const o = parseHM(c && c.open), cl = parseHM(c && c.close);
  if (o && cl) setT('hr-hero', 'من ' + hourLabel(o.h, o.mi, false) + ' لحد ' + hourLabel(cl.h, cl.mi, false));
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
  const gl = $('#rev-google'); if (gl && (c.review || c.map)) gl.href = c.review || c.map;
  const vr = $('#visit-review'); if (vr && (c.review || c.map)) vr.href = c.review || c.map;
}
renderPlace(CFG);

/* ---------- reviews (stored in the database, moderated from the panel) ---------- */
const VISITOR = (() => {
  try {
    let v = localStorage.getItem('myano-visitor');
    if (!v) { v = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('myano-visitor', v); }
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
    g.innerHTML = '<p class="rev-empty">لسه مفيش تقييمات — كن أول واحد يقول رأيه في MYANO.</p>';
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

function loadReviews() {
  return api('review_list', {}).then(r => {
    const list = Array.isArray(r) ? r : (r && r.reviews) || [];
    renderReviews(list);
  }).catch(() => { renderReviews([]); });
}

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
    const btn = $('#rev-send');
    btn.disabled = true; msg.textContent = 'بننشر تقييمك…';
    api('review_add', { p_name: name, p_body: body, p_stars: revStars, p_visitor: VISITOR })
      .then(r => {
        btn.disabled = false;
        if (r && r.ok) {
          $('#rev-body').value = '';
          msg.textContent = 'شكرًا! تقييمك بقى على الموقع.';
          loadReviews();
        } else {
          const code = (r && r.error) || 'body';
          msg.textContent = REV_ERR[code] || 'مش عارفين ننشر التقييم دلوقتي، جرّب تاني.';
          msg.classList.add('bad');
        }
      })
      .catch(() => { btn.disabled = false; msg.textContent = 'النت واقع شوية — جرّب تاني.'; msg.classList.add('bad'); });
  });
  loadReviews();
}

/* ---------- boot ---------- */
buildMenu(DEFAULT_MENU);
onScroll();

readMenu(3).then(d => {
  if (d && d.sections && d.sections.length) {
    buildMenu(d.sections);
  }
  if (d && d.cfg) { Object.assign(CFG, d.cfg); renderPlace(CFG); }
  try { localStorage.setItem('myano-menu-cache', JSON.stringify(d)); } catch (e) {}
}).catch(() => {
  // server unreachable: use the last copy this visitor saw, then the repo snapshot, then the built-in copy
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem('myano-menu-cache') || 'null'); } catch (e) {}
  if (cached && cached.sections && cached.sections.length) {
    buildMenu(cached.sections);
    if (cached.cfg) { Object.assign(CFG, cached.cfg); renderPlace(CFG); }
    return;
  }
  fetch('menu-snapshot.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(snap => {
      if (snap && snap.sections && snap.sections.length) {
        buildMenu(snap.sections);
        if (snap.cfg) { Object.assign(CFG, snap.cfg); renderPlace(CFG); }
      }
    })
    .catch(() => {});
});
