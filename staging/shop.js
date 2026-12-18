/* =========================================================================
   KYLZ WEAR — Storefront pages: home, shop, product, wishlist, about, contact
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, tr, esc, money, icon, url, $, $$ } = K;
  const page = document.body.dataset.page;
  const root = () => document.getElementById('page');
  const catName = (id) => { const c = D.CATEGORIES.find((x) => x.id === id); return c ? L(c.en, c.ar) : id; };

  function revealOnScroll() {
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }) : null;
    $$('.fade-up').forEach((el) => io ? io.observe(el) : el.classList.add('in'));
  }

  /* ============================ HOME ============================ */
  function home() {
    const P = S.products.list();
    const latest = P.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
    const best = P.slice().sort((a, b) => b.sold - a.sold).slice(0, 8);
    const words = ['Heavyweight hoodies & tees', 'Printed in Amman', 'Design your own', 'Limited drops', 'Cash on delivery'];
    const wordsAr = ['هوديات وتيشيرتات ثقيلة', 'تُطبع في عمّان', 'صمّم قطعتك', 'إصدارات محدودة', 'الدفع عند الاستلام'];
    const ws = (K.isAr ? wordsAr : words).map((w) => `<span>${w}</span>`).join('');
    root().innerHTML = `
    <section class="hero"><div class="container hero-grid">
      <div class="fade-up">
        <span class="eyebrow">${L('KYLZ · Amman', 'KYLZ · عمّان')}</span>
        <h1>${L('Wear it <em>loud.</em><br>Or design<br>your own.', 'البسها <em>بجرأة.</em><br>أو صمّم<br>هوديك بنفسك.')}</h1>
        <p class="lead">${L(`Heavyweight streetwear made in Amman. Hoodies from ${money(S.typePrice('hoodie').base)}, tees from ${money(S.typePrice('tshirt').base)} — add stickers or design your own, front and back.`, `ستريت وير ثقيل مصنوع في عمّان. الهوديات من ${money(S.typePrice('hoodie').base)} والتيشيرتات من ${money(S.typePrice('tshirt').base)} — أضف ملصقات أو صمّم قطعتك أمام وخلف.`)}</p>
        <div class="hero-cta"><a href="${url('shop.html')}" class="btn btn-primary btn-lg">${L('Shop now', 'تسوّق الآن')} ${icon('chevron')}</a><a href="${url('custom-studio.html')}" class="btn btn-ghost btn-lg">${icon('sparkles')} ${L('Design your hoodie', 'صمّم هوديك')}</a></div>
        <div class="hero-stats"><div><b>${money(S.typePrice('hoodie').base)}</b><span>${L('Hoodies from', 'الهودي ابتداءً من')}</span></div><div><b>${money(S.typePrice('tshirt').base)}</b><span>${L('T-shirts from', 'التيشيرت ابتداءً من')}</span></div><div><b>1 ${L('pt / JOD', 'نقطة/دينار')}</b><span>${L('Loyalty on every piece', 'نقاط على كل قطعة')}</span></div></div>
      </div>
      <div class="hero-visual photo-stage fade-up"><div class="dots-bg"></div>
        ${(() => { const ph = P.filter((x) => x.images); const pk = (i, v) => ph[i % ph.length] ? K.productArt(ph[i % ph.length], null, v) : ''; return `<div class="hv hv-3">${pk(1, 'back')}</div><div class="hv hv-2">${pk(2, 'front')}</div><div class="hv hv-1">${pk(0, 'front')}</div>`; })()}
        <div class="hero-tag t1">${icon('cube')}<span>${L('Preview it in 3D before you order', 'شاهده ثلاثي الأبعاد قبل الطلب')}</span></div>
      </div></div></section>
    <div class="marquee" aria-hidden="true"><div class="marquee-track">${ws}${ws}${ws}${ws}</div></div>

    <section class="section"><div class="container">
      <div class="section-head fade-up"><div><span class="eyebrow">${L('Just landed', 'وصل حديثاً')}</span><h2>${L('New arrivals', 'أحدث المنتجات')}</h2></div><a class="link" href="${url('shop.html?sort=new')}">${L('View all', 'عرض الكل')} ${icon('chevron')}</a></div>
      <div class="products" data-grid="latest">${latest.map(K.productCard).join('')}</div></div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="section-head fade-up"><div><span class="eyebrow">${L('Browse', 'تصفّح')}</span><h2>${L('Shop by category', 'تسوّق حسب التصنيف')}</h2></div></div>
      <div class="cats">${D.CATEGORIES.map((c, i) => { const p = P.find((x) => x.category === c.id) || P[0]; const n = P.filter((x) => x.category === c.id).length;
        return `<a class="cat fade-up" href="${url('shop.html?cat=' + c.id)}"><div><h3>${L(c.en, c.ar)}</h3><span>${n} ${L('styles', 'تصاميم')}</span></div><div class="cat-art">${K.hoodieSVG({ color: p.colors[i % p.colors.length], print: p.print, zip: c.id === 'zip' })}</div></a>`; }).join('')}</div></div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="section-head fade-up"><div><span class="eyebrow">${L('Most loved', 'الأكثر طلباً')}</span><h2>${L('Best sellers', 'الأكثر مبيعاً')}</h2></div><a class="link" href="${url('shop.html?sort=best')}">${L('View all', 'عرض الكل')} ${icon('chevron')}</a></div>
      <div class="products" data-grid="best">${best.map(K.productCard).join('')}</div></div></section>

    <section class="section" style="padding-top:0"><div class="container promo">
      <div class="promo-card a fade-up"><div class="promo-art">${K.hoodieSVG({ color: 'black', print: { type: 'box', text: 'KYLZ' }, accent: '#FF5A1F' })}</div>
        <span class="eyebrow" style="color:inherit">${L('Make it yours', 'اجعلها لك')}</span><h3>${L('Add stickers to any hoodie or tee', 'أضف ملصقات لأي هودي أو تيشيرت')}</h3>
        <p>${L('Pick your add-ons on the product page — the price updates as you go.', 'اختر الإضافات من صفحة المنتج — والسعر يتحدث مباشرة.')}</p><div><a class="btn btn-light" href="${url('shop.html')}">${L('Shop now', 'تسوّق الآن')}</a></div></div>
      <div class="promo-card b fade-up"><div class="promo-art">${K.hoodieSVG({ color: 'ember', print: { type: 'custom', text: 'YOUR NAME' } })}</div>
        <span class="eyebrow">${L('Refer a friend', 'ادعُ صديقاً')}</span><h3>${L(`Give ${S.settings().pricing.newCustomerDiscount.pct}%, get ${S.settings().referral.referrerReward} JOD`, `أعطِ ${S.settings().pricing.newCustomerDiscount.pct}% واحصل على ${S.settings().referral.referrerReward} دينار`)}</h3>
        <p>${L('Friends get a first-order discount; you get wallet credit when their order is delivered.', 'أصدقاؤك يحصلون على خصم أول طلب، وأنت تحصل على رصيد عند توصيل طلبهم.')}</p><div><a class="btn" style="background:var(--bg);color:var(--text)" href="${url('referrals.html')}">${L('Get my code', 'احصل على كودي')}</a></div></div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="features fade-up">
        ${[['shield', 'Oversized, boxy fit', 'قصّة واسعة مربعة', 'Dropped shoulders, kangaroo pocket and ribbed cuffs — the KYLZ blank.', 'أكتاف منخفضة وجيب كنغر وأساور مضلّعة — قطعة KYLZ الأساسية.'],
           ['sparkles', 'Design studio', 'استوديو التصميم', 'Text, images, front and back — with a live 3D preview.', 'نصوص وصور وأمام وخلف — مع معاينة ثلاثية الأبعاد.'],
           ['truck', 'One delivery fee, all Jordan', 'رسوم توصيل موحدة لكل الأردن', 'The same fixed fee to every city. Pay cash on delivery.', 'نفس الرسوم لكل المدن. والدفع نقداً عند الاستلام.'],
           ['gift', 'Points on everything', 'نقاط على كل شيء', `${S.settings().loyalty.perJOD} point per JOD on hoodies and tees. ${S.settings().loyalty.redeemRate} points = 1 JOD off.`, `${S.settings().loyalty.perJOD} نقطة لكل دينار على الهوديات والتيشيرتات. كل ${S.settings().loyalty.redeemRate} نقاط = دينار خصم.`]]
          .map(([ic, en, ar, den, dar]) => `<div class="feature">${icon(ic)}<h4>${L(en, ar)}</h4><p>${L(den, dar)}</p></div>`).join('')}
      </div></div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="section-head fade-up"><div><span class="eyebrow">${L('Reviews', 'آراء العملاء')}</span><h2>${L('Worn across Jordan', 'يرتديها الناس في كل الأردن')}</h2></div><span class="badge badge-warn">${L('Sample reviews — replace with real ones', 'آراء تجريبية — استبدلها بآراء حقيقية')}</span></div>
      <div class="grid-3">${D.TESTIMONIALS.map((t) => `<figure class="quote fade-up" style="margin:0">${K.stars(t.rating)}<p>“${esc(L(t.en, t.ar))}”</p><footer><b>${esc(t.name)}</b><span>${esc(t.city)} · ${L('Verified buyer', 'مشترٍ موثّق')}</span></footer></figure>`).join('')}</div></div></section>

    <section class="section" style="padding-top:0"><div class="container"><div class="newsletter fade-up">
      <div><span class="eyebrow">${L('Newsletter', 'النشرة البريدية')}</span><h2>${L('Hear about drops before they sell out.', 'اعرف بالإصدارات قبل أن تنفد.')}</h2><p class="muted">${L('One email per drop. No spam.', 'رسالة واحدة لكل إصدار. بدون إزعاج.')}</p></div>
      <form data-newsletter><input class="input" type="email" required placeholder="${L('Your email address', 'بريدك الإلكتروني')}" aria-label="email"><button class="btn btn-primary btn-lg">${L('Subscribe', 'اشترك')}</button></form>
    </div></div></section>`;
    $$('[data-grid]').forEach(K.bindProductCards);
    revealOnScroll();
  }

  /* ============================ SHOP ============================ */
  function shop() {
    const q0 = K.qs('q') || '';
    const st = { types: K.qs('type') ? [K.qs('type')] : [], cats: K.qs('cat') ? [K.qs('cat')] : [], colors: [], sizes: [], min: '', max: '', inStock: false, q: q0, sort: K.qs('sort') || 'featured' };
    const price = (p) => S.products.price(p);
    const P = S.products.list();
    const allColors = [...new Set(P.flatMap((p) => p.colors))];
    root().innerHTML = `
      <div class="page-head"><div class="container"><div class="crumbs"><a href="${url('index.html')}">${L('Home', 'الرئيسية')}</a><span>/</span><span>${L('Shop', 'المتجر')}</span></div>
      <h1>${L('The collection', 'المجموعة')}</h1><p class="muted">${L('KYLZ designs and the blank to make your own. Add stickers to any piece.', 'تصاميم KYLZ والقطعة السادة لتصمم بنفسك. أضف ملصقات لأي قطعة.')}</p></div></div>
      <div class="container shop-layout">
        <aside class="filters" id="filters" aria-label="${L('Filters', 'الفلاتر')}">
          <div class="row between"><h3 style="margin:0">${L('Filters', 'الفلاتر')}</h3><button class="icon-btn filter-toggle" data-close-filters aria-label="close">${icon('x')}</button></div>
          <div><h4>${L('Search', 'بحث')}</h4><input class="input" data-f="q" value="${esc(q0)}" placeholder="${L('Name, colour…', 'الاسم، اللون…')}"></div>
          <div><h4>${L('Product type', 'نوع المنتج')}</h4><div class="filter-list">${D.PRODUCT_TYPES.filter((t) => P.some((p) => p.productType === t.id)).map((t) => `<label><span><input type="checkbox" data-ptype="${t.id}" ${st.types.includes(t.id) ? 'checked' : ''}>${L(t.en, t.ar)}</span><small>${P.filter((p) => p.productType === t.id).length}</small></label>`).join('')}</div></div>
          <div><h4>${L('Category', 'التصنيف')}</h4><div class="filter-list">${D.CATEGORIES.map((c) => `<label><span><input type="checkbox" data-cat="${c.id}" ${st.cats.includes(c.id) ? 'checked' : ''}>${L(c.en, c.ar)}</span><small>${P.filter((p) => p.category === c.id).length}</small></label>`).join('')}</div></div>
          <div><h4>${L('Colour', 'اللون')}</h4><div class="swatches">${allColors.map((c) => `<button class="sw lg" data-color="${c}" style="--c:${S.colorById(c).hex}" title="${esc(K.colorName(c))}" aria-label="${esc(K.colorName(c))}"></button>`).join('')}</div></div>
          <div><h4>${L('Size', 'المقاس')}</h4><div class="chips">${D.SIZES.map((z) => `<button class="chip" data-size="${z}">${z}</button>`).join('')}</div></div>
          <div><h4>${L('Price (JOD)', 'السعر (دينار)')}</h4><div class="price-range"><input class="input" type="number" min="0" data-f="min" placeholder="${L('Min', 'من')}"><span class="muted">—</span><input class="input" type="number" min="0" data-f="max" placeholder="${L('Max', 'إلى')}"></div></div>
          <label class="check"><input type="checkbox" data-f="inStock"> ${L('In stock only', 'المتوفر فقط')}</label>
          <button class="btn btn-ghost btn-sm" data-clear>${L('Clear all filters', 'مسح كل الفلاتر')}</button>
        </aside>
        <div>
          <div class="toolbar"><div class="row"><button class="btn btn-ghost btn-sm filter-toggle" data-open-filters>${icon('filter')} ${L('Filters', 'الفلاتر')}</button><span class="muted" data-count></span></div>
            <select class="select" data-sort aria-label="${L('Sort', 'ترتيب')}">
              <option value="featured">${L('Featured', 'مميز')}</option><option value="new">${L('Newest', 'الأحدث')}</option><option value="best">${L('Best selling', 'الأكثر مبيعاً')}</option>
              <option value="price-asc">${L('Price: low to high', 'السعر: من الأقل')}</option><option value="price-desc">${L('Price: high to low', 'السعر: من الأعلى')}</option></select></div>
          <div class="active-filters" data-active></div>
          <div class="products" data-grid>${K.skeleton(8)}</div>
        </div></div>`;
    const grid = $('[data-grid]'); K.bindProductCards(grid);
    $('[data-sort]').value = st.sort;
    const filters = $('#filters');
    let backdrop;
    const openF = (o) => { filters.classList.toggle('open', o); if (o) { backdrop = document.createElement('div'); backdrop.className = 'filters-backdrop'; backdrop.onclick = () => openF(false); document.body.appendChild(backdrop); } else backdrop?.remove(); };
    function render() {
      let list = P.filter((p) => {
        if (st.types.length && !st.types.includes(p.productType)) return false;
        if (st.cats.length && !st.cats.includes(p.category)) return false;
        if (st.colors.length && !p.colors.some((c) => st.colors.includes(c))) return false;
        if (st.sizes.length && !st.sizes.some((z) => (p.stock[z] || 0) > 0)) return false;
        if (st.min !== '' && price(p) < +st.min) return false;
        if (st.max !== '' && price(p) > +st.max) return false;
        if (st.inStock && !S.products.inStock(p)) return false;
        if (st.q) { const hay = [p.name_en, p.name_ar, p.desc_en, p.category, ...p.colors, ...p.colors.map(K.colorName)].join(' ').toLowerCase(); if (!hay.includes(st.q.toLowerCase())) return false; }
        return true;
      });
      const sorters = { 'price-asc': (a, b) => price(a) - price(b), 'price-desc': (a, b) => price(b) - price(a), new: (a, b) => b.createdAt.localeCompare(a.createdAt), best: (a, b) => b.sold - a.sold, featured: (a, b) => (S.products.inStock(b) - S.products.inStock(a)) || (b.rating * b.reviews - a.rating * a.reviews) };
      list.sort(sorters[st.sort] || sorters.featured);
      $('[data-count]').textContent = `${list.length} ${L('products', 'منتج')}`;
      grid.innerHTML = list.length ? list.map(K.productCard).join('') : K.empty('search', L('Nothing matches these filters', 'لا توجد منتجات تطابق الفلاتر'), L('Try removing a filter, or design exactly what you want in the studio.', 'جرّب إزالة أحد الفلاتر، أو صمّم ما تريده في الاستوديو.'), `<div class="row" style="justify-content:center"><button class="btn btn-ghost" data-clear>${L('Clear filters', 'مسح الفلاتر')}</button><a class="btn btn-primary" href="${url('custom-studio.html')}">${L('Open studio', 'افتح الاستوديو')}</a></div>`);
      if (!list.length) grid.style.display = 'block'; else grid.style.display = '';
      const chips = [...st.types.map((t) => ['ptype', t, K.typeName(t)]), ...st.cats.map((c) => ['cat', c, catName(c)]), ...st.colors.map((c) => ['color', c, K.colorName(c)]), ...st.sizes.map((z) => ['size', z, z]), ...(st.min !== '' ? [['min', '', L('From ', 'من ') + st.min]] : []), ...(st.max !== '' ? [['max', '', L('To ', 'إلى ') + st.max]] : []), ...(st.inStock ? [['inStock', '', L('In stock', 'متوفر')]] : []), ...(st.q ? [['q', '', '“' + st.q + '”']] : [])];
      $('[data-active]').innerHTML = chips.map(([k, v, t]) => `<button class="chip on" data-rm="${k}" data-v="${esc(v)}">${esc(t)} ${icon('x')}</button>`).join('');
      $$('[data-color]').forEach((b) => b.classList.toggle('on', st.colors.includes(b.dataset.color)));
      $$('[data-size]', filters).forEach((b) => b.classList.toggle('on', st.sizes.includes(b.dataset.size)));
      $$('[data-cat]').forEach((b) => (b.checked = st.cats.includes(b.dataset.cat)));
      $$('[data-ptype]').forEach((b) => (b.checked = st.types.includes(b.dataset.ptype)));
    }
    const toggle = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); };
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-color]')) { toggle(st.colors, t.closest('[data-color]').dataset.color); render(); }
      else if (t.closest('[data-size]') && filters.contains(t)) { toggle(st.sizes, t.closest('[data-size]').dataset.size); render(); }
      else if (t.closest('[data-clear]')) { Object.assign(st, { types: [], cats: [], colors: [], sizes: [], min: '', max: '', inStock: false, q: '' }); $$('[data-f]').forEach((i) => (i.type === 'checkbox' ? (i.checked = false) : (i.value = ''))); render(); }
      else if (t.closest('[data-rm]')) { const b = t.closest('[data-rm]'); const k = b.dataset.rm; if (k === 'ptype') toggle(st.types, b.dataset.v); else if (k === 'cat') toggle(st.cats, b.dataset.v); else if (k === 'color') toggle(st.colors, b.dataset.v); else if (k === 'size') toggle(st.sizes, b.dataset.v); else { st[k] = k === 'inStock' ? false : ''; const inp = $(`[data-f="${k}"]`); if (inp) inp.type === 'checkbox' ? (inp.checked = false) : (inp.value = ''); } render(); }
      else if (t.closest('[data-open-filters]')) openF(true);
      else if (t.closest('[data-close-filters]')) openF(false);
    });
    filters.addEventListener('change', (e) => { if (e.target.dataset.ptype) { toggle(st.types, e.target.dataset.ptype); render(); } if (e.target.dataset.cat) { toggle(st.cats, e.target.dataset.cat); render(); } if (e.target.dataset.f === 'inStock') { st.inStock = e.target.checked; render(); } });
    filters.addEventListener('input', (e) => { const f = e.target.dataset.f; if (f && f !== 'inStock') { st[f] = e.target.value; render(); } });
    $('[data-sort]').addEventListener('change', (e) => { st.sort = e.target.value; render(); });
    setTimeout(render, 280); // brief loading state
  }

  /* ============================ PRODUCT ============================ */
  function product() {
    const p = S.products.get(K.qs('id')) || S.products.list()[0];
    if (!p) { root().innerHTML = `<div class="container section">${K.errorState(L('Product not found.', 'المنتج غير موجود.'))}</div>`; return; }
    document.title = tr(p, 'name') + ' — KYLZ WEAR';
    const sel = { color: K.qs('color') && p.colors.includes(K.qs('color')) ? K.qs('color') : p.colors[0], size: null, qty: 1, view: 'front', stickers: {} };
    const avail = S.stickers.available(p.productType, 'sticker');
    const reviews = [];
    const related = S.products.list().filter((x) => x.id !== p.id && (x.category === p.category || x.colors.some((c) => p.colors.includes(c)))).slice(0, 4);
    root().innerHTML = `
      <div class="container" style="padding-top:28px">
        <div class="crumbs" style="margin-bottom:22px"><a href="${url('index.html')}">${L('Home', 'الرئيسية')}</a><span>/</span><a href="${url('shop.html')}">${L('Shop', 'المتجر')}</a><span>/</span><a href="${url('shop.html?cat=' + p.category)}">${esc(catName(p.category))}</a><span>/</span><span>${esc(tr(p, 'name'))}</span></div>
        <div class="pdp">
          <div class="gallery"><div class="thumbs" data-thumbs></div><div class="main-art" data-main title="${L('Click to zoom', 'اضغط للتكبير')}"></div></div>
          <div class="pdp-info">
            <span class="eyebrow">${esc(catName(p.category))}</span>
            <h1>${esc(tr(p, 'name'))}</h1>
            ${p.reviews ? `<div class="row">${K.stars(p.rating)}<span class="muted small">${p.rating} · ${p.reviews} ${L('reviews', 'تقييم')}</span></div>` : ''}
            <div class="price lg" style="margin-top:14px" data-headprice></div>
            <p class="desc">${esc(tr(p, 'desc'))}</p>
            <label class="lbl">${L('Colour', 'اللون')}: <b data-cname></b></label>
            <div class="swatches">${p.colors.map((c) => `<button class="sw lg" data-c="${c}" style="--c:${S.colorById(c).hex}" aria-label="${esc(K.colorName(c))}"></button>`).join('')}</div>
            <div class="row between"><label class="lbl">${L('Size', 'المقاس')}</label><button class="link small" data-guide style="background:none;border:0">${icon('ruler')} ${L('Size guide', 'دليل المقاسات')}</button></div>
            <div class="sizes">${D.SIZES.map((z) => `<button class="size ${(p.stock[z] || 0) > 0 ? '' : 'na'}" data-z="${z}" ${(p.stock[z] || 0) > 0 ? '' : 'disabled'}>${z}</button>`).join('')}</div>
            <div data-stock class="stock-note"></div>
            <div class="sticker-pick"><div class="row between"><label class="lbl">${L('Add stickers (optional)', 'أضف ملصقات (اختياري)')}</label><span class="muted small">${avail.length ? L('Price per sticker shown', 'سعر كل ملصق ظاهر') : ''}</span></div>
              ${avail.length ? `<div class="stk-grid">${avail.map((x) => `<div class="stk" data-stk="${x.id}"><button class="stk-art" data-stk-toggle="${x.id}" aria-pressed="false" title="${esc(tr(x, 'name'))}">${K.stickerArt(x)}</button><div class="stk-meta"><b>${esc(tr(x, 'name'))}</b><span>+${money(x.price)}</span></div>
                ${x.allowQty !== false ? `<div class="qty sm"><button data-stk-m="${x.id}" aria-label="-">${icon('minus')}</button><input data-stk-q="${x.id}" type="number" min="0" max="${x.maxQty || 5}" value="0" aria-label="qty"><button data-stk-p="${x.id}" aria-label="+">${icon('plus')}</button></div>` : ''}</div>`).join('')}</div>`
                : `<p class="muted small" style="margin:6px 0 0">${L('No sticker add-ons are available for this product right now.', 'لا توجد ملصقات متاحة لهذا المنتج حالياً.')}</p>`}
            </div>
            <div class="price-box" data-breakdown></div>
            <p class="field-err" data-err></p>
            <div class="pdp-actions">
              <div class="qty"><button data-qm aria-label="-">${icon('minus')}</button><input data-q type="number" value="1" min="1" max="10" aria-label="${L('Quantity', 'الكمية')}"><button data-qp aria-label="+">${icon('plus')}</button></div>
              <button class="btn btn-primary btn-lg" data-add ${S.products.inStock(p) ? '' : 'disabled'}>${icon('bag')} ${S.products.inStock(p) ? L('Add to bag', 'أضف للسلة') : L('Sold out', 'نفدت الكمية')}</button>
              <button class="btn btn-ghost btn-lg ${K.wish.has(p.id) ? 'on' : ''}" data-wishbtn aria-label="${L('Wishlist', 'المفضلة')}">${icon('heart')}</button>
            </div>
            <div class="row" style="margin-top:10px"><button class="btn btn-light btn-block" data-buy ${S.products.inStock(p) ? '' : 'disabled'}>${L('Buy now', 'اشترِ الآن')}</button></div>
            <div class="row" style="margin-top:10px;gap:8px"><a class="btn btn-ghost btn-sm" data-customize href="#">${icon('sparkles')} ${L('Customise this colour in the studio', 'خصّص هذا اللون في الاستوديو')}</a><a class="btn btn-ghost btn-sm" data-3d href="#">${icon('cube')} ${L('View in 3D', 'عرض ثلاثي الأبعاد')}</a></div>
            <div class="perks"><div>${icon('truck')} ${L('One delivery fee across Jordan', 'رسوم توصيل موحدة لكل الأردن')}: ${K.feeText()}</div><div>${icon('wallet')} ${L('Cash on delivery', 'الدفع عند الاستلام')}</div><div data-earn>${icon('gift')}</div></div>
            <div class="acc" style="margin-top:26px">
              <details open><summary>${L('Details & fit', 'التفاصيل والقصّة')}</summary><p>${p.images ? L('Oversized boxy fit · Dropped shoulders · Kangaroo pocket · Ribbed cuffs and hem · Model photos show the black colourway.', 'قصّة واسعة مربعة · أكتاف منخفضة · جيب كنغر · أساور وحافة مضلّعة · الصور للون الأسود.') : p.productType === 'tshirt' ? L('240 GSM combed cotton · Boxy fit, dropped shoulder · Thick rib collar · Pre-shrunk', 'قطن ممشط 240 غرام · قصّة واسعة وأكتاف منخفضة · ياقة مضلّعة سميكة · معالج ضد الانكماش') : L('480 GSM 100% cotton fleece · Brushed interior · Boxy relaxed fit — size down for a regular fit · Double-layer hood · Ribbed cuffs and hem', 'قطن 100% بوزن 480 غرام · مبطّن من الداخل · قصّة واسعة — اختر مقاساً أصغر لقصّة عادية · قبعة مزدوجة · أساور وحافة مضلّعة')}</p></details>
              <details><summary>${L('Delivery & returns', 'التوصيل والإرجاع')}</summary><p>${L(`One fixed delivery fee for every city in Jordan (${K.feeText()}). Payment is cash on delivery. Custom pieces can't be returned unless faulty.`, `رسوم توصيل ثابتة لكل مدن الأردن (${K.feeText()}). الدفع نقداً عند الاستلام. القطع المخصصة لا تُرجع إلا في حال وجود عيب.`)}</p></details>
              <details><summary>${L('Care', 'العناية')}</summary><p>${L('Wash cold inside out · Do not tumble dry · Do not iron the print', 'اغسل بماء بارد على الوجه الداخلي · لا تستخدم المجفف · لا تكوِ الطباعة')}</p></details>
            </div>
          </div>
        </div>
        <section class="section"><div class="grid-2" style="align-items:start">
          <div><span class="eyebrow">${L('Reviews', 'التقييمات')}</span><h2 style="font-size:32px">${p.reviews ? p.rating + ' ' + L('out of 5', 'من 5') : L('No reviews yet', 'لا توجد تقييمات بعد')}</h2>${p.reviews ? K.stars(p.rating) : ''}<p class="muted" style="margin-top:8px">${L('Be the first to review this piece.', 'كن أول من يقيّم هذه القطعة.')}</p><button class="btn btn-ghost btn-sm" data-review>${icon('edit')} ${L('Write a review', 'اكتب تقييماً')}</button></div>
          <div data-reviews>${reviews.length ? '' : `<p class="muted">${L('Reviews from customers will appear here.', 'ستظهر هنا تقييمات العملاء.')}</p>`}${reviews.map((r) => `<div class="review"><div class="review-head"><b>${esc(r.n)}</b><span class="muted small">${K.date(r.d)}</span></div>${K.stars(r.r)}<p style="margin-top:8px">${esc(L(r.en, r.ar))}</p></div>`).join('')}</div>
        </div></section>
        ${related.length ? `<section class="section" style="padding-top:0"><div class="section-head"><h2>${L('You may also like', 'قد يعجبك أيضاً')}</h2></div><div class="products" data-grid>${related.map(K.productCard).join('')}</div></section>` : ''}
      </div>`;
    const main = $('[data-main]');
    function draw() {
      const views = [['front', L('Front', 'أمام')], ['back', L('Back', 'خلف')]];
      main.classList.toggle('photo', !!p.images);
      main.innerHTML = p.images ? K.productArt(p, sel.color, sel.view) : sel.view === 'back' ? K.hoodieSVG({ color: sel.color, view: 'back', garment: p.productType, print: p.category === 'limited' ? { type: 'stack', text: 'KYLZ' } : null }) : K.productArt(p, sel.color);
      $('[data-thumbs]').innerHTML = views.map(([v, t]) => `<button class="${sel.view === v ? 'on' : ''} ${p.images ? 'photo' : ''}" data-view="${v}" aria-label="${t}">${p.images ? K.productArt(p, sel.color, v) : v === 'back' ? K.hoodieSVG({ color: sel.color, view: 'back', garment: p.productType }) : K.productArt(p, sel.color)}</button>`).join('') + p.colors.filter((c) => c !== sel.color).slice(0, 2).map((c) => `<button data-c="${c}" aria-label="${esc(K.colorName(c))}">${K.productArt(p, c)}</button>`).join('');
      $('[data-cname]').textContent = K.colorName(sel.color);
      $$('.swatches [data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === sel.color));
      const sn = $('[data-stock]');
      if (!S.products.inStock(p)) { sn.className = 'stock-note out'; sn.innerHTML = icon('alert') + L('Sold out in all sizes', 'نفدت جميع المقاسات'); }
      else if (sel.size) { const n = p.stock[sel.size]; sn.className = 'stock-note ' + (n <= 3 ? 'low' : 'ok'); sn.innerHTML = icon(n <= 3 ? 'alert' : 'check') + (n <= 3 ? L(`Only ${n} left in ${sel.size}`, `بقي ${n} فقط من مقاس ${sel.size}`) : L('In stock — ships in 24h', 'متوفر — يُشحن خلال 24 ساعة')); }
      else { sn.className = 'stock-note muted'; sn.innerHTML = ''; }
      $('[data-customize]').href = url('custom-studio.html?color=' + sel.color);
      $('[data-3d]').href = url('3d-preview.html?color=' + sel.color + '&product=' + p.id);
      priceBox();
    }
    const chosen = () => Object.entries(sel.stickers).filter(([, q]) => q > 0).map(([id, qty]) => ({ id, qty }));
    function priceBox() { // price comes from the same engine checkout uses
      const it = S.priceItem({ type: 'product', productId: p.id, color: sel.color, size: sel.size || 'M', qty: getQty(), stickers: chosen() });
      $('[data-headprice]').innerHTML = `${money(it.unitPrice)}${it.productDiscount ? `<s>${money(it.basePrice + it.stickersPerUnit)}</s><span class="badge badge-accent">-${p.discountPct}%</span>` : ''}`;
      $('[data-breakdown]').innerHTML = `<div class="sum-row small"><span>${L('Base price', 'السعر الأساسي')} (${esc(K.typeName(p.productType))})</span><span>${money(it.basePrice)}</span></div>
        ${it.productDiscount ? `<div class="sum-row small disc"><span>${L('Product discount', 'خصم المنتج')} ${p.discountPct}%</span><span>−${money(it.productDiscount)}</span></div>` : ''}
        ${it.stickers.map((x) => `<div class="sum-row small"><span>${esc(tr(x, 'name'))}${x.qty > 1 ? ` × ${x.qty}` : ''}</span><span>+${money(x.total)}</span></div>`).join('')}
        <div class="sum-row"><b>${L('Price per piece', 'سعر القطعة')}</b><b>${money(it.unitPrice)}</b></div>
        ${getQty() > 1 ? `<div class="sum-row small"><span>× ${getQty()}</span><b>${money(it.lineTotal)}</b></div>` : ''}`;
      $('[data-earn]').innerHTML = `${icon('gift')} ${it.eligible ? L(`Earn ${Math.floor(it.lineTotal * S.settings().loyalty.perJOD)} points when delivered`, `اكسب ${Math.floor(it.lineTotal * S.settings().loyalty.perJOD)} نقطة عند التوصيل`) : L('Not part of the loyalty programme', 'غير مشمول ببرنامج النقاط')}`;
      avail.forEach((x) => { const q = sel.stickers[x.id] || 0; const el = $(`[data-stk="${x.id}"]`); el.classList.toggle('on', q > 0); el.querySelector('[data-stk-toggle]').setAttribute('aria-pressed', q > 0); const i = el.querySelector('[data-stk-q]'); if (i) i.value = q; });
    }
    const getQty = () => Math.max(1, Math.min(10, parseInt($('[data-q]').value, 10) || 1));
    draw();
    function add(go) {
      if (!sel.size) { $('[data-err]').textContent = L('Please choose a size.', 'يرجى اختيار المقاس.'); $('.sizes').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
      if (getQty() > (p.stock[sel.size] || 0)) { $('[data-err]').textContent = L('Not enough stock for that quantity.', 'الكمية المطلوبة غير متوفرة.'); return; }
      K.addProductToCart(p, sel.color, sel.size, getQty(), chosen());
      if (go) location.href = url('checkout.html');
    }
    root().addEventListener('click', (e) => {
      const t = e.target;
      const c = t.closest('[data-c]'); if (c && !c.closest('.pcard')) { sel.color = c.dataset.c; sel.view = 'front'; draw(); return; }
      const v = t.closest('[data-view]'); if (v) { sel.view = v.dataset.view; draw(); return; }
      const z = t.closest('[data-z]'); if (z) { sel.size = z.dataset.z; $$('[data-z]').forEach((b) => b.classList.toggle('on', b === z)); $('[data-err]').textContent = ''; draw(); return; }
      if (t.closest('[data-main]')) main.classList.toggle('zoom');
      if (t.closest('[data-qm]')) { $('[data-q]').value = Math.max(1, getQty() - 1); priceBox(); }
      if (t.closest('[data-qp]')) { $('[data-q]').value = Math.min(10, getQty() + 1); priceBox(); }
      const setStk = (id, q) => { const x = S.stickers.get(id); sel.stickers[id] = Math.max(0, Math.min(x.allowQty === false ? 1 : (x.maxQty || 5), q)); priceBox(); };
      const tg = t.closest('[data-stk-toggle]'); if (tg) return setStk(tg.dataset.stkToggle, (sel.stickers[tg.dataset.stkToggle] || 0) ? 0 : 1);
      const sm = t.closest('[data-stk-m]'); if (sm) return setStk(sm.dataset.stkM, (sel.stickers[sm.dataset.stkM] || 0) - 1);
      const sp = t.closest('[data-stk-p]'); if (sp) return setStk(sp.dataset.stkP, (sel.stickers[sp.dataset.stkP] || 0) + 1);
      if (t.closest('[data-add]')) add(false);
      if (t.closest('[data-buy]')) add(true);
      if (t.closest('[data-wishbtn]')) { const on = K.wish.toggle(p.id); t.closest('[data-wishbtn]').classList.toggle('on', on); K.toast(on ? L('Added to wishlist', 'أضيف للمفضلة') : L('Removed from wishlist', 'أزيل من المفضلة'), 'info'); }
      if (t.closest('[data-guide]')) sizeGuide();
      if (t.closest('[data-review]')) writeReview();
    });
    root().addEventListener('input', (e) => { if (e.target.matches('[data-q]')) priceBox(); if (e.target.matches('[data-stk-q]')) { const id = e.target.dataset.stkQ; const x = S.stickers.get(id); sel.stickers[id] = Math.max(0, Math.min(x.maxQty || 5, parseInt(e.target.value, 10) || 0)); priceBox(); } });
    const rg = $('[data-grid]'); if (rg) K.bindProductCards(rg);
    function writeReview() {
      const m = K.modal({ title: L('Write a review', 'اكتب تقييماً'), body: `<div class="stack"><label class="field"><span>${L('Rating', 'التقييم')}</span><select class="select" data-r>${[5, 4, 3, 2, 1].map((n) => `<option>${n}</option>`).join('')}</select></label><label class="field"><span>${L('Your review', 'تقييمك')}</span><textarea class="textarea" data-t required></textarea></label><p class="muted small">${L('Reviews are checked by the store before they appear.', 'تُراجع التقييمات من المتجر قبل نشرها.')}</p></div>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-send>${L('Post review', 'نشر')}</button>` });
      m.el.querySelector('[data-send]').onclick = () => { const txt = m.el.querySelector('[data-t]').value.trim(); if (!txt) { m.el.querySelector('[data-t]').classList.add('invalid'); return; } const u = S.auth.current(); const btn = m.el.querySelector('[data-send]'); btn.classList.add('is-loading');
        S.forms.contact({ name: u ? u.name : 'Customer', email: u ? u.email : '', phone: u ? u.phone : '', topic: 'Review: ' + p.id + ' (' + m.el.querySelector('[data-r]').value + '/5)', msg: txt })
          .then(() => { m.close(); K.toast(L('Thanks! Your review will appear once the store approves it.', 'شكراً! سيظهر تقييمك بعد موافقة المتجر.')); })
          .catch(() => { btn.classList.remove('is-loading'); K.toast(L('Could not send right now.', 'تعذّر الإرسال الآن.'), 'error'); }); };
    }
  }
  function sizeGuide() {
    const rows = [['XS', 54, 66, 58], ['S', 57, 68, 60], ['M', 60, 70, 62], ['L', 63, 72, 63], ['XL', 66, 74, 64], ['XXL', 69, 76, 65]];
    K.modal({ title: L('Size guide (cm)', 'دليل المقاسات (سم)'), size: 'md', body: `<div class="table-wrap"><table class="table"><thead><tr><th>${L('Size', 'المقاس')}</th><th class="num">${L('Chest (½)', 'الصدر (½)')}</th><th class="num">${L('Length', 'الطول')}</th><th class="num">${L('Sleeve', 'الكم')}</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${r[0]}</b></td><td class="num">${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td></tr>`).join('')}</tbody></table></div><p class="muted small" style="margin-top:12px">${L('Our fit is boxy. Between sizes? Take the smaller one for a regular fit.', 'قصّتنا واسعة. إذا كنت بين مقاسين اختر الأصغر لقصّة عادية.')}</p>` });
  }

  /* ============================ WISHLIST ============================ */
  function wishlist() {
    const draw = () => {
      const list = K.wish.get().map((id) => S.products.get(id)).filter(Boolean);
      root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">${L('Saved', 'المحفوظات')}</span><h1>${L('Wishlist', 'المفضلة')}</h1><p class="muted">${list.length} ${L('saved hoodies', 'هودي محفوظ')}</p></div></div>
        <div class="container">${list.length ? `<div class="products" data-grid>${list.map(K.productCard).join('')}</div>` : K.empty('heart', L('Your wishlist is empty', 'قائمة المفضلة فارغة'), L('Tap the heart on any hoodie to save it here.', 'اضغط على القلب في أي هودي لحفظه هنا.'), `<a class="btn btn-primary" href="${url('shop.html')}">${L('Browse hoodies', 'تصفّح الهوديات')}</a>`)}</div>`;
      const g = $('[data-grid]'); if (g) K.bindProductCards(g);
    };
    draw(); document.addEventListener('kylz:wish', () => setTimeout(draw, 250));
  }

  /* ============================ ABOUT ============================ */
  function about() {
    root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">${L('About', 'من نحن')}</span><h1>${L('Made in Amman.<br>Worn everywhere.', 'صُنع في عمّان.<br>يُلبس في كل مكان.')}</h1></div></div>
    <div class="container"><div class="grid-2" style="align-items:center;gap:56px">
      <div class="prose"><p>${L('KYLZ WEAR started with one idea: a hoodie heavy enough to feel premium, priced for people who actually wear them every day. No borrowed logos, no flashy gimmicks — just tough fabric, clean graphics and a fit that works.', 'بدأت KYLZ WEAR بفكرة واحدة: هودي ثقيل يشعرك بالفخامة، بسعر مناسب لمن يلبسه كل يوم. بدون شعارات مستعارة أو مبالغة — قماش قوي وتصاميم نظيفة وقصّة مريحة.')}</p>
      <p>${L('Every custom piece is printed and checked by hand in our Amman studio. You design it, we make it, and it ships to your door anywhere in Jordan.', 'كل قطعة مخصصة تُطبع وتُفحص يدوياً في مشغلنا في عمّان. أنت تصمم، ونحن نصنع، ويصلك أينما كنت في الأردن.')}</p>
      <div class="row" style="margin-top:20px"><a class="btn btn-primary" href="${url('shop.html')}">${L('Shop the collection', 'تسوّق المجموعة')}</a><a class="btn btn-ghost" href="${url('custom-studio.html')}">${L('Design your own', 'صمّم هوديك')}</a></div></div>
      <div class="hero-visual photo-stage" style="max-width:460px"><div class="dots-bg"></div><div class="hv hv-1">${S.products.get('kz-blank') ? K.productArt(S.products.get('kz-blank')) : K.hoodieSVG({ color: 'black' })}</div></div>
    </div>
    <section class="section"><div class="grid-3">${[['shield', 'Heavy, oversized blanks', 'قطع أساسية واسعة وثقيلة', 'One blank, cut boxy with dropped shoulders — the base for every KYLZ design.', 'قطعة أساسية واحدة بقصّة واسعة وأكتاف منخفضة — أساس كل تصاميم KYLZ.'], ['print', 'Premium print', 'طباعة فاخرة', 'Screen print, puff and embroidery — built to last the wash.', 'طباعة بالشاشة وبارزة وتطريز — تتحمل الغسيل.'], ['users', 'Made for here', 'مصمم لأجلنا', 'Designed for Amman winters and Aqaba nights.', 'مصمم لشتاء عمّان وليالي العقبة.']].map(([i, en, ar, den, dar]) => `<div class="card">${icon(i)}<h3 style="margin-top:14px">${L(en, ar)}</h3><p class="muted" style="margin:0">${L(den, dar)}</p></div>`).join('')}</div></section></div>`;
  }

  /* ============================ CONTACT ============================ */
  function contact() {
    const st = S.settings();
    root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">${L('Contact', 'تواصل معنا')}</span><h1>${L('Talk to us', 'تحدث معنا')}</h1><p class="muted">${L('Questions about sizing, bulk orders or a custom design? We reply within a day.', 'أسئلة عن المقاسات أو الطلبات بالجملة أو تصميم مخصص؟ نرد خلال يوم.')}</p></div></div>
    <div class="container"><div class="grid-2" style="align-items:start;gap:40px">
      <form class="card stack" data-contact novalidate>
        <div class="grid-2"><label class="field"><span>${L('Name', 'الاسم')}</span><input class="input" name="name" required></label><label class="field"><span>${L('Phone', 'رقم الهاتف')}</span><input class="input" name="phone" inputmode="tel" placeholder="07XXXXXXXX"></label></div>
        <label class="field"><span>${L('Email', 'البريد الإلكتروني')}</span><input class="input" name="email" type="email" required></label>
        <label class="field"><span>${L('Topic', 'الموضوع')}</span><select class="select" name="topic"><option>${L('Order question', 'استفسار عن طلب')}</option><option>${L('Bulk / team order', 'طلب جملة / فريق')}</option><option>${L('Custom design help', 'مساعدة في التصميم')}</option><option>${L('Other', 'أخرى')}</option></select></label>
        <label class="field"><span>${L('Message', 'الرسالة')}</span><textarea class="textarea" name="msg" required></textarea></label>
        <p class="field-err" data-err></p>
        <button class="btn btn-primary">${icon('send')} ${L('Send message', 'أرسل الرسالة')}</button>
      </form>
      <div class="stack">
        ${[['mail', L('Email', 'البريد'), st.email], ['phone', L('Phone / WhatsApp', 'الهاتف / واتساب'), st.phone], ['pin', L('Studio', 'المشغل'), L('Amman, Jordan (by appointment)', 'عمّان، الأردن (بموعد مسبق)')], ['clock', L('Hours', 'ساعات العمل'), L('Sat–Thu, 10:00–20:00', 'السبت–الخميس، 10:00–20:00')]].map(([i, k, v]) => `<div class="card row" style="gap:16px">${icon(i)}<div><div class="muted small">${k}</div><b>${esc(v)}</b></div></div>`).join('')}
        <div class="acc"><details><summary>${L('How long do custom hoodies take?', 'كم يستغرق تجهيز الهودي المخصص؟')}</summary><p>${L('3–5 working days to print, then 1–3 days for delivery.', '3–5 أيام عمل للطباعة، ثم 1–3 أيام للتوصيل.')}</p></details>
        <details><summary>${L('Do you do team or event orders?', 'هل تقبلون طلبات الفرق والفعاليات؟')}</summary><p>${L('Yes — design once in the studio and set the quantity. Message us for large runs.', 'نعم — صمّم مرة واحدة في الاستوديو وحدد الكمية. راسلنا للطلبات الكبيرة.')}</p></details>
        <details><summary>${L('How do I pay?', 'كيف أدفع؟')}</summary><p>${L('Cash on delivery only, anywhere in Jordan.', 'الدفع نقداً عند الاستلام فقط، في أي مكان في الأردن.')}</p></details></div>
      </div></div></div>`;
    $('[data-contact]').addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; let ok = true;
      ['name', 'email', 'msg'].forEach((n) => { const el = f[n]; const bad = !el.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(el.value)); el.classList.toggle('invalid', bad); if (bad) ok = false; });
      if (!ok) { $('[data-err]').textContent = L('Please fill in the highlighted fields.', 'يرجى تعبئة الحقول المحددة.'); return; }
      $('[data-err]').textContent = '';
      const btn = f.querySelector('button'); btn.classList.add('is-loading');
      S.forms.contact({ name: f.name.value, email: f.email.value, phone: f.phone.value, topic: f.topic.value, msg: f.msg.value }).then(() => { btn.classList.remove('is-loading'); f.reset(); K.toast(L('Message sent — we’ll reply within a day.', 'تم الإرسال — سنرد خلال يوم.')); }).catch(() => { btn.classList.remove('is-loading'); K.toast(L('Could not send right now. Call or WhatsApp us instead.', 'تعذّر الإرسال الآن. اتصل بنا أو راسلنا واتساب.'), 'error'); });
    });
  }

  K.ready(() => ({ home, shop, product, wishlist, about, contact }[page] || (() => {}))());
})();
