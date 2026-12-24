/* الرابية بلس — cart + interactions */
(function () {
  'use strict';

  const WA_NUMBER = '97439989041';
  const WA_BASE = 'https://wa.me/' + WA_NUMBER;
  const GREETING = 'السلام عليكم، جاي من موقع الرابية بلس وأبغى أستفسر.';

  const WEIGHTS = ['250 جم', '500 جم', '1 كجم'];

  const PRODUCTS = [
    { id: 'pistachio',  name: 'فستق حلبي',            cat: 'nuts',   catLabel: 'مكسرات',      note: 'فستق بقشرة، يُوزن أمامك',            type: 'weight', photo: 'p-pistachio.jpg' },
    { id: 'almond',     name: 'لوز',                   cat: 'nuts',   catLabel: 'مكسرات',      note: 'لوز بالوزن',                          type: 'weight', photo: 'p-almond.jpg' },
    { id: 'walnut',     name: 'جوز',                   cat: 'nuts',   catLabel: 'مكسرات',      note: 'جوز بالوزن',                          type: 'weight', photo: 'p-walnut.jpg' },
    { id: 'mixed',      name: 'مكسرات مشكلة',          cat: 'nuts',   catLabel: 'مكسرات',      note: 'خلطة منوعة من رف المحل',              type: 'weight', photo: 'p-mixed.jpg' },
    { id: 'dried',      name: 'فواكه مجففة مشكلة',     cat: 'dried',  catLabel: 'مجففات',      note: 'تشكيلة مجففات بالوزن',                type: 'weight', photo: 'p-dried.jpg' },
    { id: 'sweets',     name: 'حلويات مستوردة',        cat: 'sweets', catLabel: 'حلويات',      note: 'حلويات بالوزن من رف المحل',           type: 'weight', photo: 'p-sweets.jpg' },
    { id: 'choco',      name: 'شوكولاتة',              cat: 'choco',  catLabel: 'شوكولاتة',    note: 'قطع وعلب شوكولاتة',                   type: 'pack', unit: 'علبة', photo: 'p-choco.jpg' },
    { id: 'giftbox',    name: 'علبة هدايا شوكولاتة',   cat: 'choco',  catLabel: 'شوكولاتة',    note: 'علبة جاهزة بشريطة، للمناسبات',        type: 'pack', unit: 'علبة', photo: 'p-giftbox.jpg' },
    { id: 'mastic',     name: 'علك مستكة',             cat: 'gum',    catLabel: 'علك ومستكة',  note: 'مستكة مستوردة، علب صغيرة',            type: 'pack', unit: 'علبة', photo: 'p-mastic.jpg' },
    { id: 'gum',        name: 'علك بنكهات',            cat: 'gum',    catLabel: 'علك ومستكة',  note: 'علك بأنواع ونكهات مختلفة',            type: 'pack', unit: 'علبة', photo: 'p-gum.jpg' },
    { id: 'energy',     name: 'مشروبات طاقة',          cat: 'drinks', catLabel: 'مشروبات', note: 'باردة من الثلاجة',                  type: 'pack', unit: 'علبة', photo: 'p-energy.jpg' }
  ];


  const ICONS = {
    nuts:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8c4.6 0 8.2 3.5 8.2 8 0 5-3.7 9.4-8.2 9.4S3.8 15.8 3.8 10.8c0-4.5 3.6-8 8.2-8Z"/><path d="M12 3.4c-1.9 2.3-2.9 5.2-2.9 8.4 0 2.9.8 5.4 2.3 7.3"/><path d="M12 3.4c1.9 2.3 2.9 5.2 2.9 8.4 0 2.9-.8 5.4-2.3 7.3"/></svg>',
    dried:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/></svg>',
    choco:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"><rect x="4.2" y="4.2" width="15.6" height="15.6" rx="2.4"/><path d="M4.2 12h15.6M12 4.2v15.6"/></svg>',
    sweets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"><rect x="7.6" y="7.6" width="8.8" height="8.8" rx="3"/><path d="M7.6 9.6 3.6 6.6v10.8l4-3M16.4 9.6l4-3v10.8l-4-3"/></svg>',
    gum:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><circle cx="9.4" cy="9.4" r="4.2"/><circle cx="14.6" cy="14.6" r="4.2"/></svg>',
    drinks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M7.4 3.8h9.2l-1 16.4H8.4L7.4 3.8Z"/><path d="M7.9 8.6h8.2"/></svg>'
  };

  const state = {
    filter: 'all',
    chosen: {},      // productId -> option index
    cart: load()
  };

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem('rabeya-cart');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem('rabeya-cart', JSON.stringify(state.cart)); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const productById = id => PRODUCTS.find(p => p.id === id);
  const optionLabel = (p, idx) => p.type === 'weight' ? WEIGHTS[idx] : (p.unit || 'حبة');

  /* ---------- products ---------- */
  function renderProducts() {
    const list = $('#products');
    if (!list) return;
    const items = state.filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === state.filter);

    list.innerHTML = items.map(p => {
      const idx = state.chosen[p.id] || 0;
      const opts = p.type === 'weight'
        ? WEIGHTS.map((w, i) => `<button class="opt${i === idx ? ' is-on' : ''}" data-opt="${i}" data-pid="${p.id}" type="button">${w}</button>`).join('')
        : `<span class="product__unit">الوحدة: ${p.unit || 'حبة'}</span>`;
      const media = p.photo
        ? `<figure class="product__media"><img src="assets/${p.photo}" alt="${p.name} من الرابية بلس" width="720" height="900" loading="lazy"></figure>`
        : `<figure class="product__media product__media--plain"><span class="product__glyph" aria-hidden="true">${ICONS[p.cat] || ''}</span></figure>`;
      return `
        <li class="product">
          ${media}
          <div class="product__body">
            <div class="product__top">
              <h3 class="product__name">${p.name}</h3>
              <span class="product__cat">${p.catLabel}</span>
            </div>
            <p class="product__note">${p.note}</p>
            <div class="product__opts">${opts}</div>
            <div class="product__add">
              <button class="btn btn--line" type="button" data-add="${p.id}">أضف للسلة</button>
              <span class="product__price">السعر على واتساب</span>
            </div>
          </div>
        </li>`;
    }).join('');
  }

  /* ---------- cart ---------- */
  function cartKey(id, opt) { return id + '|' + opt; }

  function addToCart(id) {
    const p = productById(id);
    if (!p) return;
    const idx = p.type === 'weight' ? (state.chosen[id] || 0) : 0;
    const key = cartKey(id, idx);
    const line = state.cart.find(l => l.key === key);
    if (line) line.qty += 1;
    else state.cart.push({ key, id, opt: idx, qty: 1 });
    save(); renderCart(); pulseBadges();
    toast(`أضفنا ${p.name} — ${optionLabel(p, idx)}`);
  }

  function changeQty(key, delta) {
    const line = state.cart.find(l => l.key === key);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) state.cart = state.cart.filter(l => l.key !== key);
    save(); renderCart();
  }

  function clearCart() {
    state.cart = [];
    save(); renderCart();
    toast('فرّغنا السلة');
  }

  function renderCart() {
    const listEl = $('#cartList');
    const emptyEl = $('#cartEmpty');
    const clearBtn = $('[data-clear]');
    const sendBtn = $('#waSend');
    if (!listEl) return;

    listEl.innerHTML = state.cart.map(l => {
      const p = productById(l.id);
      if (!p) return '';
      return `
        <li class="cart__item">
          <div>
            <p class="cart__item-name">${p.name}</p>
            <p class="cart__item-meta">${optionLabel(p, l.opt)}</p>
          </div>
          <div class="stepper">
            <button type="button" data-qty="-1" data-key="${l.key}" aria-label="أنقص">−</button>
            <span>${l.qty}</span>
            <button type="button" data-qty="1" data-key="${l.key}" aria-label="زد">+</button>
          </div>
          <button type="button" class="cart__clear" data-remove="${l.key}" aria-label="احذف">حذف</button>
        </li>`;
    }).join('');

    const has = state.cart.length > 0;
    if (emptyEl) emptyEl.hidden = has;
    if (clearBtn) clearBtn.hidden = !has;
    if (sendBtn) {
      sendBtn.setAttribute('aria-disabled', has ? 'false' : 'true');
      sendBtn.href = has ? waCartLink() : '#order';
    }
    updateBadges();
  }

  function cartCount() {
    return state.cart.reduce((n, l) => n + l.qty, 0);
  }

  function updateBadges() {
    const n = cartCount();
    $$('[data-cart-count]').forEach(el => {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  function pulseBadges() {
    $$('[data-cart-count]').forEach(el => {
      el.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
        { duration: 380, easing: 'ease-out' }
      );
    });
  }

  function waCartLink() {
    const lines = state.cart.map(l => {
      const p = productById(l.id);
      if (!p) return '';
      const label = optionLabel(p, l.opt);
      const qty = l.qty > 1 ? ` ×${l.qty}` : '';
      return `• ${p.name} — ${label}${qty}`;
    }).filter(Boolean);
    const text = 'السلام عليكم، طلب من موقع الرابية بلس:\n' + lines.join('\n') + '\nوبانتظار تأكيد السعر والتوفر، شكراً.';
    return WA_BASE + '?text=' + encodeURIComponent(text);
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const opt = e.target.closest('[data-opt]');
    if (opt) {
      state.chosen[opt.dataset.pid] = Number(opt.dataset.opt);
      const card = opt.closest('.product');
      $$('.opt[data-opt]', card).forEach(b => b.classList.toggle('is-on', b === opt));
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) { addToCart(add.dataset.add); return; }

    const qty = e.target.closest('[data-qty]');
    if (qty) { changeQty(qty.dataset.key, Number(qty.dataset.qty)); return; }

    const rem = e.target.closest('[data-remove]');
    if (rem) {
      state.cart = state.cart.filter(l => l.key !== rem.dataset.remove);
      save(); renderCart(); return;
    }
    if (e.target.closest('[data-clear]')) { clearCart(); return; }

    const chip = e.target.closest('.chip');
    if (chip) {
      state.filter = chip.dataset.filter;
      $$('.chip').forEach(c => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderProducts();
      return;
    }
  });

  /* ---------- header state ---------- */
  const topbar = $('#topbar');
  const onScroll = () => {
    if (!topbar) return;
    topbar.classList.toggle('is-stuck', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || !els.length) {
      els.forEach(el => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.transitionDelay = Math.min(i * 60, 240) + 'ms';
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ---------- init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderCart();
    initReveal();

    // static render (screenshots / no-JS observers): reveal everything at once
    if (new URLSearchParams(location.search).has('static')) {
      document.documentElement.classList.add('no-motion');
      $$('.reveal').forEach(el => el.classList.add('is-in'));
      $$('img').forEach(i => { i.loading = 'eager'; });
    }

    const greet = WA_BASE + '?text=' + encodeURIComponent(GREETING);
    $$('[data-wa-link]').forEach(a => { a.href = greet; });

    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  });
})();
