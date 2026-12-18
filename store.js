/* =========================================================================
   KYLZ WEAR — Store / service layer (Supabase)
   -------------------------------------------------------------------------
   Every read and write goes through this file.
   • On load the page waits for KYLZ_STORE.ready, which fills an in-memory
     cache (db) from Supabase. Pages read the cache synchronously.
   • Prices shown in the browser are a preview only. The server function
     place_order() re-prices every order from the database, and Row Level
     Security decides who can read or change what.
   • Admin changes are applied to the cache straight away and written to
     Supabase in order. If a write fails the page reloads with the real data.
   ========================================================================= */
(function () {
  'use strict';
  const D = window.KYLZ_DEMO;
  const SB_URL = 'https://lpdcbupukumwxxpuhzoq.supabase.co';
  const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxwZGNidXB1a3Vtd3h4cHVoem9xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MDk2MTQsImV4cCI6MjExMzE4NTYxNH0.18d6OpX9pimKNVW_ogPMGTTvwMUZrawx3u_cz-AwFIY';
  const CART_KEY = 'kylz_cart_v3';
  const LOCAL_KEY = 'kylz_local_v1';   // device-only data: saved studio designs
  const LAST_ORDER_KEY = 'kylz_last_order';

  /* ---------- safe storage ---------- */
  const mem = {};
  const storage = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; if (e && e.name === 'QuotaExceededError') throw e; } },
    del(k) { try { window.localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => new Date().toISOString();
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  const round = (n) => Math.round((+n || 0) * 100) / 100;
  const num = (v) => (v === null || v === undefined || v === '' ? null : +v);
  const toast = (m, t) => { try { window.KY && window.KY.toast(m, t); } catch (e) { /* ignore */ } };
  const tl = (en, ar) => (window.KY ? window.KY.L(en, ar) : en);

  const sb = window.supabase && window.supabase.createClient
    ? window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
    : null;

  /* ---------- default settings shape (filled from the database) ---------- */
  function baseSettings() {
    const s = clone(D.SETTINGS);
    s.email = ''; s.phone = ''; s.phones = [];
    s.wallet.allowTopup = false;
    s.ai.services = { assistant: false, generator: false, shopping: false, critic: false };
    s.coupons = [];
    return s;
  }

  const emptyDb = () => ({ products: [], stickers: [], customers: [], settings: baseSettings(), orders: [], walletTx: [], pointsTx: [], referrals: [],
    productionJobs: [], designs: [], newsletter: [], messages: [], priceLog: [], aiUsage: {}, aiLog: [] });
  let db = emptyDb();
  let me = null;          // current customer (profile) or null
  let isAdmin = false;
  let session = null;
  let loadError = null;

  /* ---------- row mappers ---------- */
  const mapProduct = (r) => ({ id: r.id, productType: r.product_type, name_en: r.name_en, name_ar: r.name_ar, desc_en: r.desc_en || '', desc_ar: r.desc_ar || '',
    category: r.category || 'essentials', discountPct: +r.discount_pct || 0, colors: r.colors || ['black'], stock: r.stock || {}, images: r.images || undefined,
    badge: r.badge || null, rating: +r.rating || 0, reviews: r.reviews || 0, sold: r.sold || 0, active: r.is_active !== false, createdAt: (r.created_at || '').slice(0, 10) });
  const productRow = (p) => ({ id: p.id, product_type: p.productType, name_en: p.name_en, name_ar: p.name_ar, desc_en: p.desc_en || '', desc_ar: p.desc_ar || '',
    category: p.category, discount_pct: +p.discountPct || 0, colors: p.colors, stock: p.stock, images: p.images || null, badge: p.badge || null,
    rating: +p.rating || 0, reviews: p.reviews | 0, sold: p.sold | 0, is_active: p.active !== false });
  const mapSticker = (r) => ({ id: r.id, kind: r.kind, name_en: r.name_en, name_ar: r.name_ar, desc_en: r.desc_en || '', desc_ar: r.desc_ar || '', svg: r.svg || '',
    image: r.image || null, price: num(r.price), active: !!r.is_active, productTypes: r.product_types || ['hoodie', 'tshirt'], allowQty: r.allow_qty !== false, maxQty: r.max_qty || 5 });
  const stickerRow = (s) => ({ id: s.id, kind: s.kind || 'sticker', name_en: s.name_en, name_ar: s.name_ar, desc_en: s.desc_en || '', desc_ar: s.desc_ar || '', svg: s.svg || '',
    image: s.image || null, price: s.price === null || s.price === '' ? null : round(s.price), is_active: !!s.active, product_types: s.productTypes || ['hoodie', 'tshirt'],
    allow_qty: s.allowQty !== false, max_qty: s.maxQty || 5 });
  const mapProfile = (r) => ({ id: r.id, name: r.full_name || (r.email || '').split('@')[0], email: r.email || '', phone: r.phone || '', city: r.city || 'Amman', area: r.area || '',
    address: r.address || '', referralCode: r.referral_code || '', referredBy: r.referred_by || null, joinedAt: (r.created_at || '').slice(0, 10), role: r.role || 'customer' });
  const mapLedger = (r) => ({ id: r.id, customerId: r.customer_id, amount: r.amount === null ? 0 : +r.amount, type: r.type, note: r.note || '', ref: r.order_id || null, createdAt: r.created_at });
  const mapReferral = (r) => ({ id: r.id, referrerId: r.referrer_id, referredId: r.referred_id, status: r.status, orderId: r.order_id, reward: +r.reward || 0, createdAt: r.created_at, completedAt: r.completed_at });
  const mapJob = (r) => ({ id: r.id, orderId: r.order_id, itemIndex: r.item_index, status: r.status, productType: r.product_type, priority: r.priority || 'normal', assignedTo: r.assigned_to || '',
    method: r.method || 'Screen print (plastisol)', notes: r.notes || '', adminNotes: r.admin_notes || '', color: r.color, size: r.size, qty: r.qty, design: r.design || null,
    stickers: r.stickers || [], createdAt: r.created_at, history: r.history || [] });
  function mapOrder(o) {
    o.items = (o.items || []).map((i) => Object.assign(i, { basePrice: +i.basePrice, unitPrice: +i.unitPrice, price: +i.unitPrice, lineTotal: +i.lineTotal, productDiscount: +i.productDiscount || 0,
      stickersPerUnit: +i.stickersPerUnit || 0, unitCost: i.unitCost == null ? 0 : +i.unitCost, returnedQty: i.returnedQty || 0, preview: i.preview || null,
      stickers: (i.stickers || []).map((x) => Object.assign(x, { unitPrice: +x.unitPrice, total: +x.total })) }));
    const p = o.pricing || {};
    ['baseTotal', 'stickerTotal', 'productDiscount', 'productsSubtotal', 'pointsValue', 'walletUsed', 'deliveryFee', 'total', 'eligibleSubtotal'].forEach((k) => { if (p[k] != null) p[k] = +p[k]; });
    if (p.newCustomer) { p.newCustomer.pct = +p.newCustomer.pct; p.newCustomer.amount = +p.newCustomer.amount; }
    o.pricing = p; o.total = +o.total; o.subtotal = +o.subtotal; o.delivery = +o.delivery; o.walletUsed = +o.walletUsed || 0; o.pointsValue = +o.pointsValue || 0;
    o.discounts = [...(p.productDiscount ? [{ kind: 'product', amount: p.productDiscount }] : []), ...(p.newCustomer ? [{ kind: 'newcustomer', amount: p.newCustomer.amount, pct: p.newCustomer.pct }] : [])];
    o.adjustments = (o.adjustments || []).map((a) => Object.assign(a, { refundValue: +a.refundValue }));
    o.history = o.history || []; o.sample = false;
    return o;
  }
  function mapSettings(row, types, costs, eligible) {
    const s = baseSettings(); const c = row.config || {};
    ['storeName', 'email', 'phone', 'instagram', 'announcement_en', 'announcement_ar'].forEach((k) => { if (c[k] != null) s[k] = c[k]; });
    s.phones = Array.isArray(c.phones) && c.phones.length ? c.phones : (c.phone ? [c.phone] : []);
    if (Array.isArray(c.cities) && c.cities.length) s.cities = c.cities;
    s.maintenance = !!c.maintenance;
    types.forEach((t) => { s.pricing.types[t.id] = { base: +t.base_price, cost: s.pricing.types[t.id] ? s.pricing.types[t.id].cost : 0 }; });
    costs.forEach((x) => { if (s.pricing.types[x.product_type]) s.pricing.types[x.product_type].cost = +x.manufacturing_cost; });
    s.pricing.deliveryFee = num(row.delivery_fee);
    s.pricing.newCustomerDiscount = { pct: +row.new_customer_discount_pct || 0, scope: row.new_customer_scope || 'referred' };
    s.loyalty = { enabled: !!row.loyalty_enabled, perJOD: row.points_per_jod, redeemRate: row.redeem_rate || 10, maxRedeemPct: row.max_redeem_pct, eligibleTypes: eligible.map((e) => e.product_type),
      awardStatus: 'delivered', awardDelayDays: row.award_delay_days || 0, referralBonus: row.referral_bonus_points || 0, signupBonus: row.signup_bonus_points || 0 };
    s.referral = { enabled: !!row.referral_enabled, referrerReward: +row.referral_reward_jod, minOrder: +row.referral_min_order || 0, qualifyingStatus: 'delivered' };
    s.wallet = { maxUsePct: row.wallet_max_use_pct, allowTopup: false };
    return s;
  }

  /* ---------- load everything this visitor may see ---------- */
  const local = (() => { try { return JSON.parse(storage.get(LOCAL_KEY) || '{}') || {}; } catch (e) { return {}; } })();
  function saveLocal() { try { storage.set(LOCAL_KEY, JSON.stringify({ designs: db.designs.slice(0, 12) })); } catch (e) { throw e; } }

  async function q(p) { const r = await p; if (r.error) throw r.error; return r.data; }

  async function hydrate() {
    if (!sb) throw new Error('Supabase library did not load');
    const { data: sd } = await sb.auth.getSession(); session = sd.session;
    const uidv = session?.user?.id || null;
    const [setRow, types, eligible, prods, stks] = await Promise.all([
      q(sb.from('store_settings').select('*').eq('id', 1).single()),
      q(sb.from('product_types').select('*').order('id')),
      q(sb.from('loyalty_eligible_types').select('*')),
      q(sb.from('products').select('*').order('created_at', { ascending: false })),
      q(sb.from('stickers').select('*').order('kind').order('id'))
    ]);
    const nd = emptyDb(); nd.designs = Array.isArray(local.designs) ? local.designs : [];
    nd.products = prods.map(mapProduct); nd.stickers = stks.map(mapSticker);
    let prof = null;
    if (uidv) prof = await q(sb.from('profiles').select('*').eq('id', uidv).maybeSingle());
    me = prof ? mapProfile(prof) : null; isAdmin = !!(me && me.role === 'admin');
    let costs = [];
    if (me) {
      const jobs = [q(sb.rpc('app_orders')), q(sb.from('points_ledger').select('*').order('created_at', { ascending: false })),
        q(sb.from('wallet_ledger').select('*').order('created_at', { ascending: false })), q(sb.from('referrals').select('*').order('created_at', { ascending: false }))];
      if (isAdmin) jobs.push(q(sb.from('profiles').select('*').order('created_at', { ascending: false })), q(sb.from('production_jobs').select('*').order('created_at', { ascending: false })),
        q(sb.from('contact_messages').select('*').order('created_at', { ascending: false })), q(sb.from('newsletter_subscribers').select('*')),
        q(sb.from('price_log').select('*').order('changed_at', { ascending: false }).limit(100)), q(sb.from('product_type_costs').select('*')));
      const r = await Promise.all(jobs);
      nd.orders = (r[0] || []).map(mapOrder); nd.pointsTx = r[1].map(mapLedger); nd.walletTx = r[2].map(mapLedger); nd.referrals = r[3].map(mapReferral);
      if (isAdmin) {
        nd.customers = r[4].map(mapProfile); nd.productionJobs = r[5].map(mapJob);
        nd.messages = r[6].map((m) => ({ id: m.id, name: m.name, email: m.email, phone: m.phone, topic: m.topic, msg: m.msg, at: m.created_at }));
        nd.newsletter = r[7].map((n) => n.email); nd.priceLog = r[8].map((x) => ({ at: x.changed_at, what: x.what, from: x.old_value, to: x.new_value })); costs = r[9];
      } else nd.customers = [me];
    }
    nd.settings = mapSettings(setRow, types, costs, eligible);
    db = nd;
    snapshot();
    return db;
  }

  /* ---------- write queue (keeps writes in order) ---------- */
  let chain = Promise.resolve(); let pending = 0; let refreshTimer = null;
  function enqueue(fn, opts) {
    opts = opts || {}; pending++;
    const p = chain.then(fn).then((v) => { pending--; if (opts.refresh !== false) scheduleRefresh(); return v; }, (err) => {
      pending--; console.error(err);
      toast(tl('Could not save: ', 'تعذّر الحفظ: ') + friendly(err), 'error');
      if (opts.reloadOnError !== false) setTimeout(() => location.reload(), 2200);
      throw err;
    });
    chain = p.catch(() => {});
    return p;
  }
  function scheduleRefresh() { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => { if (!pending) hydrate().then(() => document.dispatchEvent(new CustomEvent('kylz:synced'))).catch(() => {}); }, 400); }
  window.addEventListener('beforeunload', (e) => { if (pending > 0) { e.preventDefault(); e.returnValue = ''; } });
  const friendly = (err) => { const m = String(err?.message || err || ''); return ({ forbidden: tl('not allowed', 'غير مسموح'), insufficient_points: tl('not enough points', 'النقاط غير كافية'), insufficient_wallet: tl('not enough wallet balance', 'رصيد المحفظة غير كافٍ') })[m] || m.slice(0, 120); };
  const rpc = (name, args) => q(sb.rpc(name, args));

  /* ---------- admin catalogue + settings sync (diff against last load) ---------- */
  let snap = {};
  function snapshot() {
    snap = { products: Object.fromEntries(db.products.map((p) => [p.id, JSON.stringify(productRow(p))])), stickers: Object.fromEntries(db.stickers.map((s) => [s.id, JSON.stringify(stickerRow(s))])),
      settings: JSON.stringify(settingsRows(db.settings)), jobs: Object.fromEntries(db.productionJobs.map((j) => [j.id, JSON.stringify(jobEditable(j))])) };
  }
  const jobEditable = (j) => ({ assignedTo: j.assignedTo || '', notes: j.notes || '', priority: j.priority || 'normal', adminNotes: j.adminNotes || '' });
  function settingsRows(s) {
    const P = s.pricing, Lp = s.loyalty, R = s.referral;
    return {
      row: { delivery_fee: P.deliveryFee == null || P.deliveryFee === '' ? null : round(P.deliveryFee), new_customer_discount_pct: +P.newCustomerDiscount.pct || 0, new_customer_scope: P.newCustomerDiscount.scope || 'referred',
        loyalty_enabled: !!Lp.enabled, points_per_jod: Lp.perJOD | 0, redeem_rate: Math.max(1, Lp.redeemRate | 0), max_redeem_pct: Lp.maxRedeemPct | 0, award_delay_days: Lp.awardDelayDays | 0,
        signup_bonus_points: Lp.signupBonus | 0, referral_enabled: !!R.enabled, referral_reward_jod: round(R.referrerReward), referral_min_order: round(R.minOrder || 0),
        referral_bonus_points: Lp.referralBonus | 0, wallet_max_use_pct: s.wallet.maxUsePct | 0,
        config: { storeName: s.storeName, email: s.email || '', phone: (s.phones && s.phones[0]) || s.phone || '', phones: s.phones && s.phones.length ? s.phones : (s.phone ? [s.phone] : []),
          cities: s.cities, instagram: s.instagram, maintenance: !!s.maintenance, announcement_en: s.announcement_en, announcement_ar: s.announcement_ar } },
      types: Object.fromEntries(Object.entries(P.types).map(([k, v]) => [k, { base: round(v.base), cost: round(v.cost) }])),
      eligible: (Lp.eligibleTypes || []).slice().sort()
    };
  }
  let syncTimer = null;
  function save() { saveLocal(); if (isAdmin) { clearTimeout(syncTimer); syncTimer = setTimeout(pushAdminDiff, 30); } }
  function pushAdminDiff() {
    const ops = [];
    // products
    const curP = Object.fromEntries(db.products.map((p) => [p.id, JSON.stringify(productRow(p))]));
    Object.entries(curP).forEach(([id, js]) => { if (snap.products[id] !== js) ops.push(() => q(sb.from('products').upsert(JSON.parse(js)))); });
    Object.keys(snap.products).forEach((id) => { if (!(id in curP)) ops.push(() => q(sb.from('products').delete().eq('id', id))); });
    // stickers
    const curS = Object.fromEntries(db.stickers.map((s) => [s.id, JSON.stringify(stickerRow(s))]));
    Object.entries(curS).forEach(([id, js]) => { if (snap.stickers[id] !== js) ops.push(() => q(sb.from('stickers').upsert(JSON.parse(js)))); });
    Object.keys(snap.stickers).forEach((id) => { if (!(id in curS)) ops.push(() => q(sb.from('stickers').delete().eq('id', id))); });
    // settings
    const curSet = settingsRows(db.settings); const oldSet = JSON.parse(snap.settings || '{}');
    if (JSON.stringify(curSet.row) !== JSON.stringify(oldSet.row)) ops.push(() => q(sb.from('store_settings').update(curSet.row).eq('id', 1)));
    Object.entries(curSet.types).forEach(([t, v]) => { const o = (oldSet.types || {})[t] || {};
      if (o.base !== v.base) ops.push(() => q(sb.from('product_types').update({ base_price: v.base }).eq('id', t)));
      if (o.cost !== v.cost) ops.push(() => q(sb.from('product_type_costs').upsert({ product_type: t, manufacturing_cost: v.cost }))); });
    if (JSON.stringify(curSet.eligible) !== JSON.stringify(oldSet.eligible)) ops.push(async () => {
      const add = curSet.eligible.filter((t) => !(oldSet.eligible || []).includes(t)); const del = (oldSet.eligible || []).filter((t) => !curSet.eligible.includes(t));
      if (del.length) await q(sb.from('loyalty_eligible_types').delete().in('product_type', del));
      if (add.length) await q(sb.from('loyalty_eligible_types').insert(add.map((product_type) => ({ product_type }))));
    });
    // production job details
    db.productionJobs.forEach((j) => { const js = JSON.stringify(jobEditable(j)); if (snap.jobs[j.id] && snap.jobs[j.id] !== js) { const e = jobEditable(j);
      ops.push(() => rpc('admin_update_job', { p_job: j.id, p_assigned_to: e.assignedTo, p_notes: e.notes, p_priority: e.priority, p_admin_notes: e.adminNotes })); } });
    snapshot();
    if (ops.length) enqueue(async () => { for (const op of ops) await op(); });
  }

  /* ---------- price snapshot helpers (preview only — the server re-prices) ---------- */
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

  /* ---------- catalogue ---------- */
  const colorById = (id) => D.COLORS.find((c) => c.id === id) || { id, hex: id, en: id, ar: id };
  const typePrice = (t) => db.settings.pricing.types[t] || db.settings.pricing.types.hoodie;
  const products = {
    list: () => (isAdmin ? db.products : db.products.filter((p) => p.active !== false)),
    get: (id) => db.products.find((p) => p.id === id),
    base: (p) => typePrice(p.productType).base,
    price: (p) => round(typePrice(p.productType).base * (1 - (p.discountPct || 0) / 100)),
    upsert(p) { const i = db.products.findIndex((x) => x.id === p.id); if (i >= 0) db.products[i] = p; else { p.id = p.id || uid('p'); p.active = true; db.products.unshift(p); } save(); return p; },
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
      const i = db.stickers.findIndex((x) => x.id === s.id);
      if (i >= 0) db.stickers[i] = s; else { s.id = s.id || uid('st'); db.stickers.push(s); }
      save(); return { ok: true, sticker: s };
    },
    remove(id) { db.stickers = db.stickers.filter((s) => s.id !== id); save(); }
  };

  /* ---------- auth (Supabase Auth) ---------- */
  const siteUrl = (p) => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + (p || '');
  const authErr = (e) => { const m = String(e?.message || '').toLowerCase();
    if (m.includes('not confirmed')) return 'unconfirmed'; if (m.includes('invalid login')) return 'invalid'; if (m.includes('already registered') || m.includes('already exists')) return 'exists';
    if (m.includes('rate limit') || m.includes('too many')) return 'rate'; if (m.includes('password')) return 'weak'; return 'other'; };
  const auth = {
    currentId: () => me?.id || null,
    current: () => me,
    isAdmin: () => isAdmin,
    async login(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: String(email).trim(), password });
      if (error) return { ok: false, error: authErr(error), message: error.message };
      await hydrate(); return { ok: true, user: me };
    },
    async logout() { await sb.auth.signOut(); me = null; isAdmin = false; },
    async register({ name, email, password, phone, city, refCode }) {
      if (refCode) { const ok = await rpc('referral_code_valid', { p_code: refCode }).catch(() => false); if (!ok) return { ok: false, error: 'badref' }; }
      const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: siteUrl('account.html'), data: { full_name: name, phone: phone || '', city: city || 'Amman', ref_code: refCode || '' } } });
      if (error) return { ok: false, error: authErr(error), message: error.message };
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return { ok: false, error: 'exists' };
      if (!data.session) return { ok: true, needsConfirm: true };
      await hydrate(); return { ok: true, user: me };
    },
    async resetPassword(email) { const { error } = await sb.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: siteUrl('account.html') }); return error ? { ok: false, error: authErr(error), message: error.message } : { ok: true }; },
    async setPassword(password) { const { error } = await sb.auth.updateUser({ password }); return error ? { ok: false, error: authErr(error), message: error.message } : { ok: true }; },
    onRecovery(fn) { if (sb) sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') fn(); }); },
    async update(patch) {
      const c = me; if (!c) return { ok: false };
      if (patch.password) return auth.setPassword(patch.password);
      const emailChanged = patch.email && patch.email.trim().toLowerCase() !== (c.email || '').toLowerCase();
      Object.assign(c, patch, emailChanged ? { email: c.email } : {});
      const { error } = await sb.from('profiles').update({ full_name: c.name, phone: c.phone || null, city: c.city, area: c.area || null, address: c.address || null }).eq('id', c.id);
      if (error) return { ok: false, message: error.message };
      if (emailChanged) { const r = await sb.auth.updateUser({ email: patch.email.trim() }, { emailRedirectTo: siteUrl('account.html') }); if (r.error) return { ok: false, message: r.error.message }; return { ok: true, emailPending: true }; }
      return { ok: true };
    }
  };

  /* ---------- ledgers ---------- */
  function localLedger(kind, customerId, amount, type, note, ref) {
    const t = { id: uid(kind === 'wallet' ? 'wt' : 'pt'), customerId, amount: kind === 'wallet' ? round(amount) : Math.trunc(amount), type, note, ref: ref || null, createdAt: now() };
    (kind === 'wallet' ? db.walletTx : db.pointsTx).unshift(t); return t;
  }
  const WALLET_TYPES = ['adjustment', 'topup', 'payout', 'reward'];
  const ledger = {
    // admin adjustments — written to the server ledger
    wallet(customerId, amount, type, note) { const t = localLedger('wallet', customerId, amount, type, note);
      enqueue(() => rpc('admin_adjust_wallet', { p_customer: customerId, p_amount: round(amount), p_type: WALLET_TYPES.includes(type) ? type : type === 'referral' ? 'reward' : 'adjustment', p_note: note || '' })); return t; },
    points(customerId, amount, type, note) { const t = localLedger('points', customerId, amount, 'admin', note);
      enqueue(() => rpc('admin_adjust_points', { p_customer: customerId, p_amount: Math.trunc(amount), p_note: note || 'Admin adjustment' })); return t; },
    walletBalance: (cid) => round(db.walletTx.filter((t) => t.customerId === cid).reduce((s, t) => s + t.amount, 0)),
    pointsBalance: (cid) => db.pointsTx.filter((t) => t.customerId === cid).reduce((s, t) => s + t.amount, 0),
    pointsSummary(cid) {
      const tx = db.pointsTx.filter((t) => t.customerId === cid); const sum = (types) => tx.filter((t) => types.includes(t.type)).reduce((s, t) => s + t.amount, 0);
      const earned = sum(['earn', 'referral', 'bonus']) + sum(['earn_reversal']) + tx.filter((t) => t.type === 'admin' && t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const redeemed = -(sum(['redeem']) + sum(['redeem_refund']));
      const balance = ledger.pointsBalance(cid);
      return { balance, earned, redeemed, value: round(balance / db.settings.loyalty.redeemRate) };
    },
    walletTx: (cid) => db.walletTx.filter((t) => !cid || t.customerId === cid).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    pointsTx: (cid) => db.pointsTx.filter((t) => !cid || t.customerId === cid).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  };

  /* ---------- referrals ---------- */
  const refCache = {}; // CODE -> true/false (checked on the server)
  const referral = {
    findByCode(code) {
      const c = String(code || '').trim().toUpperCase(); if (!c) return null;
      const known = db.customers.find((x) => (x.referralCode || '').toUpperCase() === c); if (known) return known;
      if (refCache[c] === true) return { id: 'code:' + c, referralCode: c, name: '' };
      return null;
    },
    async check(code) { const c = String(code || '').trim().toUpperCase(); if (!c) return false; if (!(c in refCache)) refCache[c] = !!(await rpc('referral_code_valid', { p_code: c }).catch(() => false)); return refCache[c]; },
    async apply(code) { const r = await rpc('apply_referral_code', { p_code: String(code || '').trim() }); if (r === 'ok') await hydrate(); return r; },
    forReferrer: (cid) => db.referrals.filter((r) => r.referrerId === cid).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    all: () => db.referrals.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    earnings: (cid) => round(db.walletTx.filter((t) => t.customerId === cid && (t.type === 'referral' || (t.type === 'reward' && /referral/i.test(t.note)))).reduce((s, t) => s + t.amount, 0)),
    approve(id) {
      const r = db.referrals.find((x) => x.id === id); if (!r) return;
      r.status = 'completed'; r.completedAt = now(); r.reward = db.settings.referral.referrerReward;
      localLedger('wallet', r.referrerId, r.reward, 'referral', 'Referral reward (manual)');
      enqueue(() => rpc('admin_approve_referral', { p_referral: id }));
    }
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

  /* ---------- pricing preview (mirrors place_order on the server) ---------- */
  function priceItem(it) {
    const errors = [];
    let productType = it.productType, discountPct = 0, name_en = it.name_en, name_ar = it.name_ar;
    if (it.type === 'product') {
      const p = products.get(it.productId);
      if (!p || p.active === false) return { error: 'product', item: it };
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
    const user = me; const S = db.settings; const Lp = S.loyalty;
    const lines = c.items.map(priceItem); const errors = lines.filter((l) => l.error || (l.errors && l.errors.length));
    const ok = lines.filter((l) => !l.error);
    const baseTotal = round(ok.reduce((s, l) => s + l.basePrice * l.qty, 0));
    const stickerTotal = round(ok.reduce((s, l) => s + l.stickersPerUnit * l.qty, 0));
    const productDiscount = round(ok.reduce((s, l) => s + l.productDiscount * l.qty, 0));
    const productsSubtotal = round(baseTotal + stickerTotal - productDiscount);
    const eligibleSubtotal = round(ok.filter((l) => l.eligible).reduce((s, l) => s + l.lineTotal, 0));
    const notes = [];

    let newCustomer = null; const NC = S.pricing.newCustomerDiscount;
    if (NC && NC.pct > 0 && isFirstOrder(user)) {
      let refOwner = null;
      if (user && user.referredBy) refOwner = { id: user.referredBy };
      else if (c.refCode) {
        const code = c.refCode.trim().toUpperCase();
        const owner = referral.findByCode(code);
        if (user && user.referralCode && user.referralCode.toUpperCase() === code) notes.push({ field: 'ref', ok: false, code: 'own' });
        else if (!owner) { if (refCache[code] === false) notes.push({ field: 'ref', ok: false, code: 'invalid' }); }
        else { refOwner = owner; notes.push({ field: 'ref', ok: true }); }
      }
      if (refOwner && S.referral.enabled) newCustomer = { pct: NC.pct, referrerId: refOwner.id, code: refOwner.referralCode || null };
      else if (NC.scope === 'all') newCustomer = { pct: NC.pct, referrerId: null, code: null };
    } else if (c.refCode && !isFirstOrder(user)) notes.push({ field: 'ref', ok: false, code: 'notfirst' });
    const ncAmount = newCustomer ? round(productsSubtotal * newCustomer.pct / 100) : 0;

    let pointsUsed = 0, maxPoints = 0;
    if (user && Lp.enabled) {
      const eligibleAfterNC = eligibleSubtotal * (1 - (newCustomer ? newCustomer.pct : 0) / 100);
      maxPoints = Math.max(0, Math.min(ledger.pointsBalance(user.id), Math.floor(eligibleAfterNC * Lp.maxRedeemPct / 100 * Lp.redeemRate)));
      pointsUsed = Math.max(0, Math.min(c.points | 0, maxPoints));
    }
    const pointsValue = round(pointsUsed / Lp.redeemRate);
    let walletUsed = 0;
    if (user && c.useWallet) walletUsed = round(Math.min(ledger.walletBalance(user.id), Math.max(0, productsSubtotal - ncAmount - pointsValue) * S.wallet.maxUsePct / 100));
    const fee = S.pricing.deliveryFee; const deliveryConfigured = fee !== null && fee !== '' && isFinite(fee) && +fee >= 0;
    const deliveryFee = ok.length && deliveryConfigured ? round(fee) : (ok.length ? null : 0);
    const total = round(Math.max(0, productsSubtotal - ncAmount - pointsValue - walletUsed) + (deliveryFee || 0));
    return { lines, errors, baseTotal, stickerTotal, productDiscount, productsSubtotal, eligibleSubtotal, newCustomer: newCustomer ? { ...newCustomer, amount: ncAmount } : null,
      pointsUsed, pointsValue, maxPoints, walletUsed, deliveryFee, deliveryConfigured, total, notes,
      pointsToEarn: Lp.enabled && user ? Math.floor(eligibleSubtotal * Lp.perJOD) : 0,
      canCheckout: ok.length > 0 && deliveryConfigured && !errors.length };
  }

  /* ---------- orders ---------- */
  async function placeOrder(shipping, payment, notes) {
    if (payment !== 'cod') return { ok: false, error: 'payment' };
    const c = cart.get();
    if (!c.items.length) return { ok: false, error: 'empty' };
    const qt = quote({ city: shipping.city });
    if (!qt.deliveryConfigured) return { ok: false, error: 'delivery' };
    if (qt.errors.length) return { ok: false, error: 'sticker', item: qt.errors[0] };
    for (const l of qt.lines) if (l.type === 'product') { const p = products.get(l.productId); if ((p.stock[l.size] || 0) < l.qty) return { ok: false, error: 'stock', item: l }; }
    const items = c.items.map((it) => ({ type: it.type, productId: it.productId, productType: it.productType, color: it.color, size: it.size, qty: it.qty,
      stickers: it.stickers || [], design: it.type === 'custom' ? it.design || null : undefined, preview: it.type === 'custom' ? it.preview || null : undefined }));
    const { data, error } = await sb.rpc('place_order', { p_items: items, p_shipping: shipping, p_notes: notes || null, p_ref_code: me?.referredBy ? null : (c.refCode || null),
      p_points: qt.pointsUsed, p_use_wallet: !!c.useWallet, p_expected_total: qt.total });
    if (error) {
      const m = String(error.message || '');
      const byId = (pid) => qt.lines.find((l) => l.productId === pid) || {};
      if (m.startsWith('price_changed')) { await hydrate().catch(() => {}); return { ok: false, error: 'price', total: +m.split(':')[1] }; }
      if (m.startsWith('out_of_stock')) { const [, pid, size] = m.split(':'); await hydrate().catch(() => {}); return { ok: false, error: 'stock', item: Object.assign({}, byId(pid), { size }) }; }
      if (m.startsWith('sticker_unavailable')) { await hydrate().catch(() => {}); const sid = m.split(':')[1]; const s = stickers.get(sid); return { ok: false, error: 'sticker', item: { errors: [{ name: s ? s.name_en : sid }] } }; }
      if (m.startsWith('product_unavailable')) { await hydrate().catch(() => {}); return { ok: false, error: 'stock', item: byId(m.split(':')[1]) }; }
      if (m.includes('bad_shipping')) return { ok: false, error: 'shipping' };
      if (m.includes('delivery_not_configured')) return { ok: false, error: 'delivery' };
      return { ok: false, error: 'server', message: m };
    }
    const order = mapOrder(data);
    try { sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order)); } catch (e) { /* ignore */ }
    db.orders.unshift(order); cart.clear();
    return { ok: true, order };
  }

  // Local mirror of the server status rules so the screen updates at once.
  const STATUS_FLOW = ['pending', 'confirmed', 'in_production', 'ready', 'shipped', 'delivered'];
  function applyStatusLocal(orderId, status) {
    const o = db.orders.find((x) => x.id === orderId); if (!o || o.status === status) return o;
    const prev = o.status; const S = db.settings;
    o.status = status; o.history.push({ status, at: now() });
    if (status === 'delivered' && o.customerId) {
      if (S.loyalty.enabled && !o.pointsAwarded && o.pricing.pointsToEarn > 0) { localLedger('points', o.customerId, o.pricing.pointsToEarn, 'earn', 'Order ' + o.id, o.id); o.pointsAwarded = o.pricing.pointsToEarn; }
      const ref = db.referrals.find((r) => r.referredId === o.customerId && r.status === 'pending');
      if (ref && S.referral.enabled && o.pricing.productsSubtotal >= (S.referral.minOrder || 0) && !o.referralRewarded) {
        ref.status = 'completed'; ref.orderId = o.id; ref.completedAt = now(); ref.reward = S.referral.referrerReward; o.referralRewarded = true;
        localLedger('wallet', ref.referrerId, ref.reward, 'referral', 'Referral reward', o.id);
      }
    }
    if (status === 'cancelled' && prev !== 'cancelled') {
      if (o.customerId) {
        if (o.walletUsed > 0) localLedger('wallet', o.customerId, o.walletUsed, 'reversal', 'Refund — cancelled ' + o.id, o.id);
        if (o.pointsUsed > 0) localLedger('points', o.customerId, o.pointsUsed, 'redeem_refund', 'Points returned — cancelled ' + o.id, o.id);
        const net = (o.pointsAwarded || 0) - (o.pointsReversed || 0);
        if (net > 0) { localLedger('points', o.customerId, -net, 'earn_reversal', 'Reversed — cancelled ' + o.id, o.id); o.pointsReversed = (o.pointsReversed || 0) + net; }
        if (o.referralRewarded) { const ref = db.referrals.find((r) => r.orderId === o.id); if (ref) { ref.status = 'reversed'; localLedger('wallet', ref.referrerId, -ref.reward, 'reversal', 'Referral reversed — ' + o.id, o.id); } o.referralRewarded = false; }
      }
      o.items.forEach((it) => { if (it.type === 'product') { const p = products.get(it.productId); if (p) p.stock[it.size] = (p.stock[it.size] || 0) + (it.qty - (it.returnedQty || 0)); } });
      db.productionJobs.filter((j) => j.orderId === o.id).forEach((j) => { j.status = 'cancelled'; j.history.push({ status: 'cancelled', at: now() }); });
    }
    return o;
  }
  function setOrderStatus(orderId, status) {
    const o = applyStatusLocal(orderId, status);
    if (isAdmin) enqueue(() => rpc('admin_set_order_status', { p_order: orderId, p_status: status }));
    else if (status === 'cancelled') enqueue(() => rpc('cancel_my_order', { p_order: orderId }));
    return o;
  }

  function adjustOrder(orderId, returns, note) {
    const o = db.orders.find((x) => x.id === orderId);
    if (!o || o.status !== 'delivered') return { ok: false, error: 'status' };
    let refund = 0; const lines = [];
    returns.forEach((r) => { const it = o.items[r.itemIndex]; if (!it) return; const qn = Math.max(0, Math.min(r.qty | 0, it.qty - (it.returnedQty || 0))); if (!qn) return; it.returnedQty = (it.returnedQty || 0) + qn; refund += it.unitPrice * qn; lines.push({ itemIndex: r.itemIndex, qty: qn, value: round(it.unitPrice * qn) }); });
    if (!lines.length) return { ok: false, error: 'nothing' };
    const keptEligible = round(o.items.filter((i) => i.eligible).reduce((s, i) => s + i.unitPrice * (i.qty - (i.returnedQty || 0)), 0));
    const shouldHave = o.pointsAwarded ? Math.floor(keptEligible * o.pricing.rates.perJOD) : 0;
    const reverse = Math.max(0, (o.pointsAwarded || 0) - (o.pointsReversed || 0) - shouldHave);
    if (reverse > 0 && o.customerId) { localLedger('points', o.customerId, -reverse, 'earn_reversal', 'Adjustment on ' + o.id, o.id); o.pointsReversed = (o.pointsReversed || 0) + reverse; }
    o.adjustments.push({ at: now(), lines, refundValue: round(refund), pointsReversed: reverse, note: note || '' });
    o.history.push({ status: 'adjusted', at: now() });
    enqueue(() => rpc('admin_adjust_order', { p_order: orderId, p_returns: lines.map((l) => ({ itemIndex: l.itemIndex, qty: l.qty })), p_note: note || null }));
    return { ok: true, pointsReversed: reverse, refundValue: round(refund) };
  }

  /* ---------- production ---------- */
  function setJobStatus(jobId, status, note) {
    const j = db.productionJobs.find((x) => x.id === jobId); if (!j) return;
    j.status = status; j.history.push({ status, at: now(), note: note || '' });
    if (status !== 'new' && !j.assignedTo) j.assignedTo = 'Print Station 1';
    const o = db.orders.find((x) => x.id === j.orderId);
    if (o && !['cancelled', 'shipped', 'delivered'].includes(o.status)) {
      const jobs = db.productionJobs.filter((x) => x.orderId === o.id && x.status !== 'cancelled');
      if (jobs.every((x) => x.status === 'done')) applyStatusLocal(o.id, 'ready');
      else if (status === 'printing' && ['pending', 'confirmed'].includes(o.status)) applyStatusLocal(o.id, 'in_production');
    }
    snap.jobs[j.id] = JSON.stringify(jobEditable(j));
    enqueue(() => rpc('admin_set_job_status', { p_job: jobId, p_status: status, p_note: note || '' }));
    return j;
  }

  /* ---------- settings ---------- */
  function savePricing(patch) { Object.assign(db.settings.pricing, patch); save(); }
  const deliveryOk = () => { const f = db.settings.pricing.deliveryFee; return f !== null && f !== '' && isFinite(f) && +f >= 0; };
  const setup = () => ({ deliveryFee: deliveryOk(), pricedStickers: db.stickers.filter((s) => stickers.priced(s)).length, activeStickers: db.stickers.filter((s) => stickers.sellable(s)).length, unpriced: db.stickers.filter((s) => !stickers.priced(s)).length });

  /* ---------- public forms ---------- */
  const forms = {
    newsletter: (email) => rpc('subscribe_newsletter', { p_email: email }),
    contact: (m) => rpc('send_contact_message', { p_name: m.name, p_email: m.email, p_phone: m.phone || '', p_topic: m.topic || '', p_msg: m.msg })
  };

  function order(id) {
    const o = db.orders.find((x) => x.id === id); if (o) return o;
    try { const last = JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null'); if (last && last.id === id) return last; } catch (e) { /* ignore */ }
    return undefined;
  }

  const ready = hydrate().catch((e) => { loadError = e; console.error(e); return db; });

  window.KYLZ_STORE = {
    get db() { return db; }, ready, get loadError() { return loadError; }, refresh: hydrate, sb, save, storage, uid, round, now,
    colorById, typePrice, products, stickers, auth, ledger, referral, cart, quote, priceItem, placeOrder, setOrderStatus, adjustOrder, STATUS_FLOW,
    setJobStatus, savePricing, setup, deliveryConfigured: deliveryOk, forms, pendingWrites: () => pending,
    settings: () => db.settings,
    saveSettings(patch) { Object.assign(db.settings, patch); save(); },
    customer: (id) => db.customers.find((c) => c.id === id),
    order,
    ordersFor: (cid) => db.orders.filter((o) => o.customerId === cid),
    trackAI() { /* AI features are switched off */ }
  };
})();
