/* =========================================================================
   KYLZ WEAR — Store / service layer (demo)  ·  Business rules v2 (final)
   -------------------------------------------------------------------------
   Every read and write in the prototype goes through this file. In the real
   platform each function here becomes a server action / API route with the
   same name and return shape (see README → Migration).

   PRICING RULES (Final Business Rules)
   • Unit price  = type base price (Admin → Pricing) − product discount
                   + Σ (sticker price × sticker qty)
   • Product discount (per product, %) applies to the BASE price only.
   • New-customer discount (%) applies to the products subtotal on a first order.
   • Loyalty: points = floor(eligible products subtotal × perJOD)
       eligible subtotal = lines of eligible product types, after product
       discounts, BEFORE new-customer discount, redemption and delivery.
       Rounding: always DOWN to a whole point (integer). Awarded once, only
       when the order reaches the award status (Delivered).
       Redemption: redeemRate points = 1 JOD, whole points only.
   • Delivery = one fixed fee for all of Jordan. null = not configured →
     checkout is blocked until the admin sets it.
   • Every order stores an immutable price snapshot (base, stickers, costs,
     discounts, delivery, rates). Later setting changes never alter it.
   • Prices are ALWAYS recomputed here from settings — never taken from the
     cart/browser. Cart items only carry choices (ids, sizes, quantities).

   ⚠ DEMO ONLY: LocalStorage can be edited by anyone. Production must run
   these rules on the server with a real database.
   ========================================================================= */
