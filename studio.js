/* =========================================================================
   KYLZ WEAR — Custom Hoodie Studio (Fabric.js 5)
   Front + back sides, text, uploads, graphics, layers, undo/redo, print area,
   pricing, local save, PNG export, 3D hand-off and add-to-cart.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, esc, money, icon, url, $, $$ } = K;
  if (document.body.dataset.page !== 'studio') return;

  const W = 560, H = 616, SCALE = W / 400;                 // logical canvas size (hoodie art is 400×440)
  const SIDES = K.SIDES;                                     // front, back, left sleeve, right sleeve
  const SLEEVE = (side) => side === 'left' || side === 'right';
  const perSide = (fn) => Object.fromEntries(SIDES.map((x) => [x, fn(x)]));
  const areaRaw = (side) => K.printAreas(st.garment)[side];
  const area = (side) => { const a = areaRaw(side); return { left: a.x * SCALE, top: a.y * SCALE, width: a.w * SCALE, height: a.h * SCALE }; };
  const FONTS = ['Space Grotesk', 'Anton', 'Bebas Neue', 'Archivo Black', 'Permanent Marker', 'Rubik Mono One', 'Pacifico', 'Cairo', 'Reem Kufi', 'Changa'];
  const INKS = ['#F3F1EC', '#141414', '#FF5A1F', '#E8E2D4', '#FFD23F', '#3DDC97', '#4CC9F0', '#F72585', '#9B5DE5', '#C1121F'];
  const TEMPLATES = [
    { en: 'Arched varsity', ar: 'نص مقوّس', objs: [{ t: 'CLASS OF', s: 22, f: 'Bebas Neue', y: .25 }, { t: '2027', s: 72, f: 'Anton', y: .55, c: '#FF5A1F' }] },
    { en: 'Team name', ar: 'اسم فريق', objs: [{ t: 'AMMAN FC', s: 42, f: 'Archivo Black', y: .35 }, { t: 'EST. 2026', s: 18, f: 'Space Grotesk', y: .58, c: '#FF5A1F' }] },
    { en: 'Arabic statement', ar: 'عبارة عربية', objs: [{ t: 'على راسي', s: 54, f: 'Reem Kufi', y: .4 }, { t: '— KYLZ —', s: 16, f: 'Space Grotesk', y: .65 }] },
    { en: 'Minimal chest', ar: 'شعار صغير', objs: [{ t: 'kylz.', s: 26, f: 'Space Grotesk', y: .2, x: .75 }] }
  ];

  // ---------- state ----------
  const saved = (() => { try { return JSON.parse(S.storage.get('kylz_studio_v2') || 'null'); } catch (e) { return null; } })();
  const st = {
    side: 'front', garment: ['hoodie', 'tshirt'].includes(K.qs('type')) ? K.qs('type') : (saved?.garment || 'hoodie'), color: (K.qs('color') && D.COLORS.some((c) => c.id === K.qs('color'))) ? K.qs('color') : (saved?.color || 'black'),
    sides: Object.assign(perSide(() => null), saved?.sides || {}), size: saved?.size || 'M', qty: saved?.qty || 1, name: saved?.name || '',
    showArea: true, clip: true, hist: perSide(() => []), future: perSide(() => []), restoring: false, thumbs: perSide(() => null)
  };

  const root = document.getElementById('page');
  root.innerHTML = `
  <div class="studio">
    <div class="studio-top">
      <div class="row" style="gap:10px"><span class="eyebrow" style="margin:0">${L('Studio', 'الاستوديو')}</span><input class="studio-name" data-name value="${esc(st.name)}" placeholder="${L('Untitled design', 'تصميم بدون اسم')}" aria-label="${L('Design name', 'اسم التصميم')}"></div>
      <div class="tabs side-tabs" role="tablist">${SIDES.map((x) => `<button class="tab ${x === 'front' ? 'on' : ''}" data-side="${x}">${K.sideName(x)}</button>`).join('')}</div>
      <div class="row" style="gap:4px">
        <button class="icon-btn" data-undo title="${L('Undo', 'تراجع')} (Ctrl+Z)">${icon('undo')}</button><button class="icon-btn" data-redo title="${L('Redo', 'إعادة')} (Ctrl+Y)">${icon('redo')}</button>
        <button class="icon-btn" data-toggle-area title="${L('Show/hide print area', 'إظهار/إخفاء منطقة الطباعة')}">${icon('grid')}</button>
        <button class="icon-btn" data-reset title="${L('Reset design', 'إعادة ضبط التصميم')}">${icon('refresh')}</button>
        <button class="btn btn-ghost btn-sm" data-mydesigns>${icon('layers')}<span class="hide-sm">${L('My designs', 'تصاميمي')}</span></button>
        <button class="btn btn-ghost btn-sm" data-save>${icon('download')}<span class="hide-sm">${L('Save', 'حفظ')}</span></button>
        <button class="btn btn-ghost btn-sm" data-export>${icon('image')}<span class="hide-sm">PNG</span></button>
        <a class="btn btn-ghost btn-sm" data-3d href="${url('3d-preview.html?from=studio')}">${icon('cube')}<span class="hide-sm">3D</span></a>
      </div>
    </div>
    <div class="studio-body">
      <aside class="studio-tools">
        <div class="tool-tabs" role="tablist">
          ${[['product', 'palette', 'Hoodie', 'الهودي'], ['text', 'type', 'Text', 'نص'], ['image', 'image', 'Images', 'صور'], ['graphics', 'star', 'Graphics', 'رسومات'], ['layers', 'layers', 'Layers', 'الطبقات']].map(([k, ic, en, ar], i) => `<button class="tool-tab ${i === 0 ? 'on' : ''}" data-tool="${k}">${icon(ic)}<span>${L(en, ar)}</span></button>`).join('')}
        </div>
        <div class="tool-panel" data-panel="product">
          <h4>${L('Product', 'المنتج')}</h4>
          <div class="tabs" style="margin-bottom:16px">${D.PRODUCT_TYPES.map((t) => `<button class="tab" data-garment="${t.id}">${L(t.en, t.ar)} · ${money(S.typePrice(t.id).base)}</button>`).join('')}</div>
          <h4>${L('Colour', 'اللون')}</h4>
          <div class="swatches">${D.COLORS.map((c) => `<button class="sw lg" data-hcolor="${c.id}" style="--c:${c.hex}" title="${esc(L(c.en, c.ar))}" aria-label="${esc(L(c.en, c.ar))}"></button>`).join('')}</div>
          <p class="muted small" data-colorname></p>
          <h4>${L('Quick templates', 'قوالب سريعة')}</h4>
          <div class="tpl-grid">${TEMPLATES.map((t, i) => `<button class="tpl" data-tpl="${i}">${esc(L(t.en, t.ar))}</button>`).join('')}</div>
          <label class="check" style="margin-top:16px"><input type="checkbox" data-clip checked> ${L('Keep artwork inside print area', 'إبقاء التصميم داخل منطقة الطباعة')}</label>
          <div class="hint-box info" style="margin-top:14px">${icon('ruler')}<span>${L('Print area', 'منطقة الطباعة')}: <b data-areasize></b>. ${L('Anything outside the dashed box will not be printed.', 'أي شيء خارج المربع المنقط لن يُطبع.')}</span></div>
        </div>
        <div class="tool-panel hide" data-panel="text">
          <div data-gate="opt_text"></div>
          <button class="btn btn-primary btn-block" data-add-text>${icon('plus')} ${L('Add text', 'أضف نصاً')}</button>
          <div class="stack" style="margin-top:12px;gap:8px">
            <button class="btn btn-ghost btn-block" data-add-text="heading" style="font-family:Anton;font-size:20px">${L('ADD A HEADING', 'أضف عنواناً')}</button>
            <button class="btn btn-ghost btn-block" data-add-text="sub" style="font-family:'Space Grotesk'">${L('Add a subheading', 'أضف عنواناً فرعياً')}</button>
            <button class="btn btn-ghost btn-block" data-add-text="script" style="font-family:'Permanent Marker'">${L('Add script text', 'أضف نصاً بخط اليد')}</button>
          </div>
          <p class="muted small" style="margin-top:14px">${L('Double-click text on the hoodie to edit it. Arabic is supported.', 'اضغط مرتين على النص لتعديله. العربية مدعومة.')}</p>
        </div>
        <div class="tool-panel hide" data-panel="image">
          <div data-gate="opt_image"></div>
          <label class="upload-drop" data-drop>${icon('upload')}<b>${L('Upload an image', 'ارفع صورة')}</b><span class="muted small">PNG, JPG, SVG · ${L('max 8 MB', 'حتى 8 ميغابايت')}</span><input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" data-file hidden></label>
          <p class="muted small" style="margin-top:10px">${L('Tip: PNG with a transparent background prints best. Low-resolution images will be flagged.', 'نصيحة: صور PNG بخلفية شفافة تطبع أفضل. سيتم التنبيه للصور منخفضة الدقة.')}</p>
        </div>
        <div class="tool-panel hide" data-panel="graphics">
          <h4>${L('Stickers', 'الملصقات')}</h4><div data-gfx-list></div>
          <p class="muted small" style="margin-top:10px">${L('Each sticker adds its own price. Select one on the canvas to recolour it.', 'كل ملصق يضيف سعره الخاص. اختره على التصميم لتغيير لونه.')}</p>
        </div>
        <div class="tool-panel hide" data-panel="layers"><div data-layers></div></div>
      </aside>

      <main class="studio-stage" data-stage>
        <div class="canvas-wrap" data-wrap><canvas id="studio-canvas"></canvas></div>
        <div class="stage-hint muted small" data-hint>${icon('move')} ${L('Drag to move · corners to resize · top handle to rotate', 'اسحب للتحريك · الزوايا لتغيير الحجم · المقبض العلوي للتدوير')}</div>
      </main>

      <aside class="studio-side">
        <div class="card props" data-props></div>
        <div class="card order-box">
          <h3 style="margin:0 0 12px">${L('Your order', 'طلبك')}</h3>
          <label class="lbl">${L('Size', 'المقاس')}</label>
          <div class="sizes">${D.SIZES.map((z) => `<button class="size ${z === st.size ? 'on' : ''}" data-size="${z}">${z}</button>`).join('')}</div>
          <div class="row between" style="margin-top:12px"><label class="lbl">${L('Quantity', 'الكمية')}</label>
            <div class="qty"><button data-qm aria-label="-">${icon('minus')}</button><input type="number" data-qty value="${st.qty}" min="1" max="200" aria-label="${L('Quantity', 'الكمية')}"><button data-qp aria-label="+">${icon('plus')}</button></div></div>
          <div class="price-break" data-price></div><div data-price-err></div>
          <button class="btn btn-primary btn-block btn-lg" data-cart>${icon('bag')} ${L('Add to bag', 'أضف للسلة')}</button>
          <p class="muted small center" style="margin:10px 0 0">${L('Printed in Amman · Cash on delivery', 'يُطبع في عمّان · الدفع عند الاستلام')}</p>
        </div>
      </aside>
    </div>
  </div>`;

  if (!window.fabric) { root.innerHTML = `<div class="container section">${K.errorState(L('The design editor library could not be loaded.', 'تعذّر تحميل مكتبة المحرر.'))}</div>`; return; }

  // ---------- canvas ----------
  fabric.Object.prototype.set({ transparentCorners: false, cornerColor: '#F3F1EC', cornerStrokeColor: '#0B0B0C', borderColor: '#9A968E', cornerSize: 11, cornerStyle: 'circle', padding: 4, borderDashArray: [4, 3] });
  const canvas = new fabric.Canvas('studio-canvas', { width: W, height: H, preserveObjectStacking: true, backgroundColor: 'transparent', selection: true });
  const EXTRA = ['kyId', 'kyType', 'kySticker', 'lockMovementX', 'lockMovementY', 'lockScalingX', 'lockScalingY', 'lockRotation', 'kyLocked'];
  let guide;

  function fit() {
    const wrap = $('[data-wrap]'); const stage = $('[data-stage]');
    const avail = Math.min(stage.clientWidth - 24, (window.innerHeight - 225) * W / H, 760);
    const s = Math.max(0.45, avail / W);
    canvas.setDimensions({ width: W * s, height: H * s }); canvas.setZoom(s); wrap.style.width = W * s + 'px'; wrap.style.height = H * s + 'px';
    canvas.requestRenderAll();
  }
  const svgURL = (svg) => { // give the SVG explicit pixel dimensions (from its viewBox) so it loads at full size
    if (!/<svg[^>]*\swidth=/.test(svg)) { const vb = (svg.match(/viewBox="([\d.\s-]+)"/) || [])[1]; if (vb) { const [, , w, h] = vb.trim().split(/\s+/).map(Number); svg = svg.replace('<svg', `<svg width="${w * 3}" height="${h * 3}"`); } }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  function setBackground(cb) {
    $$('[data-garment]').forEach((b) => b.classList.toggle('on', b.dataset.garment === st.garment));
    const want = [st.color, st.side, st.garment].join('|'); setBackground.want = want;
    K.garmentImage(st.color, st.side, st.garment).then((src) => { if (setBackground.want !== want) return; fabric.Image.fromURL(src, (img) => { img.set({ scaleX: W / img.width, scaleY: H / img.height, left: 0, top: 0, originX: 'left', originY: 'top' }); canvas.setBackgroundImage(img, () => { canvas.requestRenderAll(); cb && cb(); }); }); });
    $$('[data-hcolor]').forEach((b) => b.classList.toggle('on', b.dataset.hcolor === st.color));
    $('[data-colorname]').textContent = K.colorName(st.color);
    $('[data-wrap]').style.setProperty('--glow', S.colorById(st.color).hex);
  }
  function addGuide() {
    if (guide) canvas.remove(guide);
    const a = area(st.side);
    guide = new fabric.Rect({ ...a, fill: 'rgba(255,255,255,0.03)', stroke: 'rgba(160,156,148,.95)', strokeDashArray: [7, 6], strokeWidth: 1.4, selectable: false, evented: false, excludeFromExport: true, kyGuide: true, visible: st.showArea, objectCaching: false });
    canvas.add(guide); guide.moveTo(0);
    const cm = Math.round(areaRaw(st.side).w / 400 * 64), ch = Math.round(areaRaw(st.side).h / 440 * 72);
    $('[data-areasize]').textContent = `${cm} × ${ch} cm`;
  }
  const clipFor = () => { const a = area(st.side); return new fabric.Rect({ ...a, absolutePositioned: true }); };
  const userObjects = () => canvas.getObjects().filter((o) => !o.kyGuide);
  const serialize = () => { const j = canvas.toJSON(EXTRA); delete j.backgroundImage; delete j.background; return j; };

  function pushHistory() {
    if (st.restoring) return;
    const h = st.hist[st.side]; const snap = JSON.stringify(serialize());
    if (h[h.length - 1] === snap) return;
    h.push(snap); if (h.length > 60) h.shift(); st.future[st.side] = [];
    st.sides[st.side] = JSON.parse(snap); persist(); updateUI();
  }
  function restore(json, cb) {
    st.restoring = true;
    canvas.loadFromJSON(json || { objects: [] }, () => {
      setBackground(); addGuide();
      userObjects().forEach((o) => { if (st.clip) o.clipPath = clipFor(); });
      st.restoring = false; canvas.requestRenderAll(); updateUI(); cb && cb();
    });
  }
  function undo() { const h = st.hist[st.side]; if (h.length < 2) return; st.future[st.side].push(h.pop()); const snap = h[h.length - 1]; st.sides[st.side] = JSON.parse(snap); restore(JSON.parse(snap)); persist(); }
  function redo() { const f = st.future[st.side]; if (!f.length) return; const snap = f.pop(); st.hist[st.side].push(snap); st.sides[st.side] = JSON.parse(snap); restore(JSON.parse(snap)); persist(); }

  let persistT;
  function persist() { clearTimeout(persistT); persistT = setTimeout(() => S.storage.set('kylz_studio_v2', JSON.stringify({ color: st.color, garment: st.garment, sides: st.sides, size: st.size, qty: st.qty, name: st.name, at: S.now() })), 250); }

  function switchSide(side) {
    if (side === st.side) return;
    st.thumbs[st.side] = previewData('jpeg');
    st.sides[st.side] = serialize();
    st.side = side;
    $$('[data-side]').forEach((b) => b.classList.toggle('on', b.dataset.side === side));
    restore(st.sides[side], () => { if (!st.hist[side].length) st.hist[side].push(JSON.stringify(serialize())); });
  }

  // ---------- availability (admin-priced options) ----------
  const sellable = (id) => S.stickers.sellable(S.stickers.get(id), st.garment);
  const optCount = (id) => { const c = selection(); const x = c.find((y) => y.id === id); return x ? x.qty : 0; };
  function gate(id, silent) {
    const s0 = S.stickers.get(id);
    if (!sellable(id)) { if (!silent) K.toast(L(`“${s0 ? s0.name_en : id}” isn’t available yet — the store hasn’t priced or enabled it.`, `"${s0 ? s0.name_ar : id}" غير متاح بعد — لم يحدد المتجر سعره أو يفعّله.`), 'error'); return false; }
    if (s0.allowQty !== false && optCount(id) >= (s0.maxQty || 99)) { if (!silent) K.toast(L(`Maximum ${s0.maxQty} × ${s0.name_en}.`, `الحد الأقصى ${s0.maxQty} × ${s0.name_ar}.`), 'error'); return false; }
    return true;
  }
  function renderGates() {
    $$('[data-gate]').forEach((el) => { const id = el.dataset.gate; const s0 = S.stickers.get(id);
      el.innerHTML = sellable(id) ? `<div class="hint-box info" style="margin-bottom:12px">${icon('tag')}<span>${esc(K.tr(s0, 'name'))}: +${money(s0.price)} ${L('each', 'لكل واحد')}</span></div>`
        : `<div class="hint-box" style="margin-bottom:12px">${icon('alert')}<span>${L('Not available yet — the store hasn’t set a price for this option.', 'غير متاح بعد — لم يحدد المتجر سعراً لهذا الخيار.')}</span></div>`; });
    $$('[data-add-text]').forEach((b) => (b.disabled = !sellable('opt_text')));
    $$('[data-tpl]').forEach((b) => (b.disabled = !sellable('opt_text')));
    const list = S.stickers.available(st.garment, 'sticker');
    $('[data-gfx-list]').innerHTML = list.length ? `<div class="gfx-grid">${list.map((x) => `<button class="gfx" data-sticker="${x.id}" title="${esc(K.tr(x, 'name'))} · +${money(x.price)}">${K.stickerArt(x)}<span class="gfx-price">+${money(x.price)}</span></button>`).join('')}</div>`
      : `<div class="hint-box">${icon('alert')}<span>${L('No stickers are available for this product yet. The store sets sticker prices in Admin → Stickers.', 'لا توجد ملصقات متاحة لهذا المنتج بعد. يحدد المتجر الأسعار من الإدارة ← الملصقات.')}</span></div>`;
    const bk = $('[data-side="back"]'); if (bk) bk.title = sellable('opt_back') ? '' : L('Back print isn’t available yet', 'الطباعة الخلفية غير متاحة بعد');
  }

  // ---------- adding objects ----------
  function place(obj, opts) {
    if (st.side === 'back' && !userObjects().length && !gate('opt_back')) return;
    const a = area(st.side);
    obj.set(Object.assign({ originX: 'center', originY: 'center', left: a.left + a.width / 2, top: a.top + a.height * (opts?.y ?? 0.4), kyId: S.uid('o') }, opts?.set || {}));
    if (opts?.x != null) obj.set({ left: a.left + a.width * opts.x });
    if (st.clip) obj.clipPath = clipFor();
    canvas.add(obj); canvas.setActiveObject(obj); canvas.requestRenderAll();
  }
  function ensureFont(f, cb) { if (document.fonts && document.fonts.load) document.fonts.load(`40px "${f}"`).then(() => cb(), () => cb()); else cb(); }
  function addText(kind, text, o) {
    if (!gate('opt_text')) return;
    const presets = { heading: { text: L('YOUR TEXT', 'نصّك هنا'), fontFamily: 'Anton', fontSize: 52 }, sub: { text: L('Subheading', 'عنوان فرعي'), fontFamily: 'Space Grotesk', fontSize: 26, fontWeight: 600 }, script: { text: L('Signature', 'توقيع'), fontFamily: 'Permanent Marker', fontSize: 36 } };
    const p = Object.assign({ text: K.isAr ? 'نصّك هنا' : 'YOUR TEXT', fontFamily: 'Space Grotesk', fontSize: 40, fontWeight: 700 }, presets[kind] || {}, o || {});
    const ink = p.fill || K.inkFor(S.colorById(st.color).hex);
    ensureFont(p.fontFamily, () => {
      const t = new fabric.IText(text || p.text, { fontFamily: p.fontFamily, fontSize: p.fontSize, fontWeight: p.fontWeight || 400, fill: ink, textAlign: 'center', kyType: 'text', charSpacing: 0 });
      const a = area(st.side);
      if (SLEEVE(st.side) && !o) { t.set({ angle: 90 }); if (t.width * t.scaleX > a.height * 0.85) t.scaleToWidth(a.height * 0.85); if (t.height * t.scaleY > a.width * 0.95) t.scaleToHeight(a.width * 0.95); }
      else if (t.width * t.scaleX > a.width) t.scaleToWidth(a.width * 0.92);
      place(t, { y: o?.y ?? (SLEEVE(st.side) ? 0.3 : undefined), x: o?.x });
    });
  }
  function addSticker(id) {
    if (!gate(id)) return; const x = S.stickers.get(id);
    if (x.image) { addImageURL(x.image, 'graphic', false, id); return; }
    addSVG(x.svg, 'graphic', id);
  }
  function addSVG(svg, type, stickerId) {
    fabric.loadSVGFromString(svg, (objs, opt) => {
      const g = fabric.util.groupSVGElements(objs, opt); g.set({ kyType: type || 'graphic', kySticker: stickerId || null });
      const a = area(st.side); g.scaleToWidth(Math.min(a.width * 0.55, 160));
      place(g);
    });
  }
  function addImageURL(src, type, warnLowRes, stickerId) {
    if (!stickerId && !gate('opt_image')) return;
    fabric.Image.fromURL(src, (img) => {
      if (!img || !img.width) { K.toast(L('That image could not be read.', 'تعذّرت قراءة الصورة.'), 'error'); return; }
      img.set({ kyType: stickerId ? 'graphic' : (type || 'image'), kySticker: stickerId || null });
      const a = area(st.side); img.scaleToWidth(Math.min(a.width * 0.8, img.width));
      if (img.getScaledHeight() > a.height * 0.9) img.scaleToHeight(a.height * 0.9);
      place(img);
      if (warnLowRes && img.width < 600) K.toast(L('Low resolution image — it may print blurry. 1500px+ wide is ideal.', 'صورة منخفضة الدقة — قد تُطبع غير واضحة. يفضّل عرض 1500 بكسل أو أكثر.'), 'info');
    }, { crossOrigin: 'anonymous' });
  }
  function handleFile(file) {
    if (!file || !gate('opt_image')) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) { K.toast(L('Please upload a PNG, JPG, WEBP or SVG.', 'يرجى رفع صورة PNG أو JPG أو WEBP أو SVG.'), 'error'); return; }
    if (file.size > 8 * 1024 * 1024) { K.toast(L('That file is larger than 8 MB.', 'حجم الملف أكبر من 8 ميغابايت.'), 'error'); return; }
    const r = new FileReader();
    r.onload = () => {
      if (file.type === 'image/svg+xml') { addImageURL(r.result, 'image', false); return; }
      // downscale very large images so the demo fits in LocalStorage
      const im = new Image(); im.onload = () => {
        const max = 1400; const sc = Math.min(1, max / Math.max(im.width, im.height));
        if (sc === 1 && file.size < 900 * 1024) return addImageURL(r.result, 'image', true);
        const c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const data = c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9);
        addImageURL(data, 'image', im.width < 600);
      }; im.src = r.result;
    };
    r.readAsDataURL(file);
  }

  // ---------- selection actions ----------
  const active = () => canvas.getActiveObject();
  function act(cmd) {
    const o = active(); if (!o && !['center'].includes(cmd)) return;
    switch (cmd) {
      case 'delete': canvas.getActiveObjects().forEach((x) => canvas.remove(x)); canvas.discardActiveObject(); break;
      case 'duplicate': if (!gate(o.kySticker || (o.type === 'i-text' ? 'opt_text' : 'opt_image'))) return; o.clone((c) => { c.set({ left: o.left + 18, top: o.top + 18, kyId: S.uid('o') }); if (st.clip) c.clipPath = clipFor(); canvas.add(c); canvas.setActiveObject(c); }, EXTRA); break;
      case 'forward': canvas.bringForward(o); break;
      case 'backward': if (canvas.getObjects().indexOf(o) > 1) canvas.sendBackwards(o); break;
      case 'front': canvas.bringToFront(o); break;
      case 'back': o.moveTo(1); break;
      case 'center': if (o) { const a = area(st.side); o.set({ left: a.left + a.width / 2 }); o.setCoords(); if (o.originX !== 'center') { o.set({ originX: 'center', left: a.left + a.width / 2 }); } } break;
      case 'flip': o.set('flipX', !o.flipX); break;
      case 'lock': { const l = !o.kyLocked; o.set({ kyLocked: l, lockMovementX: l, lockMovementY: l, lockScalingX: l, lockScalingY: l, lockRotation: l, hasControls: !l }); break; }
    }
    canvas.requestRenderAll(); pushHistory(); renderProps();
  }

  // ---------- properties panel ----------
  function renderProps() {
    const o = active(); const box = $('[data-props]');
    if (!o) { box.innerHTML = `<h3 style="margin:0 0 8px">${L('Properties', 'الخصائص')}</h3><p class="muted small" style="margin:0">${L('Select something on the hoodie to edit it, or add text and images from the left.', 'اختر عنصراً على الهودي لتعديله، أو أضف نصاً وصوراً من القائمة.')}</p>`; return; }
    const isText = o.type === 'i-text' || o.type === 'textbox';
    const isGfx = o.kyType === 'graphic';
    const fill = typeof o.fill === 'string' ? o.fill : '#F3F1EC';
    box.innerHTML = `<div class="row between" style="margin-bottom:12px"><h3 style="margin:0">${isText ? L('Text', 'النص') : isGfx ? L('Graphic', 'رسمة') : L('Image', 'صورة')}</h3><span class="muted small">${o.kyLocked ? '🔒 ' + L('Locked', 'مقفل') : ''}</span></div>
      ${isText ? `
        <label class="field"><span>${L('Text', 'النص')}</span><input class="input" data-p="text" value="${esc(o.text)}"></label>
        <label class="field"><span>${L('Font', 'الخط')}</span><select class="select" data-p="fontFamily">${FONTS.map((f) => `<option ${f === o.fontFamily ? 'selected' : ''} style="font-family:'${f}'">${f}</option>`).join('')}</select></label>
        <div class="grid-2" style="gap:10px"><label class="field"><span>${L('Size', 'الحجم')}</span><input class="input" type="number" min="8" max="200" data-p="fontSize" value="${Math.round(o.fontSize)}"></label>
        <label class="field"><span>${L('Spacing', 'التباعد')}</span><input class="input" type="number" min="-200" max="800" step="10" data-p="charSpacing" value="${o.charSpacing || 0}"></label></div>
        <div class="row" style="gap:6px;margin:4px 0">
          <button class="chip ${o.fontWeight >= 700 || o.fontWeight === 'bold' ? 'on' : ''}" data-toggle="bold"><b>B</b></button><button class="chip ${o.fontStyle === 'italic' ? 'on' : ''}" data-toggle="italic"><i>I</i></button><button class="chip ${o.underline ? 'on' : ''}" data-toggle="underline"><u>U</u></button>
          <button class="chip ${o.stroke ? 'on' : ''}" data-toggle="outline">${L('Outline', 'إطار')}</button><button class="chip ${o.shadow ? 'on' : ''}" data-toggle="shadow">${L('Shadow', 'ظل')}</button></div>` : ''}
      ${isText || isGfx ? `<label class="lbl">${L('Colour', 'اللون')}</label><div class="swatches" style="margin:6px 0 10px">${INKS.map((c) => `<button class="sw" style="--c:${c}" data-ink="${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-p="fill" value="${/^#([0-9a-f]{6})$/i.test(fill) ? fill : '#f3f1ec'}" style="width:28px;height:28px;padding:2px" aria-label="${L('Custom colour', 'لون مخصص')}"></div>` : ''}
      ${!isText && !isGfx ? `<div class="row" style="gap:6px;margin-bottom:10px"><button class="chip ${o.filters?.length ? 'on' : ''}" data-toggle="mono">${L('Black & white', 'أبيض وأسود')}</button></div>` : ''}
      <label class="field"><span>${L('Rotation', 'التدوير')} <b data-rotv>${Math.round(o.angle || 0)}°</b></span><input type="range" min="-180" max="180" data-p="angle" value="${Math.round(((o.angle || 0) + 180) % 360 - 180)}"></label>
      <label class="field"><span>${L('Opacity', 'الشفافية')}</span><input type="range" min="10" max="100" data-p="opacity" value="${Math.round((o.opacity ?? 1) * 100)}"></label>
      <div class="prop-actions">
        <button class="btn btn-ghost btn-xs" data-act="duplicate" title="Ctrl+D">${icon('copy')} ${L('Duplicate', 'نسخ')}</button>
        <button class="btn btn-ghost btn-xs" data-act="center">${icon('move')} ${L('Centre', 'توسيط')}</button>
        <button class="btn btn-ghost btn-xs" data-act="flip">${icon('flip')} ${L('Flip', 'قلب')}</button>
        <button class="btn btn-ghost btn-xs" data-act="forward">${icon('up')} ${L('Forward', 'للأمام')}</button>
        <button class="btn btn-ghost btn-xs" data-act="backward">${icon('down')} ${L('Backward', 'للخلف')}</button>
        <button class="btn btn-ghost btn-xs" data-act="front">${L('To front', 'للمقدمة')}</button>
        <button class="btn btn-ghost btn-xs" data-act="back">${L('To back', 'للخلفية')}</button>
        <button class="btn btn-ghost btn-xs" data-act="lock">${o.kyLocked ? L('Unlock', 'فك القفل') : L('Lock', 'قفل')}</button>
        <button class="btn btn-danger btn-xs" data-act="delete" title="Delete">${icon('trash')} ${L('Delete', 'حذف')}</button>
      </div>`;
  }
  function setProp(p, v) {
    const o = active(); if (!o) return;
    if (p === 'fontFamily') { ensureFont(v, () => { o.set('fontFamily', v); o.initDimensions && o.initDimensions(); canvas.requestRenderAll(); pushHistory(); }); return; }
    if (p === 'fill' && o.kyType === 'graphic' && o._objects) o._objects.forEach((x) => { if (x.fill && x.fill !== 'none') x.set('fill', v); if (x.stroke && x.stroke !== 'none') x.set('stroke', v); });
    else if (p === 'fill' && o.kyType === 'graphic') { if (o.fill && o.fill !== 'none') o.set('fill', v); if (o.stroke) o.set('stroke', v); }
    else if (p === 'opacity') o.set('opacity', v / 100);
    else if (p === 'angle') { o.rotate(+v); const rv = $('[data-rotv]'); if (rv) rv.textContent = v + '°'; }
    else if (['fontSize', 'charSpacing'].includes(p)) o.set(p, +v);
    else o.set(p, v);
    o.setCoords(); canvas.requestRenderAll();
  }

  // ---------- layers ----------
  function renderLayers() {
    const list = userObjects().slice().reverse();
    $('[data-layers]').innerHTML = list.length ? list.map((o) => `<div class="layer ${active() === o ? 'on' : ''}" data-layer="${o.kyId}">
      <span class="layer-ico">${icon(o.type === 'i-text' ? 'type' : o.kyType === 'graphic' ? 'star' : 'image')}</span>
      <span class="layer-name">${esc(o.type === 'i-text' ? o.text.slice(0, 22) : o.kyType === 'graphic' ? L('Graphic', 'رسمة') : L('Image', 'صورة'))}</span>
      <button class="icon-btn" data-lvis="${o.kyId}" title="${L('Show/hide', 'إظهار/إخفاء')}">${icon('eye')}</button>
      <button class="icon-btn" data-ldel="${o.kyId}" title="${L('Delete', 'حذف')}">${icon('trash')}</button></div>`).join('')
      : `<p class="muted small">${L('No layers on this side yet.', 'لا توجد طبقات على هذا الجانب بعد.')}</p>`;
  }

  // ---------- pricing (same engine as checkout: base + Σ sticker/option prices) ----------
  function selection() {
    const counts = {}; let back = false;
    SIDES.forEach((side) => {
      const objs = side === st.side ? userObjects().map((o) => ({ type: o.type, kyType: o.kyType, kySticker: o.kySticker })) : (st.sides[side]?.objects || []);
      if (objs.length && side === 'back') back = true;
      objs.forEach((o) => { const id = o.kySticker || (o.type === 'i-text' || o.type === 'textbox' ? 'opt_text' : 'opt_image'); counts[id] = (counts[id] || 0) + 1; });
    });
    if (back) counts.opt_back = 1;
    return Object.entries(counts).map(([id, qty]) => ({ id, qty }));
  }
  function priceCalc() {
    const it = S.priceItem({ type: 'custom', productType: st.garment, color: st.color, size: st.size, qty: st.qty, stickers: selection() });
    const sel = selection();
    const used = SIDES.filter((x) => (x === st.side ? userObjects().length : (st.sides[x]?.objects || []).length));
    return { it, sides: used.length ? used : ['front'], elements: sel.filter((x) => x.id !== 'opt_back').reduce((s0, x) => s0 + x.qty, 0) };
  }
  function renderPrice() {
    const { it } = priceCalc();
    $('[data-price]').innerHTML = `
      <div class="sum-row small"><span>${L('Base', 'السعر الأساسي')} (${esc(K.typeName(st.garment))})</span><span>${money(it.basePrice)}</span></div>
      ${it.stickers.map((x) => `<div class="sum-row small"><span>${esc(K.tr(x, 'name'))}${x.qty > 1 ? ' × ' + x.qty : ''}</span><span>+${money(x.total)}</span></div>`).join('')}
      <div class="sum-row"><b>${L('Price per piece', 'سعر القطعة')}</b><b>${money(it.unitPrice)}</b></div>
      <div class="sum-row total"><span>${L('Total', 'الإجمالي')} × ${st.qty}</span><span>${money(it.lineTotal)}</span></div>`;
    $('[data-price-err]').innerHTML = it.errors.length ? `<div class="hint-box" style="margin-bottom:10px">${icon('alert')}<span>${L('Not available — remove these elements to order:', 'غير متاح — احذف هذه العناصر لتتمكن من الطلب:')} ${it.errors.map((x) => esc(x.name)).join(', ')}</span></div>` : '';
  }

  function updateUI() {
    renderLayers(); renderPrice(); renderGates();
    $('[data-undo]').disabled = st.hist[st.side].length < 2; $('[data-redo]').disabled = !st.future[st.side].length;
    $('[data-hint]').style.visibility = userObjects().length ? 'hidden' : 'visible';
  }

  // ---------- exports ----------
  function previewData(fmt, mult) {
    const z = canvas.getZoom(); const g = guide?.visible; if (guide) guide.visible = false; canvas.discardActiveObject();
    canvas.renderAll();
    const d = canvas.toDataURL({ format: fmt || 'png', quality: 0.75, multiplier: (mult || 0.55) / z });
    if (guide) guide.visible = g; canvas.renderAll(); return d;
  }
  function printFile(side, mult) { // transparent PNG of the print area only (what production prints)
    const z = canvas.getZoom(); const a = area(side || st.side); const bg = canvas.backgroundImage; const g = guide?.visible;
    canvas.backgroundImage = null; if (guide) guide.visible = false; canvas.discardActiveObject(); canvas.renderAll();
    const d = canvas.toDataURL({ format: 'png', left: a.left * z, top: a.top * z, width: a.width * z, height: a.height * z, multiplier: (mult || 1.6) / z });
    canvas.backgroundImage = bg; if (guide) guide.visible = g; canvas.renderAll(); return d;
  }
  function download(dataUrl, name) { const a = document.createElement('a'); a.href = dataUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function sidePrintFile(side, cb, mult) {
    if (side === st.side) return cb(userObjects().length ? printFile(side, mult) : null);
    // render the other side off-screen
    const tmp = new fabric.StaticCanvas(null, { width: W, height: H });
    tmp.loadFromJSON(st.sides[side] || { objects: [] }, () => { const a = area(side); cb(tmp.getObjects().length ? tmp.toDataURL({ format: 'png', left: a.left, top: a.top, width: a.width, height: a.height, multiplier: mult || 1.6 }) : null); tmp.dispose(); });
  }
  const chain = (fn, list) => new Promise((res) => { const out = {}; const next = (i) => (i >= list.length ? res(out) : fn(list[i], (v) => { out[list[i]] = v; next(i + 1); })); next(0); });
  function sidePreview(side, cb) {
    if (side === st.side) return cb(previewData('jpeg'));
    const tmp = new fabric.StaticCanvas(null, { width: W, height: H });
    K.garmentImage(st.color, side, st.garment).then((src) => fabric.Image.fromURL(src, (img) => {
      img.set({ scaleX: W / img.width, scaleY: H / img.height }); tmp.setBackgroundImage(img, () => {
        tmp.loadFromJSON(st.sides[side] || { objects: [] }, () => { tmp.setBackgroundImage(img, () => { tmp.renderAll(); cb(tmp.toDataURL({ format: 'jpeg', quality: 0.75, multiplier: 0.55 })); tmp.dispose(); }); });
      });
    }));
  }

  function exportPNG() {
    const m = K.modal({ title: L('Download design', 'تنزيل التصميم'), size: 'sm', body: `<div class="stack">
      <button class="btn btn-ghost btn-block" data-dl="mock">${icon('image')} ${L('Mockup — this side (PNG)', 'صورة العرض — هذا الجانب (PNG)')}</button>
      <button class="btn btn-ghost btn-block" data-dl="print">${icon('print')} ${L('Print file — transparent (PNG)', 'ملف الطباعة — خلفية شفافة (PNG)')}</button>
      <p class="muted small">${L('The print file contains only your artwork, cropped to the print area.', 'ملف الطباعة يحتوي على تصميمك فقط داخل منطقة الطباعة.')}</p></div>` });
    m.el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dl]'); if (!b) return;
      const name = (st.name || 'kylz-design').replace(/[^\w\u0600-\u06FF-]+/g, '-') + '-' + st.side;
      if (b.dataset.dl === 'mock') download(previewData('png', 2), name + '.png'); else download(printFile(), name + '-print.png');
      m.close(); K.toast(L('Download started', 'بدأ التنزيل'));
    });
  }

  function saveDesign() {
    st.sides[st.side] = serialize();
    const thumb = previewData('jpeg', 0.35);
    const d = { id: S.uid('d'), name: st.name || L('Untitled design', 'تصميم بدون اسم'), color: st.color, sides: st.sides, thumb, at: S.now(), customerId: S.auth.currentId() };
    try { S.db.designs.unshift(d); S.db.designs = S.db.designs.slice(0, 12); S.save(); K.toast(L('Design saved on this device', 'تم حفظ التصميم على هذا الجهاز')); }
    catch (e) { K.toast(L('Storage is full — delete an old design first.', 'المساحة ممتلئة — احذف تصميماً قديماً أولاً.'), 'error'); }
  }
  function myDesigns() {
    const list = S.db.designs;
    const m = K.modal({ title: L('My saved designs', 'تصاميمي المحفوظة'), size: 'md', body: list.length ? `<div class="designs-grid">${list.map((d) => `<div class="design-tile"><img src="${d.thumb}" alt=""><b>${esc(d.name)}</b><span class="muted small">${K.date(d.at)}</span><div class="row" style="gap:6px"><button class="btn btn-primary btn-xs" data-load="${d.id}">${L('Open', 'فتح')}</button><button class="btn btn-danger btn-xs" data-del="${d.id}">${icon('trash')}</button></div></div>`).join('')}</div>` : K.empty('layers', L('No saved designs yet', 'لا توجد تصاميم محفوظة'), L('Press “Save” in the studio to keep a design on this device.', 'اضغط "حفظ" في الاستوديو للاحتفاظ بالتصميم على هذا الجهاز.')) });
    m.el.addEventListener('click', async (e) => {
      const l = e.target.closest('[data-load]'); const del = e.target.closest('[data-del]');
      if (l) { const d = S.db.designs.find((x) => x.id === l.dataset.load); m.close(); st.color = d.color; st.name = d.name; $('[data-name]').value = d.name; st.sides = Object.assign(perSide(() => null), JSON.parse(JSON.stringify(d.sides))); st.hist = perSide(() => []); st.future = perSide(() => []); st.side = 'front'; $$('[data-side]').forEach((b) => b.classList.toggle('on', b.dataset.side === 'front')); restore(st.sides.front, () => st.hist.front.push(JSON.stringify(serialize()))); persist(); K.toast(L('Design opened', 'تم فتح التصميم')); }
      if (del && await K.confirmDialog(L('Delete this saved design?', 'حذف هذا التصميم؟'), { danger: true, okText: L('Delete', 'حذف') })) { S.db.designs = S.db.designs.filter((x) => x.id !== del.dataset.del); S.save(); m.close(); myDesigns(); }
    });
  }

  function to3D(e) {
    e && e.preventDefault();
    st.sides[st.side] = serialize();
    chain(sidePrintFile, SIDES).then((f) => {
      try { S.storage.set('kylz_studio_preview', JSON.stringify({ color: st.color, garment: st.garment, front: f.front, back: f.back, left: f.left, right: f.right, at: S.now() })); }
      catch (err) { try { S.storage.set('kylz_studio_preview', JSON.stringify({ color: st.color, garment: st.garment, front: f.front, back: f.back, at: S.now() })); } catch (e2) { /* preview only */ } }
      location.href = url('3d-preview.html?from=studio');
    });
  }

  function addToCart() {
    const p = priceCalc();
    if (!p.elements) { K.toast(L('Add some text, an image or a sticker first.', 'أضف نصاً أو صورة أو ملصقاً أولاً.'), 'error'); return; }
    if (p.it.errors.length) { K.toast(L('Some elements aren’t available. Remove them first.', 'بعض العناصر غير متاحة. احذفها أولاً.'), 'error'); return; }
    const btn = $('[data-cart]'); btn.classList.add('is-loading');
    st.sides[st.side] = serialize();
    const gName = st.garment === 'tshirt' ? ['Custom Studio Tee', 'تيشيرت مخصص'] : ['Custom Studio Hoodie', 'هودي مخصص'];
    const used = p.sides;
    const cap = (x) => x[0].toUpperCase() + x.slice(1);
    (async () => {
      const previews = await chain(sidePreview, [...new Set(['front', ...used])]);
      // the order keeps at most ~1.5 MB of design data, so shrink the print files if a design with many photos gets too big
      let prints, design;
      for (const mult of [1.6, 1.2, 0.9, 0.65]) {
        prints = await chain((x, cb) => sidePrintFile(x, cb, mult), used);
        design = { name: st.name, sides: used, elements: p.elements };
        used.forEach((x) => { design['print' + cap(x)] = prints[x]; if (x !== 'front') design['preview' + cap(x)] = previews[x]; });
        if (JSON.stringify(design).length < 1300000) break;
      }
      return { previews, design };
    })().then(({ previews, design }) => {
      if (JSON.stringify(design).length > 1400000) { btn.classList.remove('is-loading'); K.toast(L('This design has too many large images to send. Remove an image or two and try again.', 'التصميم فيه صور كبيرة كثير وما بنقدر نرسله. احذف صورة أو صورتين وحاول مرة ثانية.'), 'error'); return; }
      const prevFront = used.includes('front') ? previews.front : previews[used[0]]; // thumbnail shows the side that has the design
      const all = SIDES.flatMap((x) => st.sides[x]?.objects || []);
      const firstText = all.find((o) => o.type === 'i-text');
      design.spec = { text: firstText?.text || '', textColor: firstText?.fill || '' };
      design.fonts = [...new Set(all.filter((o) => o.fontFamily).map((o) => o.fontFamily))];
      const item = { type: 'custom', productId: 'custom', productType: st.garment, name_en: gName[0] + (st.name ? ' — ' + st.name : ''), name_ar: gName[1] + (st.name ? ' — ' + st.name : ''),
        color: st.color, size: st.size, qty: st.qty, stickers: selection(), preview: prevFront, design };
      try { S.cart.add(item); } catch (err) { btn.classList.remove('is-loading'); K.toast(L('Storage is full. Remove an item from your bag and try again.', 'المساحة ممتلئة. احذف عنصراً من السلة وحاول مجدداً.'), 'error'); return; }
      btn.classList.remove('is-loading'); K.bumpCart();
      K.modal({ title: L('Added to your bag', 'أضيف إلى سلتك'), size: 'sm', body: `<div class="center"><img src="${prevFront}" alt="" style="max-width:200px;margin:0 auto 12px;border-radius:12px"><p class="muted">${st.qty} × ${st.size} · ${money(p.it.lineTotal)}</p></div>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Keep designing', 'متابعة التصميم')}</button><a class="btn btn-primary" href="${url('cart.html')}">${L('Go to bag', 'الذهاب للسلة')}</a>` });
    }).catch(() => { btn.classList.remove('is-loading'); K.toast(L('Something went wrong preparing your design. Please try again.', 'صار خطأ أثناء تجهيز التصميم. حاول مرة ثانية.'), 'error'); });
  }

  // ---------- events ----------
  canvas.on('object:added', (e) => { if (!e.target.kyGuide) pushHistory(); });
  canvas.on('object:removed', (e) => { if (!e.target.kyGuide) pushHistory(); });
  canvas.on('object:modified', () => { pushHistory(); renderProps(); });
  canvas.on('text:changed', () => { renderLayers(); const i = $('[data-p="text"]'); if (i && active()) i.value = active().text; });
  canvas.on('text:editing:exited', pushHistory);
  ['selection:created', 'selection:updated', 'selection:cleared'].forEach((ev) => canvas.on(ev, () => { renderProps(); renderLayers(); }));
  canvas.on('object:rotating', () => { const rv = $('[data-rotv]'); if (rv && active()) rv.textContent = Math.round(active().angle) + '°'; });

  root.addEventListener('click', async (e) => {
    const t = e.target;
    const tab = t.closest('[data-tool]'); if (tab) { $$('[data-tool]').forEach((b) => b.classList.toggle('on', b === tab)); $$('[data-panel]').forEach((p) => p.classList.toggle('hide', p.dataset.panel !== tab.dataset.tool)); return; }
    const sd = t.closest('[data-side]'); if (sd) return switchSide(sd.dataset.side);
    const hc = t.closest('[data-hcolor]'); if (hc) { st.color = hc.dataset.hcolor; setBackground(); persist(); return; }
    const gm = t.closest('[data-garment]'); if (gm) { if (gm.dataset.garment === st.garment) return; st.garment = gm.dataset.garment; setBackground(); addGuide(); userObjects().forEach((o) => { if (st.clip) o.clipPath = clipFor(); }); canvas.requestRenderAll(); updateUI(); persist(); return; }
    const at = t.closest('[data-add-text]'); if (at) return addText(at.dataset.addText);
    const sk = t.closest('[data-sticker]'); if (sk) return addSticker(sk.dataset.sticker);
    const tp = t.closest('[data-tpl]'); if (tp) { if (!gate('opt_text')) return; TEMPLATES[+tp.dataset.tpl].objs.forEach((o) => addText(null, o.t, { fontFamily: o.f, fontSize: o.s, y: o.y, x: o.x, fill: o.c })); return; }
    const a = t.closest('[data-act]'); if (a) return act(a.dataset.act);
    const ink = t.closest('[data-ink]'); if (ink) { setProp('fill', ink.dataset.ink); pushHistory(); return; }
    const tg = t.closest('[data-toggle]'); if (tg && active()) {
      const o = active(); const k = tg.dataset.toggle;
      if (k === 'bold') o.set('fontWeight', (o.fontWeight >= 700 || o.fontWeight === 'bold') ? 400 : 700);
      if (k === 'italic') o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic');
      if (k === 'underline') o.set('underline', !o.underline);
      if (k === 'outline') o.set(o.stroke ? { stroke: null, strokeWidth: 0 } : { stroke: K.inkFor(o.fill === '#141414' ? '#F3F1EC' : '#141414') === '#141414' ? '#141414' : '#F3F1EC', strokeWidth: 1.5, paintFirst: 'stroke' });
      if (k === 'shadow') o.set('shadow', o.shadow ? null : new fabric.Shadow({ color: 'rgba(0,0,0,.45)', blur: 6, offsetX: 3, offsetY: 3 }));
      if (k === 'mono') { o.filters = o.filters?.length ? [] : [new fabric.Image.filters.Grayscale()]; o.applyFilters(); }
      o.initDimensions && o.initDimensions(); canvas.requestRenderAll(); pushHistory(); renderProps(); return;
    }
    const ly = t.closest('[data-layer]');
    if (t.closest('[data-ldel]')) { const o = userObjects().find((x) => x.kyId === t.closest('[data-ldel]').dataset.ldel); if (o) canvas.remove(o); return; }
    if (t.closest('[data-lvis]')) { const o = userObjects().find((x) => x.kyId === t.closest('[data-lvis]').dataset.lvis); if (o) { o.visible = !o.visible; canvas.requestRenderAll(); pushHistory(); } return; }
    if (ly) { const o = userObjects().find((x) => x.kyId === ly.dataset.layer); if (o) { canvas.setActiveObject(o); canvas.requestRenderAll(); } return; }
    if (t.closest('[data-undo]')) return undo();
    if (t.closest('[data-redo]')) return redo();
    if (t.closest('[data-toggle-area]')) { st.showArea = !st.showArea; guide.visible = st.showArea; canvas.requestRenderAll(); K.toast(st.showArea ? L('Print area shown', 'تم إظهار منطقة الطباعة') : L('Print area hidden', 'تم إخفاء منطقة الطباعة'), 'info'); return; }
    if (t.closest('[data-reset]')) { if (await K.confirmDialog(L('Remove everything from every side of this design?', 'إزالة كل العناصر من كل جهات التصميم؟'), { danger: true, okText: L('Reset', 'إعادة الضبط') })) { st.sides = perSide(() => null); st.hist = perSide(() => []); st.future = perSide(() => []); restore(null, () => st.hist[st.side].push(JSON.stringify(serialize()))); persist(); K.toast(L('Design reset', 'تمت إعادة الضبط')); } return; }
    if (t.closest('[data-save]')) return saveDesign();
    if (t.closest('[data-mydesigns]')) return myDesigns();
    if (t.closest('[data-export]')) return exportPNG();
    if (t.closest('[data-3d]')) return to3D(e);
    const sz = t.closest('[data-size]'); if (sz) { st.size = sz.dataset.size; $$('[data-size]').forEach((b) => b.classList.toggle('on', b === sz)); persist(); return; }
    if (t.closest('[data-qm]')) { st.qty = Math.max(1, st.qty - 1); $('[data-qty]').value = st.qty; renderPrice(); persist(); return; }
    if (t.closest('[data-qp]')) { st.qty = Math.min(200, st.qty + 1); $('[data-qty]').value = st.qty; renderPrice(); persist(); return; }
    if (t.closest('[data-cart]')) return addToCart();
  });
  root.addEventListener('input', (e) => {
    const p = e.target.dataset.p; if (p) setProp(p, p === 'opacity' || p === 'angle' ? +e.target.value : e.target.value);
    if (e.target.matches('[data-qty]')) { st.qty = Math.max(1, Math.min(200, parseInt(e.target.value, 10) || 1)); renderPrice(); persist(); }
    if (e.target.matches('[data-name]')) { st.name = e.target.value.slice(0, 40); persist(); }
  });
  root.addEventListener('change', (e) => {
    if (e.target.dataset.p) { pushHistory(); renderLayers(); }
    if (e.target.matches('[data-file]')) { handleFile(e.target.files[0]); e.target.value = ''; }
    if (e.target.matches('[data-clip]')) { st.clip = e.target.checked; userObjects().forEach((o) => { o.clipPath = st.clip ? clipFor() : null; }); canvas.requestRenderAll(); }
  });
  const drop = $('[data-drop]');
  ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); if (ev === 'drop') handleFile(e.dataTransfer.files[0]); }));
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select') || active()?.isEditing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); act('duplicate'); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && active()) { e.preventDefault(); act('delete'); }
    else if (active() && e.key.startsWith('Arrow')) { e.preventDefault(); const o = active(), d = e.shiftKey ? 10 : 2; if (e.key === 'ArrowLeft') o.left -= d; if (e.key === 'ArrowRight') o.left += d; if (e.key === 'ArrowUp') o.top -= d; if (e.key === 'ArrowDown') o.top += d; o.setCoords(); canvas.requestRenderAll(); clearTimeout(window.__nudge); window.__nudge = setTimeout(pushHistory, 300); }
  });
  window.addEventListener('resize', fit);
  window.addEventListener('beforeunload', () => { st.sides[st.side] = serialize(); S.storage.set('kylz_studio_v2', JSON.stringify({ color: st.color, garment: st.garment, sides: st.sides, size: st.size, qty: st.qty, name: st.name, at: S.now() })); });

  // ---------- boot ----------
  fit(); renderProps();
  restore(st.sides.front, () => {
    st.hist.front.push(JSON.stringify(serialize()));
    renderGates();
    if (!userObjects().length && !saved && sellable('opt_text')) { /* fresh studio: start with an editable sample text */ addText('heading', K.isAr ? 'كايلز' : 'KYLZ', { fontFamily: 'Anton', fontSize: 64, y: 0.38 }); }
    const ai = S.storage.get('kylz_ai_design');
    if (K.qs('ai') && ai) { if (gate('opt_image')) { addImageURL(svgURL(ai), 'image'); K.toast(L('AI design added — resize and position it.', 'أضيف تصميم الذكاء الاصطناعي — عدّل حجمه ومكانه.')); } S.storage.del('kylz_ai_design'); }
    else if (saved && userObjects().length) K.toast(L('Restored your last design', 'تم استرجاع تصميمك الأخير'), 'info');
  });
  if (document.fonts) document.fonts.ready.then(() => canvas.requestRenderAll());
  if (S.ready) S.ready.then(() => updateUI()); // prices and option availability arrive with the store data
  window.KYLZ_STUDIO = { canvas, st, serialize, priceCalc };
})();