(function () {
  'use strict';
  const D = window.KYLZ_DEMO;
  const DB_KEY = 'kylz_db_v2';
  const SESSION_KEY = 'kylz_session_v1';
  const CART_KEY = 'kylz_cart_v2';

  /* ---------- safe storage ---------- */
  const mem = {};
  const storage = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; if (e && e.name === 'QuotaExceededError') { console.warn('LocalStorage is full.'); throw e; } } },
    del(k) { try { window.localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => new Date().toISOString();
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  const round = (n) => Math.round((+n || 0) * 100) / 100;

  /* ---------- seeding ---------- */
  function seededRandom(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function buildSeed() {
    const rnd = seededRandom(42); const pick = (a) => a[Math.floor(rnd() * a.length)];
    const db = {
      version: D.VERSION, products: clone(D.PRODUCTS), stickers: clone(D.STICKERS), customers: clone(D.CUSTOMERS), settings: clone(D.SETTINGS),
      orders: [], walletTx: [], pointsTx: [], referrals: [], productionJobs: [], designs: [], newsletter: [], messages: [], priceLog: [],
      aiUsage: { assistant: 37, generator: 22, shopping: 41, critic: 15 }, aiLog: [], orderSeq: 10421
    };
    const P = db.settings.pricing.types; const day = 864e5, today = Date.now();
    const statuses = ['delivered', 'delivered', 'delivered', 'delivered', 'shipped', 'in_production', 'confirmed', 'pending', 'ready', 'cancelled'];
    const texts = ['AMMAN FC 26', 'CLASS OF 2027', 'NOOR', 'TEAM ZERO', 'WADI RUM CREW'];
    // Sample history only: prices use the official base prices; no stickers (none are priced yet);
    // delivery fee is NOT recorded because the owner has not set one.
    for (let i = 0; i < 26; i++) {
      const c = pick(db.customers); const created = new Date(today - Math.floor(rnd() * 30) * day - Math.floor(rnd() * 20) * 36e5);
      const items = []; const n = rnd() > 0.7 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        if (rnd() > 0.8) {
          const type = rnd() > 0.5 ? 'hoodie' : 'tshirt'; const color = pick(['black', 'bone', 'navy', 'olive']);
          items.push(snapItem({ type: 'custom', productType: type, productId: 'custom', name_en: type === 'hoodie' ? 'Custom Studio Hoodie' : 'Custom Studio Tee', name_ar: type === 'hoodie' ? 'هودي مخصص' : 'تيشيرت مخصص',
            color, size: pick(D.SIZES.slice(1, 5)), qty: 1 + Math.floor(rnd() * 2), design: { spec: { text: pick(texts), textColor: color === 'bone' ? '#141414' : '#FF5A1F' }, sides: ['front'], elements: 1 } }, P[type], 0, [], db.settings.loyalty));
        } else {
          const p = pick(db.products.filter((x) => x.badge !== 'soldout'));
          items.push(snapItem({ type: 'product', productId: p.id, productType: p.productType, name_en: p.name_en, name_ar: p.name_ar, color: pick(p.colors), size: pick(D.SIZES.slice(1, 5)), qty: rnd() > 0.85 ? 2 : 1 }, P[p.productType], p.discountPct || 0, [], db.settings.loyalty));
        }
      }
      const status = i < 3 ? 'pending' : pick(statuses);
      const order = buildOrder(db, { id: 'KW-' + (db.orderSeq++), customerId: c.id, items, createdAt: created.toISOString(), status,
        shipping: { name: c.name, phone: c.phone, city: c.city, area: c.area, address: c.address }, deliveryFee: D.SETTINGS.pricing.deliveryFee, sample: true, newCustomer: null, pointsUsed: 0, walletUsed: 0 });
      if (status !== 'pending') order.history.push({ status, at: new Date(created.getTime() + 2 * day).toISOString() });
      db.orders.push(order);
      if (status === 'delivered' && order.pricing.pointsToEarn > 0) {
        db.pointsTx.push({ id: uid('pt'), customerId: c.id, amount: order.pricing.pointsToEarn, type: 'earn', note: 'Order ' + order.id, ref: order.id, createdAt: order.history[1].at });
        order.pointsAwarded = order.pricing.pointsToEarn;
      }
      items.forEach((it, idx) => { if (it.type === 'custom' && status !== 'cancelled') db.productionJobs.push(makeJob(order, it, idx, { delivered: 'done', shipped: 'done', ready: 'done', in_production: pick(['printing', 'quality']) }[status] || 'new')); });
    }
    db.orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    db.walletTx.push({ id: uid('wt'), customerId: 'c01', amount: 10, type: 'topup', note: 'Demo top-up', createdAt: '2026-10-02T12:00:00.000Z' });
    db.customers.filter((c) => c.referredBy).forEach((c) => {
      const first = db.orders.filter((o) => o.customerId === c.id && o.status === 'delivered').sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
      const ref = { id: uid('rf'), referrerId: c.referredBy, referredId: c.id, status: 'pending', orderId: null, reward: db.settings.referral.referrerReward, createdAt: c.joinedAt + 'T10:00:00.000Z', completedAt: null };
      if (first) { ref.status = 'completed'; ref.orderId = first.id; ref.completedAt = first.history[first.history.length - 1].at; first.referralRewarded = true;
        db.walletTx.push({ id: uid('wt'), customerId: c.referredBy, amount: ref.reward, type: 'referral', note: 'Referral reward — ' + c.name, ref: ref.id, createdAt: ref.completedAt }); }
      db.referrals.push(ref);
    });
    return db;
  }

  /* ---------- price snapshot helpers (pure) ---------- */
  // stickerSnaps: [{id,name_en,name_ar,kind,unitPrice,qty,total}] — prices already validated
  function snapItem(it, typePrice, discountPct, stickerSnaps, loyalty) {
    const base = round(typePrice.base);
    const productDiscount = round(base * (discountPct || 0) / 100);
    const stickersPerUnit = round(stickerSnaps.reduce((s, x) => s + x.total, 0));
    const unitPrice = round(base - productDiscount + stickersPerUnit);
    return Object.assign({}, it, {
      basePrice: base, discountPct: discountPct || 0, productDiscount, stickers: stickerSnaps, stickersPerUnit, unitPrice, price: unitPrice,
      lineTotal: round(unitPrice * it.qty), unitCost: round(typePrice.cost), eligible: !!(loyalty.enabled && loyalty.eligibleTypes.includes(it.productType)), returnedQty: 0
    });
  }
  function buildOrder(db, o) {
    const L = db.settings.loyalty; const items = o.items;
    const baseTotal = round(items.reduce((s, i) => s + i.basePrice * i.qty, 0));
    const stickerTotal = round(items.reduce((s, i) => s + i.stickersPerUnit * i.qty, 0));
    const productDiscount = round(items.reduce((s, i) => s + i.productDiscount * i.qty, 0));
    const productsSubtotal = round(baseTotal + stickerTotal - productDiscount);
    const eligibleSubtotal = round(items.filter((i) => i.eligible).reduce((s, i) => s + i.lineTotal, 0));
    const nc = o.newCustomer ? { pct: o.newCustomer.pct, amount: round(productsSubtotal * o.newCustomer.pct / 100), referrerId: o.newCustomer.referrerId || null, code: o.newCustomer.code || null } : null;
    const pointsValue = round((o.pointsUsed || 0) / L.redeemRate);
    const total = round(Math.max(0, productsSubtotal - (nc ? nc.amount : 0) - pointsValue - (o.walletUsed || 0) + (o.deliveryFee || 0)));
    const pricing = { baseTotal, stickerTotal, productDiscount, productsSubtotal, newCustomer: nc, pointsRedeemed: o.pointsUsed || 0, pointsValue, walletUsed: o.walletUsed || 0,
      deliveryFee: o.deliveryFee, total, eligibleSubtotal, pointsToEarn: L.enabled ? Math.floor(eligibleSubtotal * L.perJOD) : 0, rates: { perJOD: L.perJOD, redeemRate: L.redeemRate }, currency: 'JOD' };
    return { id: o.id, customerId: o.customerId, items, pricing,
      // flat fields kept for older views
      subtotal: baseTotal + stickerTotal, delivery: o.deliveryFee, total, pointsUsed: pricing.pointsRedeemed, pointsValue, walletUsed: pricing.walletUsed,
      discounts: [...(productDiscount ? [{ kind: 'product', amount: productDiscount }] : []), ...(nc ? [{ kind: 'newcustomer', amount: nc.amount, pct: nc.pct }] : [])],
      status: o.status || 'pending', payment: 'cod', shipping: o.shipping, notes: o.notes || '', createdAt: o.createdAt, history: [{ status: 'pending', at: o.createdAt }],
      pointsAwarded: 0, pointsReversed: 0, referralRewarded: false, adjustments: [], sample: !!o.sample };
  }
  function makeJob(order, item, idx, status) {
    return { id: 'JOB-' + order.id.slice(3) + '-' + (idx + 1), orderId: order.id, itemIndex: idx, status: status || 'new', productType: item.productType,
      priority: item.qty > 2 ? 'high' : 'normal', assignedTo: status === 'new' ? '' : 'Print Station 1', method: 'Screen print (plastisol)', notes: '',
      adminNotes: item.qty > 1 ? 'Check all pieces match the same print position.' : '', color: item.color, size: item.size, qty: item.qty,
      design: item.design || null, stickers: item.stickers || [], createdAt: order.createdAt, history: [{ status: status || 'new', at: order.createdAt }] };
  }

  /* ---------- load / save ---------- */
  let db;
  function load() {
    const raw = storage.get(DB_KEY);
    if (raw) { try { db = JSON.parse(raw);
      // v3 → v4: delivery fee confirmed (3 JOD). Keep the store's data; only fill the fee if it was never set. Existing orders keep their own snapshot.
      if (db.version === 3) { if (db.settings?.pricing && db.settings.pricing.deliveryFee == null) db.settings.pricing.deliveryFee = D.SETTINGS.pricing.deliveryFee; db.version = 4; save(); }
      if (db.version === D.VERSION) return; } catch (e) { /* reseed */ } }
    db = buildSeed(); save();
  }
  function save() { storage.set(DB_KEY, JSON.stringify(db)); }
  function resetAll() { ['kylz_db_v1', 'kylz_cart_v1', 'kylz_studio_v1', DB_KEY, SESSION_KEY, CART_KEY, 'kylz_studio_v2', 'kylz_studio_preview', 'kylz_ai_design'].forEach(storage.del); load(); }
  load();

  /* ---------- catalogue ---------- */
  const colorById = (id) => D.COLORS.find((c) => c.id === id) || { id, hex: id, en: id, ar: id };
  const typePrice = (t) => db.settings.pricing.types[t] || db.settings.pricing.types.hoodie;
  const products = {
    list: () => db.products,
    get: (id) => db.products.find((p) => p.id === id),
    base: (p) => typePrice(p.productType).base,
    price: (p) => round(typePrice(p.productType).base * (1 - (p.discountPct || 0) / 100)),   // display price before stickers
    upsert(p) { const i = db.products.findIndex((x) => x.id === p.id); if (i >= 0) db.products[i] = p; else { p.id = p.id || uid('p'); db.products.unshift(p); } save(); return p; },
    remove(id) { db.products = db.products.filter((p) => p.id !== id); save(); },
    totalStock: (p) => Object.values(p.stock || {}).reduce((a, b) => a + (+b || 0), 0),
    inStock(p, size) { return size ? (p.stock?.[size] || 0) > 0 : products.totalStock(p) > 0; }
  };
  const stickers = {
    list: () => db.stickers,
    get: (id) => db.stickers.find((s) => s.id === id),
    priced: (s) => s && s.price !== null && s.price !== '' && isFinite(s.price) && +s.price >= 0,
    sellable: (s, type) => !!(s && s.active && stickers.priced(s) && (!type || s.productTypes.includes(type))),
    available: (type, kind) => db.stickers.filter((s) => stickers.sellable(s, type) && (!kind || s.kind === kind)),
    upsert(s) {
      if (s.active && !stickers.priced(s)) return { ok: false, error: 'price' };
      const i = db.stickers.findIndex((x) => x.id === s.id); const prev = i >= 0 ? db.stickers[i] : null;
      if (prev && prev.price !== s.price) db.priceLog.unshift({ at: now(), what: 'sticker:' + s.id, from: prev.price, to: s.price });
      if (i >= 0) db.stickers[i] = s; else { s.id = s.id || uid('st'); db.stickers.push(s); }
      save(); return { ok: true, sticker: s };
    },
    remove(id) { db.stickers = db.stickers.filter((s) => s.id !== id); save(); }
  };

  /* ---------- auth (simulated) ---------- */
  const auth = {
    currentId: () => { try { return JSON.parse(storage.get(SESSION_KEY) || 'null')?.id || null; } catch (e) { return null; } },
    current: () => { const id = auth.currentId(); return id ? db.customers.find((c) => c.id === id) || null : null; },
    login(email, password) {
      const c = db.customers.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!c || c.password !== password) return { ok: false, error: 'invalid' };
      storage.set(SESSION_KEY, JSON.stringify({ id: c.id, at: now() })); return { ok: true, user: c };
    },
    logout() { storage.del(SESSION_KEY); },
    register({ name, email, password, phone, city, refCode }) {
      if (db.customers.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) return { ok: false, error: 'exists' };
      let referrer = null;
      if (refCode) { referrer = referral.findByCode(refCode); if (!referrer) return { ok: false, error: 'badref' }; }
      const base = name.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'KYLZ';
      const c = { id: uid('c'), name, email: email.trim(), password, phone: phone || '', city: city || 'Amman', area: '', address: '',
        referralCode: base + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(), referredBy: referrer ? referrer.id : null, joinedAt: now().slice(0, 10), role: 'customer' };
      db.customers.push(c);
      if (db.settings.loyalty.enabled && db.settings.loyalty.signupBonus > 0) ledger.points(c.id, db.settings.loyalty.signupBonus, 'bonus', 'Welcome bonus');
      if (referrer) db.referrals.push({ id: uid('rf'), referrerId: referrer.id, referredId: c.id, status: 'pending', orderId: null, reward: db.settings.referral.referrerReward, createdAt: now(), completedAt: null });
      save(); storage.set(SESSION_KEY, JSON.stringify({ id: c.id, at: now() }));
      return { ok: true, user: c };
    },
    update(patch) { const c = auth.current(); if (!c) return; Object.assign(c, patch); save(); return c; }
  };

  /* ---------- ledgers ---------- */
  // points types: earn | earn_reversal | redeem | redeem_refund | referral | bonus | admin
  const ledger = {
    wallet(customerId, amount, type, note, ref) { const t = { id: uid('wt'), customerId, amount: round(amount), type, note, ref: ref || null, createdAt: now() }; db.walletTx.push(t); save(); return t; },
    points(customerId, amount, type, note, ref) { const t = { id: uid('pt'), customerId, amount: Math.trunc(amount), type, note, ref: ref || null, createdAt: now() }; db.pointsTx.push(t); save(); return t; },
    walletBalance: (cid) => round(db.walletTx.filter((t) => t.customerId === cid).reduce((s, t) => s + t.amount, 0)),
    pointsBalance: (cid) => db.pointsTx.filter((t) => t.customerId === cid).reduce((s, t) => s + t.amount, 0),
    pointsSummary(cid) {
      const tx = db.pointsTx.filter((t) => t.customerId === cid); const sum = (types) => tx.filter((t) => types.includes(t.type)).reduce((s, t) => s + t.amount, 0);
      const earned = sum(['earn', 'referral', 'bonus']) + sum(['earn_reversal']) + tx.filter((t) => t.type === 'admin' && t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const redeemed = -(sum(['redeem']) + sum(['redeem_refund']));
      const balance = ledger.pointsBalance(cid);
      return { balance, earned, redeemed, value: round(balance / db.settings.loyalty.redeemRate) };
    },
    walletTx: (cid) => db.walletTx.filter((t) => !cid || t.customerId === cid).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    pointsTx: (cid) => db.pointsTx.filter((t) => !cid || t.customerId === cid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  };

  /* ---------- referrals ---------- */
  const referral = {
    findByCode: (code) => db.customers.find((c) => c.referralCode.toUpperCase() === String(code || '').trim().toUpperCase()),
    forReferrer: (cid) => db.referrals.filter((r) => r.referrerId === cid).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    all: () => db.referrals.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    earnings: (cid) => round(db.walletTx.filter((t) => t.customerId === cid && t.type === 'referral').reduce((s, t) => s + t.amount, 0))
  };

  /* ---------- cart (stores CHOICES only — never prices) ---------- */
  const emptyCart = () => ({ items: [], refCode: '', useWallet: false, points: 0, city: '' });
  const cart = {
    get() { try { return Object.assign(emptyCart(), JSON.parse(storage.get(CART_KEY) || 'null') || {}); } catch (e) { return emptyCart(); } },
    save(c) { storage.set(CART_KEY, JSON.stringify(c)); document.dispatchEvent(new CustomEvent('kylz:cart')); },
    add(item) {
      const c = cart.get(); const clean = { type: item.type, productId: item.productId, productType: item.productType, color: item.color, size: item.size, qty: Math.max(1, item.qty | 0 || 1),
        stickers: (item.stickers || []).filter((s) => s.qty > 0).map((s) => ({ id: s.id, qty: s.qty | 0 })), design: item.design || null, preview: item.preview || null, name_en: item.name_en, name_ar: item.name_ar };
      const sig = (x) => [x.type, x.productId, x.color, x.size, JSON.stringify(x.stickers)].join('|');
      const same = clean.type === 'product' && c.items.find((x) => x.type === 'product' && sig(x) === sig(clean));
      if (same) same.qty += clean.qty; else c.items.push(Object.assign({ key: uid('ci') }, clean));
      cart.save(c); return c;
    },
    update(key, patch) { const c = cart.get(); const it = c.items.find((x) => x.key === key); if (it) Object.assign(it, patch); cart.save(c); },
    remove(key) { const c = cart.get(); c.items = c.items.filter((x) => x.key !== key); cart.save(c); },
    setOpt(patch) { const c = cart.get(); Object.assign(c, patch); cart.save(c); },
    clear() { cart.save(emptyCart()); },
    count: () => cart.get().items.reduce((s, i) => s + i.qty, 0)
  };

  /* ---------- pricing engine ---------- */
  // Prices ONE cart item from current settings. Returns a snapshot-ready item or errors.
  function priceItem(it) {
    const errors = [];
    let productType = it.productType, discountPct = 0, name_en = it.name_en, name_ar = it.name_ar;
    if (it.type === 'product') {
      const p = products.get(it.productId);
      if (!p) return { error: 'product', item: it };
      productType = p.productType; discountPct = p.discountPct || 0; name_en = p.name_en; name_ar = p.name_ar;
    }
    if (!db.settings.pricing.types[productType]) return { error: 'type', item: it };
    const snaps = (it.stickers || []).map((sel) => {
      const s = stickers.get(sel.id);
      if (!stickers.sellable(s, productType)) { errors.push({ code: 'sticker', id: sel.id, name: s ? s.name_en : sel.id }); return null; }
      const qty = s.allowQty === false ? 1 : Math.max(1, Math.min(s.maxQty || 99, sel.qty | 0 || 1));
      return { id: s.id, kind: s.kind, name_en: s.name_en, name_ar: s.name_ar, unitPrice: round(s.price), qty, total: round(s.price * qty) };
    }).filter(Boolean);
    const snap = snapItem({ type: it.type, productId: it.productId, productType, name_en, name_ar, color: it.color, size: it.size, qty: it.qty, design: it.design || null, preview: it.preview || null }, typePrice(productType), discountPct, snaps, db.settings.loyalty);
    snap.key = it.key; snap.errors = errors;
    return snap;
  }

  function isFirstOrder(user) { return !user || !db.orders.some((o) => o.customerId === user.id && o.status !== 'cancelled'); }

  function quote(opts) {
    const c = Object.assign(cart.get(), opts || {});
    const user = auth.current(); const S = db.settings; const Lp = S.loyalty;
    const lines = c.items.map(priceItem); const errors = lines.filter((l) => l.error || (l.errors && l.errors.length));
    const ok = lines.filter((l) => !l.error);
    const baseTotal = round(ok.reduce((s, l) => s + l.basePrice * l.qty, 0));
    const stickerTotal = round(ok.reduce((s, l) => s + l.stickersPerUnit * l.qty, 0));
    const productDiscount = round(ok.reduce((s, l) => s + l.productDiscount * l.qty, 0));
    const productsSubtotal = round(baseTotal + stickerTotal - productDiscount);
    const eligibleSubtotal = round(ok.filter((l) => l.eligible).reduce((s, l) => s + l.lineTotal, 0));
    const notes = [];

    // new-customer discount
    let newCustomer = null; const NC = S.pricing.newCustomerDiscount;
    if (NC && NC.pct > 0 && isFirstOrder(user)) {
      let refOwner = null;
      if (user && user.referredBy) refOwner = db.customers.find((x) => x.id === user.referredBy);
      else if (c.refCode) {
        const owner = referral.findByCode(c.refCode);
        if (!owner) notes.push({ field: 'ref', ok: false, code: 'invalid' });
        else if (user && owner.id === user.id) notes.push({ field: 'ref', ok: false, code: 'own' });
        else { refOwner = owner; notes.push({ field: 'ref', ok: true }); }
      }
      if (refOwner && S.referral.enabled) newCustomer = { pct: NC.pct, referrerId: refOwner.id, code: refOwner.referralCode };
      else if (NC.scope === 'all') newCustomer = { pct: NC.pct, referrerId: null, code: null };
    } else if (c.refCode && !isFirstOrder(user)) notes.push({ field: 'ref', ok: false, code: 'notfirst' });
    const ncAmount = newCustomer ? round(productsSubtotal * newCustomer.pct / 100) : 0;

    // loyalty redemption (whole points, eligible products only)
    let pointsUsed = 0, maxPoints = 0;
    if (user && Lp.enabled) {
      const eligibleAfterNC = eligibleSubtotal * (1 - (newCustomer ? newCustomer.pct : 0) / 100);
      maxPoints = Math.max(0, Math.min(ledger.pointsBalance(user.id), Math.floor(eligibleAfterNC * Lp.maxRedeemPct / 100 * Lp.redeemRate)));
      pointsUsed = Math.max(0, Math.min(c.points | 0, maxPoints));
    }
    const pointsValue = round(pointsUsed / Lp.redeemRate);
    // wallet (demo credit)
    let walletUsed = 0;
    if (user && c.useWallet) walletUsed = round(Math.min(ledger.walletBalance(user.id), Math.max(0, productsSubtotal - ncAmount - pointsValue) * S.wallet.maxUsePct / 100));
    // delivery — single fixed fee, may be unconfigured
    const fee = S.pricing.deliveryFee; const deliveryConfigured = fee !== null && fee !== '' && isFinite(fee) && +fee >= 0;
    const deliveryFee = ok.length && deliveryConfigured ? round(fee) : (ok.length ? null : 0);
    const total = round(Math.max(0, productsSubtotal - ncAmount - pointsValue - walletUsed) + (deliveryFee || 0));
    return { lines, errors, baseTotal, stickerTotal, productDiscount, productsSubtotal, eligibleSubtotal, newCustomer: newCustomer ? { ...newCustomer, amount: ncAmount } : null,
      pointsUsed, pointsValue, maxPoints, walletUsed, deliveryFee, deliveryConfigured, total, notes,
      pointsToEarn: Lp.enabled ? Math.floor(eligibleSubtotal * Lp.perJOD) : 0,
      canCheckout: ok.length > 0 && deliveryConfigured && !errors.length };
  }

  /* ---------- orders ---------- */
  function placeOrder(shipping, payment, notes) {
    if (!db.settings.payment.methods.includes(payment)) return { ok: false, error: 'payment' };
    const user = auth.current(); const c = cart.get();
    if (!c.items.length) return { ok: false, error: 'empty' };
    const q = quote({ city: shipping.city });             // ← recomputed from settings, never from the browser
    if (!q.deliveryConfigured) return { ok: false, error: 'delivery' };
    if (q.errors.length) return { ok: false, error: 'sticker', item: q.errors[0] };
    for (const l of q.lines) if (l.type === 'product') { const p = products.get(l.productId); if ((p.stock[l.size] || 0) < l.qty) return { ok: false, error: 'stock', item: l }; }
    let customerId = user?.id;
    if (!customerId) {
      const g = { id: uid('g'), name: shipping.name, email: shipping.email || '', password: '', phone: shipping.phone, city: shipping.city, area: shipping.area, address: shipping.address, referralCode: 'GUEST-' + Math.random().toString(36).slice(2, 5).toUpperCase(), referredBy: q.newCustomer?.referrerId || null, joinedAt: now().slice(0, 10), role: 'guest' };
      db.customers.push(g); customerId = g.id;
    } else if (!user.referredBy && q.newCustomer?.referrerId) user.referredBy = q.newCustomer.referrerId;
    if (q.newCustomer?.referrerId && !db.referrals.some((r) => r.referredId === customerId)) db.referrals.push({ id: uid('rf'), referrerId: q.newCustomer.referrerId, referredId: customerId, status: 'pending', orderId: null, reward: db.settings.referral.referrerReward, createdAt: now(), completedAt: null });
    const items = q.lines.map(({ key, errors, ...rest }) => rest);
    const order = buildOrder(db, { id: 'KW-' + (db.orderSeq++), customerId, items, createdAt: now(), shipping, notes, deliveryFee: q.deliveryFee,
      newCustomer: q.newCustomer, pointsUsed: q.pointsUsed, walletUsed: q.walletUsed });
    db.orders.unshift(order);
    order.items.forEach((it) => { if (it.type === 'product') { const p = products.get(it.productId); p.stock[it.size] = Math.max(0, (p.stock[it.size] || 0) - it.qty); p.sold = (p.sold || 0) + it.qty; } });
    if (order.walletUsed > 0) ledger.wallet(customerId, -order.walletUsed, 'purchase', 'Used on order ' + order.id, order.id);
    if (order.pointsUsed > 0) ledger.points(customerId, -order.pointsUsed, 'redeem', 'Redeemed on order ' + order.id, order.id);
    order.items.forEach((it, idx) => { if (it.type === 'custom') db.productionJobs.unshift(makeJob(order, it, idx, 'new')); });
    save(); cart.clear();
    return { ok: true, order };
  }

  // points for an order — awarded once (duplicate-safe), integer, rounded down
  function awardPoints(o) {
    const Lp = db.settings.loyalty;
    if (!Lp.enabled || o.pointsAwarded || o.status !== 'delivered') return 0;
    if (db.pointsTx.some((t) => t.ref === o.id && t.type === 'earn')) { o.pointsAwarded = o.pricing.pointsToEarn; return 0; }
    const pts = o.pricing.pointsToEarn; if (pts <= 0) return 0;
    ledger.points(o.customerId, pts, 'earn', 'Order ' + o.id, o.id); o.pointsAwarded = pts; return pts;
  }
  function processDueAwards() { // honours an optional delay after Delivered (e.g. return window)
    const days = db.settings.loyalty.awardDelayDays || 0; let n = 0;
    db.orders.forEach((o) => { if (o.status === 'delivered' && !o.pointsAwarded) { const h = o.history.slice().reverse().find((x) => x.status === 'delivered'); if (h && Date.now() - new Date(h.at).getTime() >= days * 864e5) n += awardPoints(o) ? 1 : 0; } });
    if (n) save();
  }
  processDueAwards();

  const STATUS_FLOW = ['pending', 'confirmed', 'in_production', 'ready', 'shipped', 'delivered'];
  function setOrderStatus(orderId, status) {
    const o = db.orders.find((x) => x.id === orderId); if (!o || o.status === status) return o;
    const prev = o.status; const S = db.settings;
    o.status = status; o.history.push({ status, at: now() });
    if (status === 'delivered') {
      if (!(S.loyalty.awardDelayDays > 0)) awardPoints(o);
      const ref = db.referrals.find((r) => r.referredId === o.customerId && r.status === 'pending');
      if (ref && S.referral.enabled && o.pricing.productsSubtotal >= (S.referral.minOrder || 0) && !o.referralRewarded) {
        const name = (db.customers.find((c) => c.id === o.customerId) || {}).name || '';
        ref.status = 'completed'; ref.orderId = o.id; ref.completedAt = now(); ref.reward = S.referral.referrerReward; o.referralRewarded = true;
        ledger.wallet(ref.referrerId, ref.reward, 'referral', 'Referral reward — ' + name, ref.id);
        if (S.loyalty.enabled && S.loyalty.referralBonus > 0) ledger.points(ref.referrerId, S.loyalty.referralBonus, 'referral', 'Referral bonus — ' + name, ref.id);
      }
    }
    if (status === 'cancelled' && prev !== 'cancelled') {
      if (o.walletUsed > 0) ledger.wallet(o.customerId, o.walletUsed, 'reversal', 'Refund — cancelled ' + o.id, o.id);
      if (o.pointsUsed > 0) ledger.points(o.customerId, o.pointsUsed, 'redeem_refund', 'Points returned — cancelled ' + o.id, o.id);
      const net = (o.pointsAwarded || 0) - (o.pointsReversed || 0);
      if (net > 0) { ledger.points(o.customerId, -net, 'earn_reversal', 'Reversed — cancelled ' + o.id, o.id); o.pointsReversed = (o.pointsReversed || 0) + net; }
      if (o.referralRewarded) {
        const ref = db.referrals.find((r) => r.orderId === o.id);
        if (ref) { ref.status = 'reversed'; ledger.wallet(ref.referrerId, -ref.reward, 'reversal', 'Referral reversed — ' + o.id, ref.id); }
        o.referralRewarded = false;
      }
      o.items.forEach((it) => { if (it.type === 'product') { const p = products.get(it.productId); if (p) p.stock[it.size] = (p.stock[it.size] || 0) + (it.qty - (it.returnedQty || 0)); } });
      db.productionJobs.filter((j) => j.orderId === o.id).forEach((j) => { j.status = 'cancelled'; j.history.push({ status: 'cancelled', at: now() }); });
    }
    save(); return o;
  }

  /* Post-delivery adjustment (approved returns policy): returns = [{itemIndex, qty}]
     Points are re-calculated on what the customer kept; the difference is reversed. */
  function adjustOrder(orderId, returns, note) {
    const o = db.orders.find((x) => x.id === orderId);
    if (!o || o.status !== 'delivered') return { ok: false, error: 'status' };
    let refund = 0; const lines = [];
    returns.forEach((r) => { const it = o.items[r.itemIndex]; if (!it) return; const q = Math.max(0, Math.min(r.qty | 0, it.qty - (it.returnedQty || 0))); if (!q) return; it.returnedQty = (it.returnedQty || 0) + q; refund += it.unitPrice * q; lines.push({ itemIndex: r.itemIndex, qty: q, value: round(it.unitPrice * q) });
      if (it.type === 'product') { const p = products.get(it.productId); if (p) p.stock[it.size] = (p.stock[it.size] || 0) + q; } });
    if (!lines.length) return { ok: false, error: 'nothing' };
    const keptEligible = round(o.items.filter((i) => i.eligible).reduce((s, i) => s + i.unitPrice * (i.qty - (i.returnedQty || 0)), 0));
    const shouldHave = o.pointsAwarded ? Math.floor(keptEligible * o.pricing.rates.perJOD) : 0;
    const reverse = Math.max(0, (o.pointsAwarded || 0) - (o.pointsReversed || 0) - shouldHave);
    if (reverse > 0) { ledger.points(o.customerId, -reverse, 'earn_reversal', 'Adjustment on ' + o.id + (note ? ' — ' + note : ''), o.id); o.pointsReversed = (o.pointsReversed || 0) + reverse; }
    o.adjustments.push({ at: now(), lines, refundValue: round(refund), pointsReversed: reverse, note: note || '' });
    o.history.push({ status: 'adjusted', at: now() });
    save(); return { ok: true, pointsReversed: reverse, refundValue: round(refund) };
  }

  /* ---------- production ---------- */
  function setJobStatus(jobId, status, note) {
    const j = db.productionJobs.find((x) => x.id === jobId); if (!j) return;
    j.status = status; j.history.push({ status, at: now(), note: note || '' });
    if (status !== 'new' && !j.assignedTo) j.assignedTo = 'Print Station 1';
    const o = db.orders.find((x) => x.id === j.orderId);
    if (o && !['cancelled', 'shipped', 'delivered'].includes(o.status)) {
      const jobs = db.productionJobs.filter((x) => x.orderId === o.id && x.status !== 'cancelled');
      if (jobs.every((x) => x.status === 'done')) setOrderStatus(o.id, 'ready');
      else if (status === 'printing' && ['pending', 'confirmed'].includes(o.status)) setOrderStatus(o.id, 'in_production');
    }
    save(); return j;
  }

  /* ---------- settings ---------- */
  function savePricing(patch) {
    const P = db.settings.pricing; const old = JSON.stringify(P);
    Object.assign(P, patch); if (old !== JSON.stringify(P)) db.priceLog.unshift({ at: now(), what: 'pricing', from: JSON.parse(old), to: clone(P) });
    save();
  }
  const setup = () => ({ deliveryFee: quoteDeliveryOk(), pricedStickers: db.stickers.filter((s) => stickers.priced(s)).length, activeStickers: db.stickers.filter((s) => stickers.sellable(s)).length, unpriced: db.stickers.filter((s) => !stickers.priced(s)).length });
  const quoteDeliveryOk = () => { const f = db.settings.pricing.deliveryFee; return f !== null && f !== '' && isFinite(f) && +f >= 0; };

  window.KYLZ_STORE = {
    get db() { return db; }, save, resetAll, storage, uid, round, now,
    colorById, typePrice, products, stickers, auth, ledger, referral, cart, quote, priceItem, placeOrder, setOrderStatus, adjustOrder, awardPoints, STATUS_FLOW,
    setJobStatus, savePricing, setup, deliveryConfigured: quoteDeliveryOk,
    settings: () => db.settings,
    saveSettings(patch) { Object.assign(db.settings, patch); save(); },
    customer: (id) => db.customers.find((c) => c.id === id),
    order: (id) => db.orders.find((o) => o.id === id),
    ordersFor: (cid) => db.orders.filter((o) => o.customerId === cid),
    trackAI(service, q) { db.aiUsage[service] = (db.aiUsage[service] || 0) + 1; db.aiLog.unshift({ service, at: now(), q: String(q || '').slice(0, 120) }); db.aiLog = db.aiLog.slice(0, 200); save(); }
  };
})();
