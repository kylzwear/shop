/* =========================================================================
   KYLZ WEAR — Admin dashboard (demo)
   ⚠ In production the admin must sit behind real authentication + role
   checks on the server (e.g. Supabase Auth + Row Level Security). Nothing
   here is protected — it's a front-end prototype.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, tr, esc, money, icon, url, $, $$ } = K;
  const page = document.body.dataset.page;

  /* ---------------- shell ---------------- */
  const ADMIN_NAV = [
    [L('Overview', 'نظرة عامة')],
    ['admin-dashboard', 'admin-index.html', 'home', 'Dashboard', 'لوحة التحكم'],
    ['admin-analytics', 'admin-analytics.html', 'chart', 'Analytics', 'التحليلات'],
    [L('Store', 'المتجر')],
    ['admin-products', 'admin-products.html', 'tag', 'Products', 'المنتجات'],
    ['admin-orders', 'admin-orders.html', 'box', 'Orders', 'الطلبات', () => S.db.orders.filter((o) => o.status === 'pending').length],
    ['admin-customers', 'admin-customers.html', 'users', 'Customers', 'العملاء'],
    ['admin-production', 'admin-production.html', 'factory', 'Production', 'الإنتاج', () => S.db.productionJobs.filter((j) => j.status === 'new').length],
    ['admin-stickers', 'admin-stickers.html', 'star', 'Stickers', 'الملصقات', () => S.setup().unpriced],
    ['admin-pricing', 'admin-pricing.html', 'wallet', 'Pricing', 'الأسعار', () => (S.deliveryConfigured() ? 0 : 1)],
    [L('Loyalty', 'الولاء')],
    ['admin-rewards', 'admin-rewards.html', 'gift', 'Loyalty points', 'نقاط الولاء'],
    ['admin-referrals', 'admin-referrals.html', 'send', 'Referrals', 'الإحالات'],
    ['admin-wallet', 'admin-wallet.html', 'wallet', 'Wallets', 'المحافظ'],
    [L('System', 'النظام')],
    ['admin-ai', 'admin-ai-management.html', 'cpu', 'AI Management', 'إدارة الذكاء الاصطناعي'],
    ['admin-settings', 'admin-settings.html', 'settings', 'Settings', 'الإعدادات']
  ];
  function shell({ nav, active, title, tag, actions }) {
    const navHTML = nav.map((n) => n.length === 1 ? `<h6>${esc(n[0])}</h6>` : (() => { const c = n[5] ? n[5]() : 0; return `<a href="${url(n[1])}" class="${n[0] === active ? 'active' : ''}">${icon(n[2])}<span>${L(n[3], n[4])}</span>${c ? `<span class="count">${c}</span>` : ''}</a>`; })()).join('');
    const pageEl = document.getElementById('page');
    const wrap = document.createElement('div'); wrap.className = 'admin';
    wrap.innerHTML = `<aside class="side" id="side"><a class="side-brand" href="${url(tag === 'production' ? 'production-index.html' : 'admin-index.html')}"><img src="${url('kylz-logo.svg')}" alt="KYLZ WEAR"><span>${tag === 'production' ? L('Production', 'الإنتاج') : L('Admin', 'الإدارة')}</span></a>${navHTML}
      <div class="side-foot"><a href="${url(tag === 'production' ? 'admin-index.html' : 'production-index.html')}">${icon(tag === 'production' ? 'settings' : 'factory')}<span>${tag === 'production' ? L('Admin dashboard', 'لوحة الإدارة') : L('Production board', 'لوحة الإنتاج')}</span></a><a href="${url('index.html')}">${icon('bag')}<span>${L('View store', 'عرض المتجر')}</span></a><a href="#" data-lang>${icon('globe')}<span>${K.isAr ? 'English' : 'العربية'}</span></a><a href="#" data-reset>${icon('refresh')}<span>${L('Reset demo data', 'إعادة ضبط البيانات')}</span></a></div></aside>
      <div class="side-backdrop" data-sb></div>
      <div class="a-main"><header class="a-top"><button class="icon-btn side-burger" data-burger aria-label="menu">${icon('menu')}</button><h1>${esc(title)}</h1><div class="grow"></div><span class="a-demo">${icon('shield')}<span>${L('Demo — no real access control', 'تجريبي — بدون حماية حقيقية')}</span></span>${actions || ''}</header><div class="a-body" data-body></div></div>`;
    pageEl.replaceWith(wrap);
    const body = $('[data-body]', wrap); body.id = 'page';
    wrap.addEventListener('click', (e) => {
      if (e.target.closest('[data-burger]')) { $('#side').classList.add('open'); $('[data-sb]').classList.add('open'); }
      if (e.target.closest('[data-sb]')) { $('#side').classList.remove('open'); $('[data-sb]').classList.remove('open'); }
      if (e.target.closest('[data-lang]')) { e.preventDefault(); K.setLang(K.isAr ? 'en' : 'ar'); }
      if (e.target.closest('[data-reset]')) { e.preventDefault(); K.resetDemo(); }
    });
    return body;
  }

  /* ---------------- charts (dependency-free SVG) ---------------- */
  function barChart(data, opt) {
    opt = opt || {}; const W = 640, H = opt.h || 230, pl = 44, pb = 28, pt = 10;
    const max = Math.max(1, ...data.map((d) => d.value)); const nice = Math.ceil(max / 4 / 5) * 5 * 4 || 4;
    const bw = (W - pl) / data.length;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label || 'chart')}"><g class="grid">`;
    for (let i = 0; i <= 4; i++) { const y = pt + (H - pb - pt) * (1 - i / 4); s += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}"/><text x="${pl - 8}" y="${y + 4}" text-anchor="end">${Math.round(nice * i / 4)}</text>`; }
    s += '</g>';
    data.forEach((d, i) => { const h = (H - pb - pt) * d.value / nice; const x = pl + i * bw + bw * 0.18; s += `<rect class="bar ${d.alt ? 'alt' : ''}" x="${x}" y="${H - pb - h}" width="${bw * 0.64}" height="${Math.max(0, h)}" rx="4"><title>${esc(d.label)}: ${opt.money ? money(d.value) : d.value}</title></rect>`; if (data.length <= 16 || i % 2 === 0) s += `<text x="${x + bw * 0.32}" y="${H - 8}" text-anchor="middle">${esc(d.short || d.label)}</text>`; });
    return s + '</svg>';
  }
  const PAL = ['#FF5A1F', '#E8E2D4', '#7DD3FC', '#4ADE80', '#FBBF24', '#F87171', '#A78BFA', '#9C9A95'];
  function donut(segs) {
    const total = segs.reduce((s, x) => s + x.value, 0) || 1; let a = -Math.PI / 2; const R = 70, r = 46, c = 80;
    let s = `<svg viewBox="0 0 160 160" class="chart" style="max-width:160px">`;
    segs.forEach((g, i) => { const ang = g.value / total * Math.PI * 2; if (ang <= 0) return; const a2 = a + ang - 0.0001; const large = ang > Math.PI ? 1 : 0;
      const p = (rad, ra) => [c + ra * Math.cos(rad), c + ra * Math.sin(rad)];
      const [x1, y1] = p(a, R), [x2, y2] = p(a2, R), [x3, y3] = p(a2, r), [x4, y4] = p(a, r);
      s += `<path d="M${x1} ${y1}A${R} ${R} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${large} 0 ${x4} ${y4}Z" fill="${g.color || PAL[i % PAL.length]}"><title>${esc(g.label)}: ${g.value}</title></path>`; a += ang; });
    s += `<text x="80" y="78" text-anchor="middle" style="font-size:22px;fill:var(--text);font-weight:700">${total}</text><text x="80" y="96" text-anchor="middle">${L('total', 'الإجمالي')}</text></svg>`;
    return `<div class="donut-wrap">${s}<div class="legend">${segs.map((g, i) => `<div><i style="background:${g.color || PAL[i % PAL.length]}"></i>${esc(g.label)}<b>${g.value}</b></div>`).join('')}</div></div>`;
  }
  const hbars = (rows, fmt) => { const max = Math.max(1, ...rows.map((r) => r.value)); return `<div class="hbar">${rows.map((r) => `<div class="hbar-row"><div class="row"><span>${esc(r.label)}</span><b>${fmt ? fmt(r.value) : r.value}</b></div><div class="progress"><span style="width:${r.value / max * 100}%"></span></div></div>`).join('')}</div>`; };

  /* ---------------- shared helpers ---------------- */
  const live = () => S.db.orders.filter((o) => o.status !== 'cancelled');
  const custName = (id) => (S.customer(id) || { name: L('Guest', 'زائر') }).name;
  const lastDays = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (n - 1 - i)); return d; });
  const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
  const statusSelect = (o) => `<select class="select" data-status="${o.id}" style="height:36px;width:auto">${[...S.STATUS_FLOW, 'cancelled'].map((s) => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${esc(K.statusLabel(s))}</option>`).join('')}</select>`;
  function orderRow(o) { return `<tr><td><a class="mono link" href="?id=${o.id}" data-open="${o.id}">${o.id}</a></td><td>${esc(custName(o.customerId))}<div class="muted small">${esc(o.shipping.city)}</div></td><td class="muted small">${K.date(o.createdAt, true)}</td><td>${o.items.reduce((s, i) => s + i.qty, 0)}${o.items.some((i) => i.type === 'custom') ? ` <span class="badge badge-accent">${L('custom', 'مخصص')}</span>` : ''}</td><td class="small">${esc(K.payLabel(o.payment))}</td><td>${K.badge(o.status)}</td><td class="num"><b>${money(o.total)}</b></td></tr>`; }
  const ORDER_HEAD = `<thead><tr><th>${L('Order', 'الطلب')}</th><th>${L('Customer', 'العميل')}</th><th>${L('Date', 'التاريخ')}</th><th>${L('Items', 'القطع')}</th><th>${L('Payment', 'الدفع')}</th><th>${L('Status', 'الحالة')}</th><th class="num">${L('Total', 'الإجمالي')}</th></tr></thead>`;

  function orderModal(id, onChange) {
    const o = S.order(id); if (!o) { K.toast(L('Order not found', 'الطلب غير موجود'), 'error'); return; }
    const c = S.customer(o.customerId) || {};
    const jobs = S.db.productionJobs.filter((j) => j.orderId === o.id);
    const m = K.modal({ title: L('Order ', 'الطلب ') + o.id, size: 'lg', body: `<div class="a-grid">
      <div class="stack">
        <div class="table-wrap"><table class="table"><tbody>${o.items.map((it) => `<tr><td style="width:70px"><span class="thumb-sm" style="width:56px;height:56px">${K.itemArt(it)}</span></td><td><b>${esc(tr(it, 'name'))}</b> <span class="badge badge-muted">${esc(K.typeName(it.productType))}</span>${it.type === 'custom' ? ` <span class="badge badge-accent">${L('Custom', 'مخصص')}</span>` : ''}${it.returnedQty ? ` <span class="badge badge-warn">${L('returned', 'مُرجع')} ${it.returnedQty}</span>` : ''}<div class="muted small">${esc(K.colorName(it.color))} · ${it.size} · ×${it.qty}${it.design ? ` · ${(it.design.sides || []).join('+')}` : ''}</div>
          <div class="muted small">${L('Base', 'أساسي')} ${money(it.basePrice)}${it.productDiscount ? ` − ${money(it.productDiscount)}` : ''}${it.stickersPerUnit ? ` + ${money(it.stickersPerUnit)}` : ''} = ${money(it.unitPrice)} · ${L('cost', 'تكلفة')} 🔒 ${money(it.unitCost)}</div>${K.stickerLine(it)}</td><td class="num">${money(it.lineTotal)}</td></tr>`).join('')}</tbody></table></div>
        <div class="card">${K.breakdownHTML({ baseTotal: o.pricing.baseTotal, stickerTotal: o.pricing.stickerTotal, productDiscount: o.pricing.productDiscount, newCustomer: o.pricing.newCustomer, pointsUsed: o.pricing.pointsRedeemed, pointsValue: o.pricing.pointsValue, walletUsed: o.pricing.walletUsed, deliveryConfigured: o.pricing.deliveryFee != null, deliveryFee: o.pricing.deliveryFee, total: o.pricing.total, pointsToEarn: 0 }).replace(/<div class="hint-box">[\s\S]*?<\/div>/, '')}
          ${o.pricing.deliveryFee == null ? `<p class="muted small">${L('Sample order — no delivery fee recorded.', 'طلب تجريبي — لا توجد رسوم توصيل مسجلة.')}</p>` : ''}
          <hr><div class="sum-row small"><span>${L('Points to earn / awarded / reversed', 'نقاط مستحقة / ممنوحة / معكوسة')}</span><span>${o.pricing.pointsToEarn} / ${o.pointsAwarded || 0} / ${o.pointsReversed || 0}</span></div>
          <div class="sum-row small"><span>${L('Manufacturing cost', 'تكلفة التصنيع')} 🔒</span><span>${money(o.items.reduce((a, i) => a + i.unitCost * i.qty, 0))}</span></div>
          <div class="sum-row small"><span>${L('Rates saved on order', 'المعدلات المحفوظة')}</span><span>${o.pricing.rates.perJOD} ${L('pt/JOD', 'نقطة/دينار')} · ${o.pricing.rates.redeemRate} ${L('pts = 1 JOD', 'نقاط = دينار')}</span></div>
          ${o.adjustments?.length ? o.adjustments.map((a) => `<div class="hint-box" style="margin-top:8px">${icon('refresh')}<span>${K.date(a.at, true)} · ${money(a.refundValue)} ${L('returned', 'مُرجع')} · −${a.pointsReversed} ${L('pts', 'نقطة')}${a.note ? ' · ' + esc(a.note) : ''}</span></div>`).join('') : ''}</div>
        ${jobs.length ? `<div class="card"><h3>${L('Production jobs', 'مهام الإنتاج')}</h3>${jobs.map((j) => `<div class="row between" style="padding:6px 0"><a class="link mono" href="${url('production-job-details.html?id=' + j.id)}">${j.id}</a>${K.badge(j.status)}</div>`).join('')}</div>` : ''}
      </div>
      <div class="stack">
        <div class="card stack" style="gap:10px"><h3 style="margin:0">${L('Status', 'الحالة')}</h3>${statusSelect(o)}<div class="row"><button class="btn btn-danger btn-sm" data-cancel ${o.status === 'cancelled' ? 'disabled' : ''}>${L('Cancel order', 'إلغاء الطلب')}</button>${o.status === 'delivered' ? `<button class="btn btn-ghost btn-sm" data-adjust>${icon('refresh')} ${L('Record return', 'تسجيل إرجاع')}</button>` : ''}<button class="btn btn-ghost btn-sm" onclick="window.print()">${icon('print')} ${L('Print', 'طباعة')}</button></div>
          <div class="muted small">${L('Moving to “Delivered” grants points and completes any pending referral. Cancelling reverses them.', 'التحويل إلى "تم التوصيل" يمنح النقاط ويكمل الإحالة المعلقة. الإلغاء يعكسها.')}</div></div>
        <div class="card"><h3>${L('Customer', 'العميل')}</h3><dl class="spec"><dt>${L('Name', 'الاسم')}</dt><dd>${esc(o.shipping.name)}</dd><dt>${L('Phone', 'الهاتف')}</dt><dd>${esc(o.shipping.phone)}</dd><dt>${L('Email', 'البريد')}</dt><dd>${esc(c.email || '—')}</dd><dt>${L('Address', 'العنوان')}</dt><dd>${esc(o.shipping.address)}, ${esc(o.shipping.area)}, ${esc(o.shipping.city)}</dd><dt>${L('Payment', 'الدفع')}</dt><dd>${esc(K.payLabel(o.payment))}</dd>${o.notes ? `<dt>${L('Notes', 'ملاحظات')}</dt><dd>${esc(o.notes)}</dd>` : ''}</dl></div>
        <div class="card"><h3>${L('History', 'السجل')}</h3><div class="timeline">${o.history.map((h) => `<div class="tl on"><i></i><div><b>${esc(K.statusLabel(h.status))}</b><div class="muted small">${K.date(h.at, true)}</div></div></div>`).join('')}</div></div>
      </div></div>` });
    m.el.addEventListener('change', (e) => { if (e.target.matches('[data-status]')) { S.setOrderStatus(o.id, e.target.value); K.toast(L('Status updated: ', 'تم تحديث الحالة: ') + K.statusLabel(e.target.value)); m.close(); onChange && onChange(); orderModal(o.id, onChange); } });
    m.el.addEventListener('click', (e) => { if (!e.target.closest('[data-adjust]')) return;
      const am = K.modal({ title: L('Record a return / adjustment', 'تسجيل إرجاع / تعديل'), size: 'md', body: `<div class="stack">${o.items.map((it, i) => { const left = it.qty - (it.returnedQty || 0); return `<label class="set-row"><span>${esc(tr(it, 'name'))} · ${esc(K.colorName(it.color))} ${it.size}<small>${money(it.unitPrice)} ${L('each', 'للقطعة')} · ${left} ${L('kept', 'محتفظ بها')}</small></span><input class="input" type="number" min="0" max="${left}" value="0" data-ret="${i}" style="width:90px" ${left ? '' : 'disabled'}></label>`; }).join('')}
        <label class="field"><span>${L('Reason / policy note', 'السبب / ملاحظة السياسة')}</span><input class="input" data-note></label><p class="muted small">${L('Points are recalculated on what the customer keeps; the difference is reversed in the ledger.', 'تُعاد حساب النقاط على ما احتفظ به العميل، ويُعكس الفرق في السجل.')}</p></div>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-ok>${L('Save adjustment', 'حفظ التعديل')}</button>` });
      $('[data-ok]', am.el).onclick = () => { const r = S.adjustOrder(o.id, $$('[data-ret]', am.el).map((i) => ({ itemIndex: +i.dataset.ret, qty: +i.value || 0 })), $('[data-note]', am.el).value.trim()); if (!r.ok) { K.toast(L('Choose at least one item to return.', 'اختر عنصراً واحداً على الأقل.'), 'error'); return; } am.close(); m.close(); K.toast(L(`Adjustment saved · ${r.pointsReversed} points reversed`, `تم الحفظ · عُكست ${r.pointsReversed} نقطة`)); onChange && onChange(); orderModal(o.id, onChange); };
    });
    m.el.addEventListener('click', async (e) => { if (e.target.closest('[data-cancel]') && await K.confirmDialog(L('Cancel this order? Wallet credit, points and referral rewards linked to it will be reversed, and stock returned.', 'إلغاء هذا الطلب؟ سيتم عكس الرصيد والنقاط ومكافآت الإحالة المرتبطة به وإرجاع المخزون.'), { danger: true, okText: L('Cancel order', 'إلغاء الطلب') })) { S.setOrderStatus(o.id, 'cancelled'); K.toast(L('Order cancelled', 'تم إلغاء الطلب')); m.close(); onChange && onChange(); } });
  }

  /* ================= DASHBOARD ================= */
  function dashboard(body) {
    const O = live(); const sales = O.reduce((s, o) => s + o.total, 0);
    const units = O.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);
    // gross profit from each order's snapshot (product revenue − manufacturing cost); delivery excluded
    const profit = O.reduce((s, o) => s + o.items.reduce((a, i) => a + ((i.unitPrice ?? i.price) - (i.unitCost || 0)) * (i.qty - (i.returnedQty || 0)), 0) - (o.pricing?.newCustomer?.amount || 0) - (o.pricing?.pointsValue || 0), 0);
    const days = lastDays(14);
    const byDay = days.map((d) => ({ label: K.date(d), short: d.getDate() + '', value: S.round(O.filter((o) => dayKey(o.createdAt) === dayKey(d)).reduce((s, o) => s + o.total, 0)) }));
    const prev = S.db.orders.filter((o) => o.status !== 'cancelled' && new Date(o.createdAt) < days[0] && new Date(o.createdAt) >= new Date(days[0].getTime() - 14 * 864e5)).reduce((s, o) => s + o.total, 0);
    const cur = byDay.reduce((s, d) => s + d.value, 0); const delta = prev ? Math.round((cur - prev) / prev * 100) : 100;
    const sold = {}; O.forEach((o) => o.items.forEach((i) => { const k = i.type === 'custom' ? 'custom' : i.productId; sold[k] = (sold[k] || 0) + i.qty; }));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => ({ label: k === 'custom' ? L('Custom Studio Hoodie', 'هودي مخصص') : tr(S.products.get(k) || { name_en: k }, 'name'), value: v }));
    const statusCounts = [...S.STATUS_FLOW, 'cancelled'].map((s) => ({ label: K.statusLabel(s), value: S.db.orders.filter((o) => o.status === s).length })).filter((x) => x.value);
    const low = S.products.list().filter((p) => S.products.totalStock(p) > 0 && Object.values(p.stock).some((v) => v > 0 && v <= 2));
    const su = S.setup();
    const alerts = [
      ...(!S.deliveryConfigured() ? [['bad', 'alert', L('Delivery fee not set — customers can’t check out', 'رسوم التوصيل غير محددة — العملاء لا يستطيعون إتمام الطلب'), url('admin-pricing.html')]] : []),
      ...(su.unpriced ? [['warn', 'star', L(`${su.unpriced} stickers/options have no price yet`, `${su.unpriced} ملصقات/خيارات بدون سعر`), url('admin-stickers.html')]] : []),
      ...S.db.orders.filter((o) => o.status === 'pending').slice(0, 3).map((o) => ['warn', 'clock', L(`${o.id} is waiting for confirmation`, `${o.id} بانتظار التأكيد`), url('admin-orders.html?id=' + o.id)]),
      ...low.slice(0, 3).map((p) => ['bad', 'alert', L(`Low stock: ${p.name_en}`, `مخزون منخفض: ${p.name_ar}`), url('admin-products.html?edit=' + p.id)]),
      ...(S.db.productionJobs.filter((j) => j.status === 'new').length ? [['info', 'factory', L(`${S.db.productionJobs.filter((j) => j.status === 'new').length} custom jobs waiting for production`, `${S.db.productionJobs.filter((j) => j.status === 'new').length} مهام مخصصة بانتظار الإنتاج`), url('production-index.html')]] : []),
      ...(S.db.messages.length ? [['info', 'msg', L(`${S.db.messages.length} contact messages`, `${S.db.messages.length} رسائل تواصل`), '#messages']] : [])];
    body.innerHTML = `
      <div class="kpis">
        <div class="stat"><span class="k">${icon('wallet')} ${L('Total sales', 'إجمالي المبيعات')}</span><span class="v">${money(sales)}</span><span class="d ${delta < 0 ? 'down' : ''}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% ${L('vs previous 14 days', 'مقارنة بـ14 يوماً السابقة')}</span></div>
        <div class="stat"><span class="k">${icon('box')} ${L('Orders', 'الطلبات')}</span><span class="v">${S.db.orders.length}</span><span class="d">${S.db.orders.filter((o) => o.status === 'pending').length} ${L('pending', 'معلّق')}</span></div>
        <div class="stat"><span class="k">${icon('users')} ${L('Customers', 'العملاء')}</span><span class="v">${S.db.customers.filter((c) => c.role !== 'guest').length}</span><span class="d">${S.db.newsletter.length} ${L('newsletter sign-ups', 'مشترك بالنشرة')}</span></div>
        <div class="stat"><span class="k">${icon('chart')} ${L('Gross profit', 'إجمالي الربح')} 🔒</span><span class="v">${money(profit)}</span><span class="d muted" style="color:var(--muted)">${L('revenue − manufacturing cost', 'الإيراد − تكلفة التصنيع')}</span></div>
      </div>
      <div class="a-grid"><div class="card"><div class="card-head"><h3>${L('Sales — last 14 days', 'المبيعات — آخر 14 يوماً')}</h3><span class="muted small">${money(cur)}</span></div>${barChart(byDay, { money: true, label: 'sales' })}</div>
        <div class="card"><div class="card-head"><h3>${L('Orders by status', 'الطلبات حسب الحالة')}</h3></div>${donut(statusCounts)}</div></div>
      <div class="a-grid"><div class="card"><div class="card-head"><h3>${L('Latest orders', 'آخر الطلبات')}</h3><a class="link small" href="${url('admin-orders.html')}">${L('All orders', 'كل الطلبات')}</a></div><div class="table-wrap" style="border:0"><table class="table">${ORDER_HEAD}<tbody>${S.db.orders.slice(0, 7).map(orderRow).join('')}</tbody></table></div></div>
        <div class="stack"><div class="card"><div class="card-head"><h3>${L('Best sellers', 'الأكثر مبيعاً')}</h3></div>${hbars(top, (v) => v + ' ' + L('pcs', 'قطعة'))}</div>
          <div class="card" id="messages"><div class="card-head"><h3>${L('Needs attention', 'يحتاج انتباهك')}</h3></div>${alerts.length ? alerts.map(([t, i, m, h]) => `<a class="alert-row ${t}" href="${h}">${icon(i)}<span>${esc(m)}</span></a>`).join('') : `<p class="muted small">${L('All clear.', 'لا يوجد ما يستدعي الانتباه.')}</p>`}
          ${S.db.messages.slice(0, 3).map((m) => `<div class="alert-row info">${icon('mail')}<span><b>${esc(m.name)}</b> · ${esc(m.topic)}<br><span class="muted small">${esc(m.msg.slice(0, 80))}</span></span></div>`).join('')}</div></div></div>`;
    body.addEventListener('click', (e) => { const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); orderModal(a.dataset.open, () => dashboard(body)); } });
  }

  /* ================= PRODUCTS ================= */
  function products(body) {
    const st = { q: '', cat: '', type: '' };
    function draw() {
      const list = S.products.list().filter((p) => (!st.type || p.productType === st.type) && (!st.cat || p.category === st.cat) && (!st.q || (p.name_en + p.name_ar).toLowerCase().includes(st.q.toLowerCase())));
      $('[data-list]').innerHTML = list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th></th><th>${L('Product', 'المنتج')}</th><th>${L('Type', 'النوع')}</th><th>${L('Category', 'التصنيف')}</th><th>${L('Colours', 'الألوان')}</th><th class="num">${L('Price', 'السعر')}</th><th class="num">${L('Stock', 'المخزون')}</th><th class="num">${L('Sold', 'المباع')}</th><th></th></tr></thead><tbody>${list.map((p) => { const t = S.products.totalStock(p); return `<tr><td style="width:60px"><span class="thumb-sm" style="${p.images ? 'background:var(--paper)' : ''}">${K.productArt(p)}</span></td><td><b>${esc(tr(p, 'name'))}</b><div class="muted small">${p.id}${p.badge ? ' · ' + p.badge : ''}</div></td><td>${esc(K.typeName(p.productType))}</td><td>${esc(L((D.CATEGORIES.find((c) => c.id === p.category) || {}).en || p.category, (D.CATEGORIES.find((c) => c.id === p.category) || {}).ar))}</td><td><div class="pcard-swatches">${p.colors.map((c) => `<span class="sw" style="--c:${S.colorById(c).hex}"></span>`).join('')}</div></td><td class="num">${money(S.products.price(p))}${p.discountPct ? `<div class="muted small">−${p.discountPct}%</div>` : ''}</td><td class="num">${t === 0 ? `<span class="badge badge-bad">${L('Out', 'نفد')}</span>` : t <= 10 ? `<span class="badge badge-warn">${t}</span>` : t}</td><td class="num">${p.sold}</td><td><div class="actions"><a class="btn btn-ghost btn-xs" href="${url('product.html?id=' + p.id)}" target="_blank">${icon('eye')}</a><button class="btn btn-ghost btn-xs" data-edit="${p.id}">${icon('edit')}</button><button class="btn btn-danger btn-xs" data-del="${p.id}">${icon('trash')}</button></div></td></tr>`; }).join('')}</tbody></table></div>`
        : K.empty('tag', L('No products found', 'لا توجد منتجات'), L('Try a different search or add a product.', 'جرّب بحثاً آخر أو أضف منتجاً.'));
    }
    body.innerHTML = `<div class="a-toolbar"><div class="search">${icon('search')}<input class="input" data-q placeholder="${L('Search products', 'ابحث في المنتجات')}"></div><select class="select" data-type><option value="">${L('All types', 'كل الأنواع')}</option>${D.PRODUCT_TYPES.map((t) => `<option value="${t.id}">${L(t.en, t.ar)}</option>`).join('')}</select><select class="select" data-cat><option value="">${L('All categories', 'كل التصنيفات')}</option>${D.CATEGORIES.map((c) => `<option value="${c.id}">${L(c.en, c.ar)}</option>`).join('')}</select><button class="btn btn-primary" data-new>${icon('plus')} ${L('Add product', 'إضافة منتج')}</button></div><div data-list></div>`;
    draw();
    $('[data-q]').addEventListener('input', (e) => { st.q = e.target.value; draw(); });
    $('[data-cat]').addEventListener('change', (e) => { st.cat = e.target.value; draw(); });
    $('[data-type]').addEventListener('change', (e) => { st.type = e.target.value; draw(); });
    body.addEventListener('click', async (e) => {
      if (e.target.closest('[data-new]')) editProduct(null, draw);
      const ed = e.target.closest('[data-edit]'); if (ed) editProduct(ed.dataset.edit, draw);
      const del = e.target.closest('[data-del]'); if (del) { const p = S.products.get(del.dataset.del); if (await K.confirmDialog(L(`Delete “${p.name_en}”? This can’t be undone.`, `حذف "${p.name_ar}"؟ لا يمكن التراجع.`), { danger: true, okText: L('Delete', 'حذف') })) { S.products.remove(p.id); K.toast(L('Product deleted', 'تم حذف المنتج')); draw(); } }
    });
    if (K.qs('edit')) editProduct(K.qs('edit'), draw);
  }
  function editProduct(id, done) {
    const p = id ? JSON.parse(JSON.stringify(S.products.get(id))) : { id: '', name_en: '', name_ar: '', desc_en: '', desc_ar: '', category: 'essentials', productType: 'hoodie', discountPct: 0, colors: ['black'], stock: { XS: 5, S: 10, M: 10, L: 10, XL: 5, XXL: 3 }, rating: 5, reviews: 0, sold: 0, createdAt: new Date().toISOString().slice(0, 10), badge: 'new', print: { type: 'wordmark', text: 'KYLZ' } };
    const m = K.modal({ title: id ? L('Edit product', 'تعديل المنتج') : L('New product', 'منتج جديد'), size: 'lg', body: `<form class="form-grid" data-pf novalidate>
      <label class="field"><span>${L('Name (English)', 'الاسم (إنجليزي)')} *</span><input class="input" name="name_en" value="${esc(p.name_en)}" required></label>
      <label class="field"><span>${L('Name (Arabic)', 'الاسم (عربي)')} *</span><input class="input" name="name_ar" value="${esc(p.name_ar)}" dir="rtl" required></label>
      <label class="field full"><span>${L('Description (English)', 'الوصف (إنجليزي)')}</span><textarea class="textarea" name="desc_en" style="min-height:70px">${esc(p.desc_en)}</textarea></label>
      <label class="field full"><span>${L('Description (Arabic)', 'الوصف (عربي)')}</span><textarea class="textarea" name="desc_ar" dir="rtl" style="min-height:70px">${esc(p.desc_ar)}</textarea></label>
      <label class="field"><span>${L('Category', 'التصنيف')}</span><select class="select" name="category">${D.CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === p.category ? 'selected' : ''}>${L(c.en, c.ar)}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Badge', 'الشارة')}</span><select class="select" name="badge">${['', 'new', 'bestseller', 'limited', 'sale', 'soldout'].map((b) => `<option value="${b}" ${b === (p.badge || '') ? 'selected' : ''}>${b || L('None', 'بدون')}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Product type (sets the base price)', 'نوع المنتج (يحدد السعر الأساسي)')}</span><select class="select" name="productType">${D.PRODUCT_TYPES.map((t) => `<option value="${t.id}" ${t.id === p.productType ? 'selected' : ''}>${L(t.en, t.ar)} — ${money(S.typePrice(t.id).base)}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Product discount % (optional, on base price)', 'خصم المنتج % (اختياري، على السعر الأساسي)')}</span><input class="input" type="number" step="1" min="0" max="90" name="discountPct" value="${p.discountPct || 0}"></label>
      <p class="muted small full" style="margin:-6px 0 0">${L('Price = base price of the type (Admin → Pricing) − product discount + stickers the customer picks.', 'السعر = السعر الأساسي للنوع (الإدارة ← الأسعار) − خصم المنتج + الملصقات التي يختارها العميل.')}</p>
      <div class="field full"><span>${L('Colours', 'الألوان')}</span><div class="color-picks">${D.COLORS.map((c) => `<label><input type="checkbox" name="colors" value="${c.id}" ${p.colors.includes(c.id) ? 'checked' : ''}><i style="background:${c.hex}"></i>${esc(L(c.en, c.ar))}</label>`).join('')}</div></div>
      <div class="field full"><span>${L('Stock per size', 'المخزون لكل مقاس')}</span><div class="stock-grid">${D.SIZES.map((z) => `<label>${z}<input class="input" type="number" min="0" name="stock_${z}" value="${p.stock[z] || 0}"></label>`).join('')}</div></div>
      <label class="field"><span>${L('Generated art style', 'نمط الرسم المولّد')}</span><select class="select" name="ptype">${['wordmark', 'arch', 'dots', 'box', 'stack', 'minimal', 'none'].map((t) => `<option ${t === p.print?.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Print text', 'نص الطباعة')}</span><input class="input" name="ptext" value="${esc(p.print?.text || '')}"></label>
      <div class="field full"><span>${L('Product photos (front & back)', 'صور المنتج (أمام وخلف)')}</span><div class="row" style="align-items:flex-start;gap:16px">
        ${['front', 'back'].map((v) => `<div class="stack" style="gap:6px;align-items:center"><span class="thumb-sm" style="width:110px;height:110px;background:var(--paper)" data-prev="${v}">${K.productArt(p, null, v)}</span><b class="small">${v === 'front' ? L('Front', 'أمام') : L('Back', 'خلف')}</b><input type="file" accept="image/*" data-img="${v}" class="input" style="height:auto;padding:6px;max-width:200px"></div>`).join('')}
        <div class="stack" style="gap:8px;max-width:260px"><button type="button" class="btn btn-ghost btn-xs" data-noimg>${L('Remove photos (use drawing)', 'حذف الصور (استخدم الرسم)')}</button><span class="muted small">${L('PNG/WebP with a transparent or white background works best. Demo stores photos in this browser; production uploads to Supabase Storage.', 'الأفضل PNG/WebP بخلفية شفافة أو بيضاء. التجربة تحفظ الصور في المتصفح؛ الإنتاج يرفعها إلى Supabase Storage.')}</span></div></div></div>
      <p class="field-err full" data-err></p></form>`,
      footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-save>${L('Save product', 'حفظ المنتج')}</button>` });
    const f = $('[data-pf]', m.el);
    $$('[data-img]', m.el).forEach((inp) => inp.addEventListener('change', (e) => { const v = inp.dataset.img; const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); const sc = Math.min(1, 800 / Math.max(im.width, im.height)); c.width = im.width * sc; c.height = im.height * sc; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); p.images = Object.assign({}, p.images || {}); p.images[v] = c.toDataURL('image/webp', 0.85); if (!p.images.front) p.images.front = p.images[v]; delete p.image; ['front', 'back'].forEach((x) => { $(`[data-prev="${x}"]`, m.el).innerHTML = K.productArt(p, null, x); }); }; im.src = r.result; }; r.readAsDataURL(file); }));
    $('[data-noimg]', m.el).addEventListener('click', () => { delete p.image; delete p.images; ['front', 'back'].forEach((x) => { $(`[data-prev="${x}"]`, m.el).innerHTML = K.productArt(p, null, x); }); });
    $('[data-save]', m.el).addEventListener('click', () => {
      const v = (n) => f.elements[n].value.trim();
      const colors = $$('input[name="colors"]:checked', f).map((x) => x.value);
      const bad = []; if (!v('name_en')) bad.push('name_en'); if (!v('name_ar')) bad.push('name_ar'); const dp = +v('discountPct') || 0; if (dp < 0 || dp > 90) bad.push('discountPct');
      ['name_en', 'name_ar', 'discountPct'].forEach((n) => f.elements[n].classList.toggle('invalid', bad.includes(n)));
      if (bad.length || !colors.length) { $('[data-err]', m.el).textContent = !colors.length ? L('Choose at least one colour.', 'اختر لوناً واحداً على الأقل.') : L('Fill in the required fields.', 'املأ الحقول المطلوبة.'); return; }
      Object.assign(p, { name_en: v('name_en'), name_ar: v('name_ar'), desc_en: v('desc_en'), desc_ar: v('desc_ar'), category: v('category'), badge: v('badge') || null, productType: v('productType'), discountPct: dp, colors, print: { type: v('ptype'), text: v('ptext') } });
      D.SIZES.forEach((z) => { p.stock[z] = Math.max(0, parseInt(f.elements['stock_' + z].value, 10) || 0); });
      try { S.products.upsert(p); } catch (err) { $('[data-err]', m.el).textContent = L('Storage full — try a smaller image.', 'المساحة ممتلئة — جرّب صورة أصغر.'); return; }
      m.close(); K.toast(id ? L('Product updated', 'تم تحديث المنتج') : L('Product added', 'تمت إضافة المنتج')); done && done();
    });
  }

  /* ================= ORDERS ================= */
  function orders(body) {
    const st = { q: '', status: K.qs('status') || '', pay: '', type: '' };
    function draw() {
      const list = S.db.orders.filter((o) => (!st.status || o.status === st.status) && (!st.pay || o.payment === st.pay) && (!st.type || (st.type === 'custom' ? o.items.some((i) => i.type === 'custom') : o.items.every((i) => i.type !== 'custom'))) &&
        (!st.q || [o.id, o.shipping.name, o.shipping.phone, o.shipping.city].join(' ').toLowerCase().includes(st.q.toLowerCase())));
      $('[data-count]').textContent = `${list.length} ${L('orders', 'طلب')} · ${money(list.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0))}`;
      $('[data-list]').innerHTML = list.length ? `<div class="table-wrap"><table class="table">${ORDER_HEAD.replace('</tr></thead>', `<th></th></tr></thead>`)}<tbody>${list.map((o) => orderRow(o).replace('</tr>', `<td>${statusSelect(o)}</td></tr>`)).join('')}</tbody></table></div>` : K.empty('box', L('No orders match', 'لا توجد طلبات مطابقة'), L('Change the filters to see more.', 'غيّر الفلاتر لرؤية المزيد.'));
    }
    body.innerHTML = `<div class="a-toolbar"><div class="search">${icon('search')}<input class="input" data-q placeholder="${L('Order #, name, phone, city', 'رقم الطلب، الاسم، الهاتف، المدينة')}"></div>
      <select class="select" data-f="status"><option value="">${L('All statuses', 'كل الحالات')}</option>${[...S.STATUS_FLOW, 'cancelled'].map((s) => `<option value="${s}" ${s === st.status ? 'selected' : ''}>${esc(K.statusLabel(s))}</option>`).join('')}</select>
      <select class="select" data-f="pay"><option value="">${L('All payments', 'كل طرق الدفع')}</option><option value="cod">${K.payLabel('cod')}</option></select>
      <select class="select" data-f="type"><option value="">${L('All types', 'كل الأنواع')}</option><option value="custom">${L('Has custom items', 'يحتوي تصميم مخصص')}</option><option value="ready">${L('Ready-made only', 'جاهز فقط')}</option></select>
      <button class="btn btn-ghost" data-csv>${icon('download')} CSV</button></div><div class="muted small" data-count></div><div data-list></div>`;
    draw();
    $('[data-q]').addEventListener('input', (e) => { st.q = e.target.value; draw(); });
    body.addEventListener('change', (e) => { if (e.target.dataset.f) { st[e.target.dataset.f] = e.target.value; draw(); } if (e.target.matches('[data-status]')) { S.setOrderStatus(e.target.dataset.status, e.target.value); K.toast(`${e.target.dataset.status} → ${K.statusLabel(e.target.value)}`); draw(); } });
    body.addEventListener('click', (e) => {
      const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); orderModal(a.dataset.open, draw); }
      if (e.target.closest('[data-csv]')) { const rows = [['id', 'date', 'customer', 'phone', 'city', 'status', 'payment', 'total']].concat(S.db.orders.map((o) => [o.id, o.createdAt, o.shipping.name, o.shipping.phone, o.shipping.city, o.status, o.payment, o.total])); const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'); const a2 = document.createElement('a'); a2.href = 'data:text/csv;charset=utf-8,\ufeff' + encodeURIComponent(csv); a2.download = 'kylz-orders.csv'; a2.click(); }
    });
    if (K.qs('id')) orderModal(K.qs('id'), draw);
  }

  /* ================= CUSTOMERS ================= */
  function customers(body) {
    const stats = (c) => { const os = S.ordersFor(c.id).filter((o) => o.status !== 'cancelled'); return { orders: os.length, spent: os.reduce((s, o) => s + o.total, 0), pts: S.ledger.pointsBalance(c.id), wal: S.ledger.walletBalance(c.id), refs: S.referral.forReferrer(c.id).length }; };
    let q = '';
    function draw() {
      const list = S.db.customers.filter((c) => !q || (c.name + c.email + c.phone + c.city).toLowerCase().includes(q.toLowerCase()));
      $('[data-list]').innerHTML = `<div class="table-wrap"><table class="table"><thead><tr><th>${L('Customer', 'العميل')}</th><th>${L('City', 'المدينة')}</th><th class="num">${L('Orders', 'الطلبات')}</th><th class="num">${L('Spent', 'الإنفاق')}</th><th class="num">${L('Points', 'النقاط')}</th><th class="num">${L('Wallet', 'المحفظة')}</th><th class="num">${L('Referrals', 'الإحالات')}</th><th></th></tr></thead><tbody>${list.map((c) => { const s = stats(c); return `<tr><td><div class="row" style="flex-wrap:nowrap"><span class="avatar" style="width:34px;height:34px;font-size:12px">${esc(c.name.split(' ').map((x) => x[0]).join('').slice(0, 2))}</span><div><b>${esc(c.name)}</b>${c.role === 'guest' ? ` <span class="badge badge-muted">${L('guest', 'زائر')}</span>` : ''}<div class="muted small">${esc(c.email || c.phone)}</div></div></div></td><td>${esc(c.city)}</td><td class="num">${s.orders}</td><td class="num">${money(s.spent)}</td><td class="num">${s.pts.toLocaleString()}</td><td class="num">${money(s.wal)}</td><td class="num">${s.refs}</td><td><button class="btn btn-ghost btn-xs" data-view="${c.id}">${icon('eye')} ${L('View', 'عرض')}</button></td></tr>`; }).join('')}</tbody></table></div>`;
    }
    body.innerHTML = `<div class="a-toolbar"><div class="search">${icon('search')}<input class="input" data-q placeholder="${L('Search customers', 'ابحث في العملاء')}"></div><span class="muted small">${S.db.customers.length} ${L('records', 'سجل')}</span></div><div data-list></div>`;
    draw(); $('[data-q]').addEventListener('input', (e) => { q = e.target.value; draw(); });
    body.addEventListener('click', (e) => { const v = e.target.closest('[data-view]'); if (v) view(v.dataset.view); });
    function view(id) {
      const c = S.customer(id); const s = stats(c); const os = S.ordersFor(c.id); const refs = S.referral.forReferrer(c.id);
      const m = K.modal({ title: c.name, size: 'lg', body: `<div class="kpis" style="margin-bottom:18px"><div class="stat"><span class="k">${L('Orders', 'الطلبات')}</span><span class="v">${s.orders}</span></div><div class="stat"><span class="k">${L('Spent', 'الإنفاق')}</span><span class="v">${money(s.spent)}</span></div><div class="stat"><span class="k">${L('Points', 'النقاط')}</span><span class="v">${s.pts}</span></div><div class="stat"><span class="k">${L('Wallet', 'المحفظة')}</span><span class="v">${money(s.wal)}</span></div></div>
        <div class="a-grid"><div class="stack"><div class="card"><h3>${L('Orders', 'الطلبات')}</h3>${os.length ? `<table class="table"><tbody>${os.map((o) => `<tr><td class="mono"><a class="link" href="${url('admin-orders.html?id=' + o.id)}">${o.id}</a></td><td class="muted small">${K.date(o.createdAt)}</td><td>${K.badge(o.status)}</td><td class="num">${money(o.total)}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${L('No orders', 'لا طلبات')}</p>`}</div>
          <div class="card"><h3>${L('Referrals made', 'الإحالات')}</h3>${refs.length ? refs.map((r) => `<div class="row between" style="padding:6px 0"><span>${esc(custName(r.referredId))}</span>${K.badge(r.status)}</div>`).join('') : `<p class="muted">—</p>`}</div></div>
          <div class="stack"><div class="card"><h3>${L('Details', 'البيانات')}</h3><dl class="spec"><dt>${L('Email', 'البريد')}</dt><dd>${esc(c.email || '—')}</dd><dt>${L('Phone', 'الهاتف')}</dt><dd>${esc(c.phone)}</dd><dt>${L('Address', 'العنوان')}</dt><dd>${esc([c.address, c.area, c.city].filter(Boolean).join(', '))}</dd><dt>${L('Joined', 'انضم')}</dt><dd>${K.date(c.joinedAt)}</dd><dt>${L('Referral code', 'كود الإحالة')}</dt><dd class="mono">${esc(c.referralCode)}</dd><dt>${L('Referred by', 'أُحيل من')}</dt><dd>${c.referredBy ? esc(custName(c.referredBy)) : '—'}</dd></dl></div>
          <div class="card stack" style="gap:10px"><h3 style="margin:0">${L('Adjust balance (demo)', 'تعديل الرصيد (تجريبي)')}</h3><div class="input-group"><input class="input" type="number" data-pts placeholder="± ${L('points', 'نقاط')}"><button class="btn btn-ghost btn-sm" data-addpts>${L('Apply', 'تطبيق')}</button></div><div class="input-group"><input class="input" type="number" step="0.5" data-wal placeholder="± JOD"><button class="btn btn-ghost btn-sm" data-addwal>${L('Apply', 'تطبيق')}</button></div><span class="muted small">${L('Every adjustment is written to the ledger.', 'كل تعديل يُسجّل في السجل.')}</span></div></div></div>` });
      m.el.addEventListener('click', (e) => {
        if (e.target.closest('[data-addpts]')) { const v = parseInt($('[data-pts]', m.el).value, 10); if (!v) return; S.ledger.points(c.id, v, v > 0 ? 'bonus' : 'reversal', 'Admin adjustment'); m.close(); draw(); view(id); K.toast(L('Points adjusted', 'تم تعديل النقاط')); }
        if (e.target.closest('[data-addwal]')) { const v = parseFloat($('[data-wal]', m.el).value); if (!v) return; S.ledger.wallet(c.id, v, 'adjustment', 'Admin adjustment'); m.close(); draw(); view(id); K.toast(L('Wallet adjusted', 'تم تعديل المحفظة')); }
      });
    }
  }

  /* ================= REFERRALS ================= */
  function referrals(body) {
    function draw() {
      const R = S.settings().referral; const all = S.referral.all();
      const earn = S.db.walletTx.filter((t) => t.type === 'referral').reduce((s, t) => s + t.amount, 0);
      const codes = S.db.customers.filter((c) => c.role !== 'guest').map((c) => ({ c, n: S.referral.forReferrer(c.id).length, e: S.referral.earnings(c.id) })).sort((a, b) => b.n - a.n);
      body.innerHTML = `<div class="kpis"><div class="stat"><span class="k">${L('Referrals', 'الإحالات')}</span><span class="v">${all.length}</span></div><div class="stat"><span class="k">${L('Completed', 'المكتملة')}</span><span class="v">${all.filter((r) => r.status === 'completed').length}</span></div><div class="stat"><span class="k">${L('Pending', 'المعلقة')}</span><span class="v">${all.filter((r) => r.status === 'pending').length}</span></div><div class="stat"><span class="k">${L('Paid to wallets', 'المدفوع للمحافظ')}</span><span class="v">${money(earn)}</span></div></div>
        <div class="a-grid"><div class="card"><div class="card-head"><h3>${L('All referrals', 'كل الإحالات')}</h3><select class="select" data-rf style="height:36px;width:auto"><option value="">${L('All', 'الكل')}</option><option value="pending">${K.statusLabel('pending')}</option><option value="completed">${K.statusLabel('completed')}</option><option value="reversed">${K.statusLabel('reversed')}</option></select></div><div data-rlist></div></div>
          <form class="card stack" data-rules><h3 style="margin:0">${L('Referral rules', 'قواعد الإحالة')}</h3>
            <label class="set-row"><span>${L('Programme enabled', 'البرنامج مفعّل')}</span><span class="switch"><input type="checkbox" name="enabled" ${R.enabled ? 'checked' : ''}><span></span></span></label>
            <div class="hint-box info">${icon('tag')}<span>${L(`New customer discount: ${S.settings().pricing.newCustomerDiscount.pct}% — edit in`, `خصم العميل الجديد: ${S.settings().pricing.newCustomerDiscount.pct}% — يُعدّل من`)} <a class="link" href="${url('admin-pricing.html')}">${L('Pricing', 'الأسعار')}</a></span></div>
            <label class="field"><span>${L('Referrer reward (JOD)', 'مكافأة المُحيل (دينار)')}</span><input class="input" type="number" min="0" step="0.5" name="referrerReward" value="${R.referrerReward}"></label>
            <label class="field"><span>${L('Minimum qualifying order (JOD)', 'الحد الأدنى للطلب المؤهل (دينار)')}</span><input class="input" type="number" min="0" name="minOrder" value="${R.minOrder}"></label>
            <label class="field"><span>${L('Reward when order is', 'تُمنح المكافأة عندما يصبح الطلب')}</span><select class="select" name="qualifyingStatus"><option value="delivered">${esc(K.statusLabel('delivered'))}</option></select></label>
            <label class="field"><span>${L('Referrer bonus points', 'نقاط إضافية للمُحيل')}</span><input class="input" type="number" min="0" name="referralBonus" value="${S.settings().loyalty.referralBonus}"></label>
            <button class="btn btn-primary">${L('Save rules', 'حفظ القواعد')}</button>
            <div class="hint-box">${icon('shield')}<span>${L('Server-side in production: one reward per referred customer, self-referral and duplicate-account checks, automatic reversal on cancel/refund.', 'في الإنتاج على الخادم: مكافأة واحدة لكل عميل، منع الإحالة الذاتية والحسابات المكررة، وعكس تلقائي عند الإلغاء/الاسترجاع.')}</span></div></form></div>
        <div class="card"><div class="card-head"><h3>${L('Referral codes', 'أكواد الإحالة')}</h3></div><div class="table-wrap" style="border:0"><table class="table"><thead><tr><th>${L('Customer', 'العميل')}</th><th>${L('Code', 'الكود')}</th><th class="num">${L('Referrals', 'الإحالات')}</th><th class="num">${L('Earned', 'الأرباح')}</th></tr></thead><tbody>${codes.map(({ c, n, e }) => `<tr><td>${esc(c.name)}</td><td class="mono">${esc(c.referralCode)}</td><td class="num">${n}</td><td class="num">${money(e)}</td></tr>`).join('')}</tbody></table></div></div>`;
      const drawList = (f) => { const l = all.filter((r) => !f || r.status === f); $('[data-rlist]').innerHTML = l.length ? `<div class="table-wrap" style="border:0"><table class="table"><thead><tr><th>${L('Referrer', 'المُحيل')}</th><th>${L('Referred', 'المُحال')}</th><th>${L('Date', 'التاريخ')}</th><th>${L('Status', 'الحالة')}</th><th>${L('Order', 'الطلب')}</th><th></th></tr></thead><tbody>${l.map((r) => `<tr><td>${esc(custName(r.referrerId))}</td><td>${esc(custName(r.referredId))}</td><td class="muted small">${K.date(r.createdAt)}</td><td>${K.badge(r.status)}</td><td class="mono small">${r.orderId || '—'}</td><td>${r.status === 'pending' ? `<button class="btn btn-ghost btn-xs" data-approve="${r.id}">${L('Approve manually', 'اعتماد يدوي')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${L('Nothing here.', 'لا يوجد شيء.')}</p>`; };
      drawList('');
      $('[data-rf]').onchange = (e) => drawList(e.target.value);
      $('[data-rules]').onsubmit = (e) => { e.preventDefault(); const f = e.target; S.saveSettings({ referral: { enabled: f.enabled.checked, referrerReward: +f.referrerReward.value, minOrder: +f.minOrder.value, qualifyingStatus: 'delivered' }, loyalty: { ...S.settings().loyalty, referralBonus: +f.referralBonus.value } }); K.toast(L('Referral rules saved — the storefront uses them immediately.', 'تم حفظ القواعد — يطبقها المتجر فوراً.')); draw(); };
      body.onclick = async (e) => { const a = e.target.closest('[data-approve]'); if (!a) return; const r = S.db.referrals.find((x) => x.id === a.dataset.approve);
        if (await K.confirmDialog(L(`Pay ${S.settings().referral.referrerReward} JOD to ${custName(r.referrerId)} now, without waiting for a qualifying order?`, `دفع ${S.settings().referral.referrerReward} دينار لـ ${custName(r.referrerId)} الآن دون انتظار طلب مؤهل؟`), { okText: L('Approve', 'اعتماد') })) { r.status = 'completed'; r.completedAt = S.now(); r.reward = S.settings().referral.referrerReward; S.ledger.wallet(r.referrerId, r.reward, 'referral', 'Referral reward (manual) — ' + custName(r.referredId), r.id); if (S.settings().loyalty.referralBonus > 0) S.ledger.points(r.referrerId, S.settings().loyalty.referralBonus, 'referral', 'Referral bonus (manual)', r.id); K.toast(L('Referral approved', 'تم اعتماد الإحالة')); draw(); } };
    }
    draw();
  }

  /* ================= STICKERS (catalogue + individual prices) ================= */
  function stickersPage(body) {
    let f = '';
    function draw() {
      const list = S.stickers.list().filter((x) => !f || (f === 'unpriced' ? !S.stickers.priced(x) : f === 'active' ? x.active : x.kind === f));
      const su = S.setup();
      body.innerHTML = `<div class="kpis"><div class="stat"><span class="k">${L('Catalogue', 'الكتالوج')}</span><span class="v">${S.stickers.list().length}</span></div><div class="stat"><span class="k">${L('Priced', 'مسعّرة')}</span><span class="v">${su.pricedStickers}</span></div><div class="stat"><span class="k">${L('Live for customers', 'متاحة للعملاء')}</span><span class="v">${su.activeStickers}</span></div><div class="stat"><span class="k">${L('Need a price', 'تحتاج سعراً')}</span><span class="v" style="color:${su.unpriced ? 'var(--warn)' : 'inherit'}">${su.unpriced}</span></div></div>
        ${su.unpriced ? `<div class="hint-box">${icon('alert')}<span>${L('Stickers without a price are hidden from customers and can’t be activated. Set each price individually below — nothing is priced by default.', 'الملصقات بدون سعر مخفية عن العملاء ولا يمكن تفعيلها. حدد سعر كل ملصق على حدة أدناه — لا توجد أسعار افتراضية.')}</span></div>` : ''}
        <div class="a-toolbar"><div class="chips">${[['', 'All', 'الكل'], ['sticker', 'Stickers', 'ملصقات'], ['option', 'Design options', 'خيارات التصميم'], ['unpriced', 'Unpriced', 'بدون سعر'], ['active', 'Active', 'مفعّلة']].map(([k, en, ar]) => `<button class="chip ${f === k ? 'on' : ''}" data-f="${k}">${L(en, ar)}</button>`).join('')}</div><div class="grow" style="flex:1"></div><button class="btn btn-primary" data-new>${icon('plus')} ${L('Add sticker', 'إضافة ملصق')}</button></div>
        <div class="table-wrap"><table class="table"><thead><tr><th></th><th>${L('Name', 'الاسم')}</th><th>${L('Kind', 'النوع')}</th><th>${L('Available for', 'متاح لـ')}</th><th>${L('Qty', 'الكمية')}</th><th class="num">${L('Price (JOD)', 'السعر (دينار)')}</th><th>${L('Active', 'مفعّل')}</th><th></th></tr></thead><tbody>${list.map((x) => `<tr>
          <td style="width:60px"><span class="thumb-sm" style="padding:6px">${K.stickerArt(x)}</span></td>
          <td><b>${esc(tr(x, 'name'))}</b><div class="muted small">${x.id}${x.desc_en ? ' · ' + esc(tr(x, 'desc')) : ''}</div></td>
          <td>${x.kind === 'option' ? `<span class="badge badge-info">${L('Design option', 'خيار تصميم')}</span>` : `<span class="badge badge-muted">${L('Sticker', 'ملصق')}</span>`}</td>
          <td class="small">${x.productTypes.map(K.typeName).join(', ') || '—'}</td>
          <td class="small">${x.allowQty === false ? L('Once', 'مرة واحدة') : L('up to ', 'حتى ') + x.maxQty}</td>
          <td class="num"><input class="input" style="height:36px;width:100px;text-align:end" type="number" min="0" step="0.05" data-price="${x.id}" value="${S.stickers.priced(x) ? x.price : ''}" placeholder="${L('Not set', 'غير محدد')}"></td>
          <td><label class="switch" title="${S.stickers.priced(x) ? '' : L('Set a price first', 'حدد السعر أولاً')}"><input type="checkbox" data-active="${x.id}" ${x.active ? 'checked' : ''} ${S.stickers.priced(x) ? '' : 'disabled'}><span></span></label></td>
          <td><div class="actions"><button class="btn btn-ghost btn-xs" data-preview="${x.id}">${icon('eye')}</button><button class="btn btn-ghost btn-xs" data-edit="${x.id}">${icon('edit')}</button>${x.kind === 'option' ? '' : `<button class="btn btn-danger btn-xs" data-del="${x.id}">${icon('trash')}</button>`}</div></td></tr>`).join('')}</tbody></table></div>
        <p class="muted small">${L('Price changes apply to new carts and orders only. Every placed order keeps the sticker prices it was sold at.', 'تغيير الأسعار يطبق على السلال والطلبات الجديدة فقط. كل طلب محفوظ بأسعار الملصقات وقت بيعه.')}</p>`;
    }
    function edit(id) {
      const x = id ? JSON.parse(JSON.stringify(S.stickers.get(id))) : { id: S.uid('st'), kind: 'sticker', name_en: '', name_ar: '', svg: '', image: null, price: null, active: false, productTypes: ['hoodie', 'tshirt'], allowQty: true, maxQty: 5, desc_en: '', desc_ar: '' };
      const m = K.modal({ title: id ? L('Edit sticker', 'تعديل الملصق') : L('New sticker', 'ملصق جديد'), size: 'md', body: `<form class="form-grid" data-sf novalidate>
        <label class="field"><span>${L('Name (English)', 'الاسم (إنجليزي)')} *</span><input class="input" name="name_en" value="${esc(x.name_en)}"></label>
        <label class="field"><span>${L('Name (Arabic)', 'الاسم (عربي)')} *</span><input class="input" dir="rtl" name="name_ar" value="${esc(x.name_ar)}"></label>
        <label class="field"><span>${L('Price (JOD)', 'السعر (دينار)')}</span><input class="input" type="number" min="0" step="0.05" name="price" value="${S.stickers.priced(x) ? x.price : ''}" placeholder="${L('Required to activate', 'مطلوب للتفعيل')}"></label>
        <div class="field"><span>${L('Available for', 'متاح لـ')}</span><div class="color-picks">${D.PRODUCT_TYPES.map((t) => `<label><input type="checkbox" name="types" value="${t.id}" ${x.productTypes.includes(t.id) ? 'checked' : ''}><i style="background:var(--accent)"></i>${L(t.en, t.ar)}</label>`).join('')}</div></div>
        <label class="set-row"><span>${L('Customer can choose quantity', 'العميل يختار الكمية')}</span><span class="switch"><input type="checkbox" name="allowQty" ${x.allowQty !== false ? 'checked' : ''}><span></span></span></label>
        <label class="field"><span>${L('Max quantity per piece', 'أقصى كمية للقطعة')}</span><input class="input" type="number" min="1" max="50" name="maxQty" value="${x.maxQty || 5}"></label>
        <label class="set-row full"><span>${L('Active (visible to customers)', 'مفعّل (ظاهر للعملاء)')}</span><span class="switch"><input type="checkbox" name="active" ${x.active ? 'checked' : ''}><span></span></span></label>
        <div class="field full"><span>${L('Sticker image', 'صورة الملصق')}</span><div class="row" style="align-items:flex-start"><span class="thumb-sm" style="width:90px;height:90px;padding:10px" data-prev>${K.stickerArt(x)}</span><div class="stack" style="gap:8px"><input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" data-img class="input" style="height:auto;padding:8px"><span class="muted small">${L('PNG with transparent background recommended. Stored in this browser for the demo (Supabase Storage in production).', 'يفضّل PNG بخلفية شفافة. تُحفظ في المتصفح للتجربة (Supabase Storage في الإنتاج).')}</span></div></div></div>
        <p class="field-err full" data-err></p></form>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-save>${L('Save sticker', 'حفظ الملصق')}</button>` });
      const fm = $('[data-sf]', m.el);
      $('[data-img]', m.el).addEventListener('change', (e) => { const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); const sc = Math.min(1, 500 / Math.max(im.width, im.height)); c.width = im.width * sc; c.height = im.height * sc; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); x.image = c.toDataURL('image/png'); $('[data-prev]', m.el).innerHTML = K.stickerArt(x); }; im.src = r.result; }; r.readAsDataURL(file); });
      $('[data-save]', m.el).onclick = () => {
        const v = (n) => fm.elements[n].value.trim(); const types = $$('input[name="types"]:checked', fm).map((i) => i.value); const err = $('[data-err]', m.el);
        const price = v('price') === '' ? null : Math.round(+v('price') * 100) / 100;
        if (!v('name_en') || !v('name_ar')) { err.textContent = L('Both names are required.', 'الاسمان مطلوبان.'); return; }
        if (price !== null && !(price >= 0)) { err.textContent = L('Enter a valid price.', 'أدخل سعراً صحيحاً.'); return; }
        if (!x.svg && !x.image) { err.textContent = L('Upload an image for the sticker.', 'ارفع صورة للملصق.'); return; }
        if (!types.length) { err.textContent = L('Choose at least one product type.', 'اختر نوع منتج واحداً على الأقل.'); return; }
        Object.assign(x, { name_en: v('name_en'), name_ar: v('name_ar'), price, productTypes: types, allowQty: fm.elements.allowQty.checked, maxQty: Math.max(1, +v('maxQty') || 1), active: fm.elements.active.checked });
        const res = S.stickers.upsert(x);
        if (!res.ok) { err.textContent = L('Set a price before activating this sticker.', 'حدد السعر قبل تفعيل الملصق.'); return; }
        m.close(); K.toast(L('Sticker saved', 'تم حفظ الملصق')); draw();
      };
    }
    function preview(id) {
      const x = S.stickers.get(id);
      K.modal({ title: L('Preview — ', 'معاينة — ') + tr(x, 'name'), size: 'md', body: `<div class="grid-2">${D.PRODUCT_TYPES.map((t) => `<figure style="margin:0;text-align:center"><div style="position:relative;max-width:260px;margin:0 auto">${K.hoodieSVG({ color: 'black', garment: t.id, plain: true })}<div style="position:absolute;left:38%;top:30%;width:24%">${K.stickerArt(x)}</div></div><figcaption class="muted small">${L(t.en, t.ar)} · ${x.productTypes.includes(t.id) ? (S.stickers.priced(x) ? '+' + money(x.price) : L('price not set', 'السعر غير محدد')) : L('not available', 'غير متاح')}</figcaption></figure>`).join('')}</div>` });
    }
    draw();
    body.addEventListener('click', async (e) => {
      const fb = e.target.closest('[data-f]'); if (fb) { f = fb.dataset.f; draw(); }
      if (e.target.closest('[data-new]')) edit(null);
      const ed = e.target.closest('[data-edit]'); if (ed) edit(ed.dataset.edit);
      const pv = e.target.closest('[data-preview]'); if (pv) preview(pv.dataset.preview);
      const del = e.target.closest('[data-del]'); if (del && await K.confirmDialog(L('Delete this sticker? Past orders keep their saved copy.', 'حذف هذا الملصق؟ الطلبات السابقة تحتفظ بنسختها المحفوظة.'), { danger: true, okText: L('Delete', 'حذف') })) { S.stickers.remove(del.dataset.del); draw(); }
    });
    body.addEventListener('change', (e) => {
      const p = e.target.closest('[data-price]'); if (p) { const x = { ...S.stickers.get(p.dataset.price) }; const v = p.value.trim(); x.price = v === '' ? null : Math.round(+v * 100) / 100; if (x.price === null) x.active = false; if (x.price !== null && !(x.price >= 0)) { K.toast(L('Invalid price', 'سعر غير صحيح'), 'error'); return; } S.stickers.upsert(x); K.toast(L('Price saved: ', 'تم حفظ السعر: ') + tr(x, 'name')); draw(); }
      const a = e.target.closest('[data-active]'); if (a) { const x = { ...S.stickers.get(a.dataset.active), active: a.checked }; const r = S.stickers.upsert(x); if (!r.ok) { a.checked = false; K.toast(L('Set a price first', 'حدد السعر أولاً'), 'error'); return; } K.toast(x.active ? L('Sticker is live', 'الملصق متاح الآن') : L('Sticker hidden', 'تم إخفاء الملصق'), 'info'); draw(); }
    });
  }

  /* ================= PRICING SETTINGS ================= */
  function pricingPage(body) {
    function draw() {
      const P = S.settings().pricing; const T = P.types; const fee = P.deliveryFee; const set = S.deliveryConfigured();
      body.innerHTML = `${!set ? `<div class="hint-box">${icon('alert')}<span><b>${L('Delivery fee not configured.', 'رسوم التوصيل غير محددة.')}</b> ${L('Checkout is blocked for customers until you enter the fixed delivery fee below.', 'إتمام الطلب متوقف للعملاء حتى تدخل رسوم التوصيل الثابتة أدناه.')}</span></div>` : ''}
        <div class="a-grid even" style="align-items:start">
        <form class="card" data-types><div class="card-head"><h3>${L('Base prices & manufacturing costs', 'الأسعار الأساسية وتكاليف التصنيع')}</h3><span class="badge badge-warn">${icon('shield')} ${L('Costs are private', 'التكاليف سرية')}</span></div>
          <div class="table-wrap" style="border:0"><table class="table"><thead><tr><th>${L('Product type', 'نوع المنتج')}</th><th class="num">${L('Selling price', 'سعر البيع')}</th><th class="num">${L('Manufacturing cost', 'تكلفة التصنيع')}</th><th class="num">${L('Base margin', 'الهامش الأساسي')}</th></tr></thead><tbody>
          ${D.PRODUCT_TYPES.map((t) => `<tr><td><b>${L(t.en, t.ar)}</b></td><td class="num"><input class="input" style="height:38px;width:110px;text-align:end" type="number" step="0.5" min="0" name="base_${t.id}" value="${T[t.id].base}"></td><td class="num"><input class="input" style="height:38px;width:110px;text-align:end" type="number" step="0.5" min="0" name="cost_${t.id}" value="${T[t.id].cost}"></td><td class="num">${money(T[t.id].base - T[t.id].cost)} · ${Math.round((1 - T[t.id].cost / T[t.id].base) * 100)}%</td></tr>`).join('')}</tbody></table></div>
          <p class="muted small">${L('Manufacturing costs are only shown in the admin (pricing, analytics, order details). Customers never see them. In production they live in an admin-only table protected by Row Level Security.', 'تكاليف التصنيع تظهر في الإدارة فقط (الأسعار، التحليلات، تفاصيل الطلب) ولا يراها العملاء أبداً. في الإنتاج تُحفظ في جدول خاص بالإدارة محمي بسياسات RLS.')}</p>
          <button class="btn btn-primary">${L('Save prices & costs', 'حفظ الأسعار والتكاليف')}</button></form>
        <div class="stack">
          <form class="card stack" data-fee><div class="card-head" style="margin:0"><h3>${L('Delivery fee — all of Jordan', 'رسوم التوصيل — كل الأردن')}</h3>${set ? `<span class="badge badge-ok">${money(fee)}</span>` : `<span class="badge badge-warn">${L('Not configured', 'غير محددة')}</span>`}</div>
            <label class="field"><span>${L('Fixed delivery fee (JOD) — same for every governorate, city and area', 'رسوم ثابتة (دينار) — نفس المبلغ لكل المحافظات والمدن والمناطق')}</span><input class="input" type="number" min="0" step="0.25" name="fee" value="${set ? fee : ''}" placeholder="${L('Enter the amount', 'أدخل المبلغ')}"></label>
            <div class="row"><button class="btn btn-primary">${L('Save delivery fee', 'حفظ رسوم التوصيل')}</button>${set ? `<button type="button" class="btn btn-ghost btn-sm" data-unset>${L('Clear (pause orders)', 'مسح (إيقاف الطلبات)')}</button>` : ''}</div>
            <span class="muted small">${L('Saved on each order when it’s placed — changing it later never alters existing orders.', 'تُحفظ مع كل طلب عند إنشائه — تغييرها لاحقاً لا يغيّر الطلبات السابقة.')}</span></form>
          <form class="card stack" data-nc><h3 style="margin:0">${L('New customer discount', 'خصم العميل الجديد')}</h3>
            <label class="field"><span>${L('Discount on the first order (%)', 'الخصم على الطلب الأول (%)')}</span><input class="input" type="number" min="0" max="90" name="pct" value="${P.newCustomerDiscount.pct}"></label>
            <label class="field"><span>${L('Who gets it', 'من يحصل عليه')}</span><select class="select" name="scope"><option value="referred" ${P.newCustomerDiscount.scope === 'referred' ? 'selected' : ''}>${L('First order with a valid referral code', 'الطلب الأول مع كود إحالة صحيح')}</option><option value="all" ${P.newCustomerDiscount.scope === 'all' ? 'selected' : ''}>${L('Every first order', 'كل طلب أول')}</option></select></label>
            <button class="btn btn-primary">${L('Save discount', 'حفظ الخصم')}</button></form>
        </div></div>
        <div class="card"><div class="card-head"><h3>${L('Individual sticker prices', 'أسعار الملصقات')}</h3><a class="btn btn-ghost btn-sm" href="${url('admin-stickers.html')}">${icon('edit')} ${L('Manage stickers', 'إدارة الملصقات')}</a></div>
          <div class="table-wrap" style="border:0"><table class="table"><thead><tr><th></th><th>${L('Sticker / option', 'الملصق / الخيار')}</th><th>${L('For', 'لـ')}</th><th class="num">${L('Price', 'السعر')}</th><th>${L('Status', 'الحالة')}</th></tr></thead><tbody>${S.stickers.list().map((x) => `<tr><td style="width:50px"><span class="thumb-sm" style="width:36px;height:36px;padding:4px">${K.stickerArt(x)}</span></td><td>${esc(tr(x, 'name'))}</td><td class="small">${x.productTypes.map(K.typeName).join(', ')}</td><td class="num"><input class="input" style="height:34px;width:100px;text-align:end" type="number" min="0" step="0.05" data-sp="${x.id}" value="${S.stickers.priced(x) ? x.price : ''}" placeholder="${L('Not set', 'غير محدد')}"></td><td>${x.active && S.stickers.priced(x) ? K.badge('active') : `<span class="badge badge-muted">${S.stickers.priced(x) ? L('Inactive', 'غير مفعّل') : L('Needs price', 'يحتاج سعراً')}</span>`}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><div class="card-head"><h3>${L('Price change log', 'سجل تغييرات الأسعار')}</h3></div>${S.db.priceLog.length ? S.db.priceLog.slice(0, 15).map((x) => `<div class="alert-row info">${icon('clock')}<span><b>${esc(x.what)}</b> · ${K.date(x.at, true)}${x.what.startsWith('sticker') ? ` · ${x.from ?? '—'} → ${x.to ?? '—'}` : ''}</span></div>`).join('') : `<p class="muted small">${L('No changes yet.', 'لا توجد تغييرات بعد.')}</p>`}</div>`;
    }
    draw();
    body.addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; const P = S.settings().pricing;
      if (f.matches('[data-types]')) { const types = {}; for (const t of D.PRODUCT_TYPES) { const b = +f['base_' + t.id].value, c = +f['cost_' + t.id].value; if (!(b > 0) || !(c >= 0)) { K.toast(L('Enter valid prices and costs.', 'أدخل أسعاراً وتكاليف صحيحة.'), 'error'); return; } types[t.id] = { base: Math.round(b * 100) / 100, cost: Math.round(c * 100) / 100 }; } S.savePricing({ types }); K.toast(L('Prices saved — new orders use them immediately.', 'تم الحفظ — الطلبات الجديدة تستخدمها فوراً.')); }
      if (f.matches('[data-fee]')) { const v = f.fee.value.trim(); if (v === '' || !(+v >= 0)) { f.fee.classList.add('invalid'); K.toast(L('Enter the delivery fee amount.', 'أدخل مبلغ رسوم التوصيل.'), 'error'); return; } S.savePricing({ deliveryFee: Math.round(+v * 100) / 100 }); K.toast(L('Delivery fee saved — checkout is open.', 'تم حفظ رسوم التوصيل — إتمام الطلب متاح.')); }
      if (f.matches('[data-nc]')) { S.savePricing({ newCustomerDiscount: { pct: Math.max(0, Math.min(90, +f.pct.value || 0)), scope: f.scope.value } }); K.toast(L('New customer discount saved', 'تم حفظ خصم العميل الجديد')); }
      draw();
    });
    body.addEventListener('click', async (e) => { if (e.target.closest('[data-unset]') && await K.confirmDialog(L('Clear the delivery fee? Customers won’t be able to place orders until you set it again.', 'مسح رسوم التوصيل؟ لن يتمكن العملاء من الطلب حتى تحددها مجدداً.'), { danger: true, okText: L('Clear', 'مسح') })) { S.savePricing({ deliveryFee: null }); draw(); } });
    body.addEventListener('change', (e) => { const p = e.target.closest('[data-sp]'); if (!p) return; const x = { ...S.stickers.get(p.dataset.sp) }; const v = p.value.trim(); x.price = v === '' ? null : Math.round(+v * 100) / 100; if (x.price === null) x.active = false; S.stickers.upsert(x); K.toast(L('Price saved: ', 'تم حفظ السعر: ') + tr(x, 'name')); draw(); });
  }

  /* ================= LOYALTY SETTINGS ================= */
  function loyaltyPage(body) {
    const PT = { earn: 'earn', earn_reversal: 'reversal', redeem: 'redeem', redeem_refund: 'redeem refund', referral: 'referral', bonus: 'bonus', admin: 'admin' };
    let f = '';
    function draw() {
      const Lp = S.settings().loyalty; const tx = S.ledger.pointsTx().filter((t) => !f || t.type === f);
      const all = S.db.pointsTx; const sumT = (types) => all.filter((t) => types.includes(t.type)).reduce((s, t) => s + t.amount, 0);
      const outstanding = all.reduce((s, t) => s + t.amount, 0);
      body.innerHTML = `<div class="kpis"><div class="stat"><span class="k">${L('Points outstanding', 'النقاط القائمة')}</span><span class="v">${outstanding.toLocaleString()}</span><span class="d" style="color:var(--muted)">≈ ${money(outstanding / Lp.redeemRate)} ${L('liability', 'التزام')}</span></div><div class="stat"><span class="k">${L('Earned (net)', 'المكتسب (صافي)')}</span><span class="v">${(sumT(['earn', 'referral', 'bonus']) + sumT(['earn_reversal'])).toLocaleString()}</span></div><div class="stat"><span class="k">${L('Redeemed (net)', 'المستبدل (صافي)')}</span><span class="v">${(-(sumT(['redeem']) + sumT(['redeem_refund']))).toLocaleString()}</span></div><div class="stat"><span class="k">${L('Status', 'الحالة')}</span><span class="v" style="font-size:20px">${Lp.enabled ? K.badge('active') : `<span class="badge badge-bad">${L('Paused', 'متوقف')}</span>`}</span></div></div>
        <div class="a-grid" style="align-items:start"><div class="card"><div class="card-head"><h3>${L('Transaction history', 'سجل المعاملات')}</h3><select class="select" data-ft style="height:36px;width:auto"><option value="">${L('All types', 'كل الأنواع')}</option>${Object.keys(PT).map((k) => `<option value="${k}" ${k === f ? 'selected' : ''}>${PT[k]}</option>`).join('')}</select></div>
          <div class="table-wrap" style="border:0;max-height:560px"><table class="table"><thead><tr><th>${L('Date', 'التاريخ')}</th><th>${L('Customer', 'العميل')}</th><th>${L('Type', 'النوع')}</th><th>${L('Note', 'ملاحظة')}</th><th class="num">${L('Points', 'النقاط')}</th></tr></thead><tbody>${tx.map((t) => `<tr><td class="muted small">${K.date(t.createdAt, true)}</td><td>${esc(custName(t.customerId))}</td><td><span class="badge badge-muted">${PT[t.type] || t.type}</span></td><td class="small">${esc(t.note)}</td><td class="num ${t.amount >= 0 ? 'amt-pos' : 'amt-neg'}">${t.amount >= 0 ? '+' : ''}${t.amount}</td></tr>`).join('')}</tbody></table></div></div>
        <form class="card stack" data-lf><h3 style="margin:0">${L('Loyalty settings', 'إعدادات الولاء')}</h3>
          <label class="set-row"><span>${L('Loyalty programme enabled', 'برنامج الولاء مفعّل')}</span><span class="switch"><input type="checkbox" name="enabled" ${Lp.enabled ? 'checked' : ''}><span></span></span></label>
          <label class="field"><span>${L('Points per 1 JOD of eligible product price', 'نقاط لكل دينار من سعر المنتج المؤهل')}</span><input class="input" type="number" min="0" step="1" name="perJOD" value="${Lp.perJOD}"></label>
          <label class="field"><span>${L('Points needed for 1 JOD discount', 'نقاط مقابل دينار خصم')}</span><input class="input" type="number" min="1" step="1" name="redeemRate" value="${Lp.redeemRate}"></label>
          <div class="field"><span>${L('Eligible product types', 'أنواع المنتجات المؤهلة')}</span><div class="color-picks">${D.PRODUCT_TYPES.map((t) => `<label><input type="checkbox" name="types" value="${t.id}" ${Lp.eligibleTypes.includes(t.id) ? 'checked' : ''}><i style="background:var(--accent)"></i>${L(t.en, t.ar)}</label>`).join('')}</div></div>
          <label class="field"><span>${L('Award points when order is', 'منح النقاط عندما يصبح الطلب')}</span><select class="select" name="awardStatus"><option value="delivered">${esc(K.statusLabel('delivered'))}</option></select></label>
          <label class="field"><span>${L('…plus waiting period (days, e.g. return window)', '…بالإضافة لفترة انتظار (أيام، مثل فترة الإرجاع)')}</span><input class="input" type="number" min="0" max="60" name="awardDelayDays" value="${Lp.awardDelayDays}"></label>
          <label class="field"><span>${L('Max share of eligible products payable with points (%)', 'أقصى نسبة من المنتجات المؤهلة تُدفع بالنقاط (%)')}</span><input class="input" type="number" min="0" max="100" name="maxRedeemPct" value="${Lp.maxRedeemPct}"></label>
          <label class="field"><span>${L('Referral bonus points (optional)', 'نقاط مكافأة الإحالة (اختياري)')}</span><input class="input" type="number" min="0" name="referralBonus" value="${Lp.referralBonus}"></label>
          <label class="field"><span>${L('Sign-up bonus points (optional)', 'نقاط ترحيبية عند التسجيل (اختياري)')}</span><input class="input" type="number" min="0" name="signupBonus" value="${Lp.signupBonus}"></label>
          <button class="btn btn-primary">${L('Save loyalty settings', 'حفظ إعدادات الولاء')}</button>
          <div class="hint-box info">${icon('info')}<span>${L('Rounding: points = eligible subtotal × points-per-JOD, rounded DOWN to a whole number. Eligible subtotal = hoodie/tee lines incl. stickers, after product discounts, before delivery. Rates are saved on each order, so changes apply to new orders only.', 'التقريب: النقاط = المجموع المؤهل × نقاط/دينار، مقربة للأسفل لعدد صحيح. المجموع المؤهل = الهوديات/التيشيرتات شاملة الملصقات بعد خصومات المنتجات وقبل التوصيل. المعدلات تُحفظ مع كل طلب، لذا التغيير يطبق على الطلبات الجديدة فقط.')}</span></div></form></div>`;
    }
    draw();
    body.addEventListener('change', (e) => { if (e.target.matches('[data-ft]')) { f = e.target.value; draw(); } });
    body.addEventListener('submit', (e) => { e.preventDefault(); const fm = e.target; const types = $$('input[name="types"]:checked', fm).map((i) => i.value);
      S.saveSettings({ loyalty: { enabled: fm.enabled.checked, perJOD: Math.max(0, Math.floor(+fm.perJOD.value || 0)), redeemRate: Math.max(1, Math.floor(+fm.redeemRate.value || 1)), eligibleTypes: types, awardStatus: 'delivered', awardDelayDays: Math.max(0, +fm.awardDelayDays.value || 0), maxRedeemPct: Math.max(0, Math.min(100, +fm.maxRedeemPct.value || 0)), referralBonus: Math.max(0, +fm.referralBonus.value || 0), signupBonus: Math.max(0, +fm.signupBonus.value || 0) } });
      K.toast(L('Loyalty settings saved', 'تم حفظ إعدادات الولاء')); draw(); });
  }

  /* ================= WALLET ================= */
  function wallet(body) {
    const TY = ['referral', 'topup', 'purchase', 'reward', 'adjustment', 'reversal', 'payout'];
    let f = '';
    function draw() {
      const custs = S.db.customers.map((c) => ({ c, b: S.ledger.walletBalance(c.id) })).filter((x) => x.b !== 0 || x.c.role !== 'guest').sort((a, b) => b.b - a.b);
      const total = custs.reduce((s, x) => s + x.b, 0); const tx = S.ledger.walletTx().filter((t) => !f || t.type === f);
      const W = S.settings().wallet;
      body.innerHTML = `<div class="kpis"><div class="stat"><span class="k">${L('Outstanding balances', 'الأرصدة القائمة')}</span><span class="v">${money(total)}</span><span class="d muted" style="color:var(--muted)">${L('store liability', 'التزام على المتجر')}</span></div><div class="stat"><span class="k">${L('Referral payouts', 'مكافآت الإحالة')}</span><span class="v">${money(S.db.walletTx.filter((t) => t.type === 'referral').reduce((s, t) => s + t.amount, 0))}</span></div><div class="stat"><span class="k">${L('Used on orders', 'المستخدم في الطلبات')}</span><span class="v">${money(Math.abs(S.db.walletTx.filter((t) => t.type === 'purchase').reduce((s, t) => s + t.amount, 0)))}</span></div><div class="stat"><span class="k">${L('Transactions', 'المعاملات')}</span><span class="v">${S.db.walletTx.length}</span></div></div>
        <div class="a-grid"><div class="card"><div class="card-head"><h3>${L('Ledger', 'سجل المعاملات')}</h3><select class="select" data-ft style="height:36px;width:auto"><option value="">${L('All types', 'كل الأنواع')}</option>${TY.map((t) => `<option ${t === f ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="table-wrap" style="border:0;max-height:520px"><table class="table"><thead><tr><th>${L('Date', 'التاريخ')}</th><th>${L('Customer', 'العميل')}</th><th>${L('Type', 'النوع')}</th><th>${L('Note', 'ملاحظة')}</th><th class="num">${L('Amount', 'المبلغ')}</th></tr></thead><tbody>${tx.map((t) => `<tr><td class="muted small">${K.date(t.createdAt, true)}</td><td>${esc(custName(t.customerId))}</td><td><span class="badge badge-muted">${t.type}</span></td><td class="small">${esc(t.note)}</td><td class="num ${t.amount >= 0 ? 'amt-pos' : 'amt-neg'}">${t.amount >= 0 ? '+' : '−'}${money(Math.abs(t.amount))}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="stack"><form class="card stack" data-add><h3 style="margin:0">${L('Add transaction (demo)', 'إضافة معاملة (تجريبي)')}</h3>
            <select class="select" name="cid">${S.db.customers.filter((c) => c.role !== 'guest').map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
            <select class="select" name="type"><option value="adjustment">adjustment</option><option value="reward">reward</option><option value="topup">topup</option><option value="payout">payout (${L('settlement', 'تسوية')})</option></select>
            <input class="input" type="number" step="0.5" name="amount" placeholder="${L('Amount (use − for debit)', 'المبلغ (استخدم − للخصم)')}" required>
            <input class="input" name="note" placeholder="${L('Note / reason', 'ملاحظة / سبب')}" required>
            <button class="btn btn-primary">${L('Add to ledger', 'إضافة للسجل')}</button></form>
            <div class="card"><div class="card-head"><h3>${L('Balances', 'الأرصدة')}</h3><button class="btn btn-ghost btn-xs" data-settle>${L('Settle all referral earnings', 'تسوية كل أرباح الإحالة')}</button></div>${custs.slice(0, 10).map((x) => `<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${esc(x.c.name)}</span><b>${money(x.b)}</b></div>`).join('')}</div>
            <form class="card stack" data-wset><h3 style="margin:0">${L('Wallet rules', 'قواعد المحفظة')}</h3><label class="field"><span>${L('Max % of order payable by wallet', 'أقصى نسبة من الطلب بالمحفظة')}</span><input class="input" type="number" min="0" max="100" name="maxUsePct" value="${W.maxUsePct}"></label><label class="set-row"><span>${L('Allow demo top-ups', 'السماح بالشحن التجريبي')}</span><span class="switch"><input type="checkbox" name="allowTopup" ${W.allowTopup ? 'checked' : ''}><span></span></span></label><button class="btn btn-ghost">${L('Save', 'حفظ')}</button></form></div></div>`;
    }
    draw();
    body.addEventListener('change', (e) => { if (e.target.matches('[data-ft]')) { f = e.target.value; draw(); } });
    body.addEventListener('submit', (e) => {
      e.preventDefault(); const fm = e.target;
      if (fm.matches('[data-add]')) { const a = parseFloat(fm.amount.value); if (!a || !fm.note.value.trim()) { K.toast(L('Amount and note are required.', 'المبلغ والملاحظة مطلوبان.'), 'error'); return; } S.ledger.wallet(fm.cid.value, a, fm.type.value, fm.note.value.trim()); K.toast(L('Transaction recorded', 'تم تسجيل المعاملة')); draw(); }
      if (fm.matches('[data-wset]')) { S.saveSettings({ wallet: { maxUsePct: +fm.maxUsePct.value, allowTopup: fm.allowTopup.checked } }); K.toast(L('Wallet rules saved', 'تم حفظ القواعد')); }
    });
    body.addEventListener('click', async (e) => { if (!e.target.closest('[data-settle]')) return;
      const due = S.db.customers.map((c) => ({ c, amt: Math.min(S.ledger.walletBalance(c.id), S.referral.earnings(c.id)) })).filter((x) => x.amt > 0);
      if (!due.length) { K.toast(L('Nothing to settle.', 'لا يوجد ما يُسوّى.'), 'info'); return; }
      if (await K.confirmDialog(L(`Record cash payouts for ${due.length} customers (${money(due.reduce((s, x) => s + x.amt, 0))})? This debits their wallets.`, `تسجيل دفعات نقدية لـ ${due.length} عملاء (${money(due.reduce((s, x) => s + x.amt, 0))})؟ سيتم الخصم من محافظهم.`), { okText: L('Settle', 'تسوية') })) { due.forEach((x) => S.ledger.wallet(x.c.id, -x.amt, 'payout', 'Referral earnings settled (demo payout)')); K.toast(L('Settlement recorded', 'تم تسجيل التسوية')); draw(); } });
  }

  /* ================= PRODUCTION (admin view) ================= */
  function production(body) {
    let f = '';
    function draw() {
      const J = S.db.productionJobs; const list = J.filter((j) => !f || j.status === f);
      const c = (s) => J.filter((j) => j.status === s).length;
      body.innerHTML = `<div class="kpis">${['new', 'printing', 'quality', 'done'].map((s) => `<div class="stat"><span class="k">${K.badge(s)}</span><span class="v">${c(s)}</span></div>`).join('')}</div>
        <div class="a-toolbar"><select class="select" data-f><option value="">${L('All statuses', 'كل الحالات')}</option>${['new', 'printing', 'quality', 'done', 'cancelled'].map((s) => `<option value="${s}" ${s === f ? 'selected' : ''}>${esc(K.statusLabel(s))}</option>`).join('')}</select><a class="btn btn-primary" href="${url('production-index.html')}">${icon('factory')} ${L('Open production board', 'افتح لوحة الإنتاج')}</a></div>
        ${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th></th><th>${L('Job', 'المهمة')}</th><th>${L('Order', 'الطلب')}</th><th>${L('Spec', 'المواصفات')}</th><th>${L('Priority', 'الأولوية')}</th><th>${L('Station', 'المحطة')}</th><th>${L('Admin note', 'ملاحظة الإدارة')}</th><th>${L('Status', 'الحالة')}</th></tr></thead><tbody>${list.map((j) => { const o = S.order(j.orderId); const it = o?.items[j.itemIndex] || {}; return `<tr><td><span class="thumb-sm">${K.itemArt(it)}</span></td><td><a class="link mono" href="${url('production-job-details.html?id=' + j.id)}">${j.id}</a><div class="muted small">${K.date(j.createdAt)}</div></td><td class="mono small"><a class="link" href="${url('admin-orders.html?id=' + j.orderId)}">${j.orderId}</a></td><td class="small">${esc(K.colorName(j.color))} · ${j.size} · ×${j.qty}</td><td><select class="select" data-prio="${j.id}" style="height:34px;width:auto"><option value="normal" ${j.priority === 'normal' ? 'selected' : ''}>${L('Normal', 'عادية')}</option><option value="high" ${j.priority === 'high' ? 'selected' : ''}>${L('High', 'عالية')}</option></select></td><td><select class="select" data-station="${j.id}" style="height:34px;width:auto">${['', 'Print Station 1', 'Print Station 2', 'Embroidery'].map((s) => `<option value="${s}" ${s === j.assignedTo ? 'selected' : ''}>${s || '—'}</option>`).join('')}</select></td><td><input class="input" style="height:34px;min-width:180px" data-note="${j.id}" value="${esc(j.adminNotes || '')}" placeholder="${L('Note for production', 'ملاحظة للإنتاج')}"></td><td>${K.badge(j.status)}</td></tr>`; }).join('')}</tbody></table></div>` : K.empty('factory', L('No production jobs', 'لا توجد مهام إنتاج'), L('Custom studio orders create jobs automatically.', 'طلبات الاستوديو المخصصة تنشئ مهام تلقائياً.'))}`;
    }
    draw();
    body.addEventListener('change', (e) => {
      if (e.target.matches('[data-f]')) { f = e.target.value; draw(); return; }
      const id = e.target.dataset.prio || e.target.dataset.station || e.target.dataset.note; if (!id) return;
      const j = S.db.productionJobs.find((x) => x.id === id);
      if (e.target.dataset.prio) j.priority = e.target.value; if (e.target.dataset.station) j.assignedTo = e.target.value; if (e.target.dataset.note) j.adminNotes = e.target.value;
      S.save(); K.toast(L('Job updated', 'تم تحديث المهمة'));
    });
  }

  /* ================= ANALYTICS ================= */
  function analytics(body) {
    const O = live(); const rev = O.reduce((s, o) => s + o.total, 0);
    const byCat = D.CATEGORIES.map((c) => ({ label: L(c.en, c.ar), value: S.round(O.reduce((s, o) => s + o.items.filter((i) => S.products.get(i.productId)?.category === c.id).reduce((a, i) => a + i.price * i.qty, 0), 0)) }));
    const byType = D.PRODUCT_TYPES.map((t) => { const items = O.flatMap((o) => o.items.filter((i) => i.productType === t.id)); const rev = items.reduce((a, i) => a + i.unitPrice * (i.qty - (i.returnedQty || 0)), 0); const cost = items.reduce((a, i) => a + i.unitCost * (i.qty - (i.returnedQty || 0)), 0); return { t, rev: S.round(rev), cost: S.round(cost), units: items.reduce((a, i) => a + i.qty, 0), stick: S.round(items.reduce((a, i) => a + i.stickersPerUnit * i.qty, 0)) }; });
    byCat.push({ label: L('Custom', 'مخصص'), value: S.round(O.reduce((s, o) => s + o.items.filter((i) => i.type === 'custom').reduce((a, i) => a + i.price * i.qty, 0), 0)), alt: true });
    const cities = {}; O.forEach((o) => { cities[o.shipping.city] = (cities[o.shipping.city] || 0) + o.total; });
    const pay = ['cod'].map((p) => ({ label: K.payLabel(p), value: S.db.orders.filter((o) => o.payment === p).length }));
    const colorsSold = {}; O.forEach((o) => o.items.forEach((i) => { colorsSold[i.color] = (colorsSold[i.color] || 0) + i.qty; }));
    const topC = S.db.customers.map((c) => ({ label: c.name, value: S.round(S.ordersFor(c.id).filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)) })).sort((a, b) => b.value - a.value).slice(0, 5);
    const weeks = Array.from({ length: 8 }, (_, i) => { const end = new Date(); end.setHours(23, 59, 59); end.setDate(end.getDate() - (7 - i) * 7); const start = new Date(end.getTime() - 7 * 864e5); return { label: K.date(start), short: (i + 1) + '', value: S.round(O.filter((o) => new Date(o.createdAt) > start && new Date(o.createdAt) <= end).reduce((s, o) => s + o.total, 0)) }; });
    const funnel = [[L('Store visits (demo)', 'زيارات المتجر (تجريبي)'), 4820], [L('Product views', 'مشاهدات المنتجات'), 2310], [L('Added to bag', 'إضافة للسلة'), 412], [L('Checkouts started', 'بدء الدفع'), 168], [L('Orders', 'الطلبات'), S.db.orders.length]];
    body.innerHTML = `<div class="kpis"><div class="stat"><span class="k">${L('Revenue', 'الإيرادات')}</span><span class="v">${money(rev)}</span></div><div class="stat"><span class="k">${L('Average order value', 'متوسط قيمة الطلب')}</span><span class="v">${money(O.length ? rev / O.length : 0)}</span></div><div class="stat"><span class="k">${L('Custom share', 'حصة المخصص')}</span><span class="v">${Math.round(byCat[byCat.length - 1].value / (rev || 1) * 100)}%</span></div><div class="stat"><span class="k">${L('Repeat customers', 'العملاء المتكررون')}</span><span class="v">${S.db.customers.filter((c) => S.ordersFor(c.id).length > 1).length}</span></div></div>
      <div class="card"><div class="card-head"><h3>${L('Hoodies vs T-shirts', 'الهوديات مقابل التيشيرتات')} 🔒</h3><span class="muted small">${L('from order snapshots', 'من لقطات الطلبات')}</span></div><div class="table-wrap" style="border:0"><table class="table"><thead><tr><th>${L('Type', 'النوع')}</th><th class="num">${L('Units', 'القطع')}</th><th class="num">${L('Revenue', 'الإيراد')}</th><th class="num">${L('of which stickers', 'منها ملصقات')}</th><th class="num">${L('Manufacturing cost', 'تكلفة التصنيع')}</th><th class="num">${L('Gross margin', 'الهامش')}</th></tr></thead><tbody>${byType.map((x) => `<tr><td><b>${esc(L(x.t.en, x.t.ar))}</b></td><td class="num">${x.units}</td><td class="num">${money(x.rev)}</td><td class="num">${money(x.stick)}</td><td class="num">${money(x.cost)}</td><td class="num">${money(x.rev - x.cost)} · ${x.rev ? Math.round((1 - x.cost / x.rev) * 100) : 0}%</td></tr>`).join('')}</tbody></table></div></div>
      <div class="a-grid even"><div class="card"><div class="card-head"><h3>${L('Weekly revenue', 'الإيرادات الأسبوعية')}</h3></div>${barChart(weeks, { money: true })}</div><div class="card"><div class="card-head"><h3>${L('Revenue by category', 'الإيرادات حسب التصنيف')}</h3></div>${barChart(byCat.map((x) => ({ ...x, short: x.label.slice(0, 9) })), { money: true })}</div></div>
      <div class="a-grid even"><div class="card"><div class="card-head"><h3>${L('Revenue by city', 'الإيرادات حسب المدينة')}</h3></div>${hbars(Object.entries(cities).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: S.round(v) })), money)}</div>
        <div class="card"><div class="card-head"><h3>${L('Conversion funnel (demo)', 'مسار التحويل (تجريبي)')}</h3></div>${hbars(funnel.map(([l, v]) => ({ label: l, value: v })))}<p class="muted small" style="margin-top:12px">${L('Visit/view numbers are illustrative. Connect an analytics tool (e.g. GA4 or PostHog) for real data.', 'أرقام الزيارات توضيحية. اربط أداة تحليلات (مثل GA4 أو PostHog) للبيانات الحقيقية.')}</p></div></div>
      <div class="a-grid even"><div class="card"><div class="card-head"><h3>${L('Colours sold', 'الألوان المباعة')}</h3></div>${donut(Object.entries(colorsSold).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: K.colorName(k), value: v, color: S.colorById(k).hex })))}</div>
        <div class="card"><div class="card-head"><h3>${L('Payment methods', 'طرق الدفع')}</h3></div>${donut(pay)}<hr><div class="card-head"><h3>${L('Top customers', 'أفضل العملاء')}</h3></div>${hbars(topC, money)}</div></div>`;
  }

  /* ================= SETTINGS ================= */
  function settings(body) {
    function draw() {
      const st = S.settings();
      body.innerHTML = `<div class="a-grid even" style="align-items:start">
        <form class="card" data-store><div class="card-head"><h3>${L('Store', 'المتجر')}</h3></div>
          <div class="form-grid"><label class="field"><span>${L('Store name', 'اسم المتجر')}</span><input class="input" name="storeName" value="${esc(st.storeName)}"></label><label class="field"><span>${L('Currency', 'العملة')}</span><select class="select" name="currency"><option>JOD</option></select></label>
          <label class="field"><span>${L('Email', 'البريد')}</span><input class="input" name="email" value="${esc(st.email)}"></label><label class="field"><span>${L('Phone', 'الهاتف')}</span><input class="input" name="phone" value="${esc(st.phone)}"></label>
          <label class="field"><span>Instagram</span><input class="input" name="instagram" value="${esc(st.instagram)}"></label><label class="set-row"><span>${L('Maintenance banner', 'وضع الصيانة')}<small>${L('Demo flag only', 'علامة تجريبية فقط')}</small></span><span class="switch"><input type="checkbox" name="maintenance" ${st.maintenance ? 'checked' : ''}><span></span></span></label>
          <label class="field full"><span>${L('Announcement bar (English)', 'شريط الإعلان (إنجليزي)')}</span><input class="input" name="announcement_en" value="${esc(st.announcement_en)}"></label><label class="field full"><span>${L('Announcement bar (Arabic)', 'شريط الإعلان (عربي)')}</span><input class="input" dir="rtl" name="announcement_ar" value="${esc(st.announcement_ar)}"></label></div>
          <button class="btn btn-primary" style="margin-top:14px">${L('Save store settings', 'حفظ إعدادات المتجر')}</button></form>
        <div class="stack"><div class="card"><div class="card-head"><h3>${L('Prices, delivery & payment', 'الأسعار والتوصيل والدفع')}</h3></div>
          <div class="set-row"><span>${L('Delivery fee (all Jordan)', 'رسوم التوصيل (كل الأردن)')}</span><b>${S.deliveryConfigured() ? money(st.pricing.deliveryFee) : `<span class="badge badge-warn">${L('Not configured', 'غير محددة')}</span>`}</b></div>
          <div class="set-row"><span>${L('Hoodie / T-shirt base price', 'السعر الأساسي هودي / تيشيرت')}</span><b>${money(st.pricing.types.hoodie.base)} / ${money(st.pricing.types.tshirt.base)}</b></div>
          <div class="set-row"><span>${L('Payment methods', 'طرق الدفع')}</span><b>${K.payLabel('cod')}</b></div>
          <a class="btn btn-primary" style="margin-top:10px" href="${url('admin-pricing.html')}">${L('Open pricing settings', 'فتح إعدادات الأسعار')}</a></div></div></div>
        <div class="a-grid even"><div class="card"><div class="card-head"><h3>${L('Loyalty, referrals & AI', 'الولاء والإحالات والذكاء الاصطناعي')}</h3></div><div class="stack" style="gap:8px"><a class="btn btn-ghost" href="${url('admin-stickers.html')}">${icon('star')} ${L('Stickers', 'الملصقات')}</a><a class="btn btn-ghost" href="${url('admin-rewards.html')}">${icon('gift')} ${L('Loyalty settings', 'إعدادات الولاء')}</a><a class="btn btn-ghost" href="${url('admin-referrals.html')}">${icon('send')} ${L('Referral rules', 'قواعد الإحالة')}</a><a class="btn btn-ghost" href="${url('admin-wallet.html')}">${icon('wallet')} ${L('Wallet rules', 'قواعد المحفظة')}</a><a class="btn btn-ghost" href="${url('admin-ai-management.html')}">${icon('cpu')} ${L('AI settings', 'إعدادات الذكاء الاصطناعي')}</a></div></div>
          <div class="card"><div class="card-head"><h3>${L('Demo data', 'البيانات التجريبية')}</h3></div><p class="muted small">${L('Everything is stored in this browser’s LocalStorage. Export a backup, import one, or reset to defaults.', 'كل شيء محفوظ في LocalStorage لهذا المتصفح. صدّر نسخة احتياطية، أو استوردها، أو أعد الضبط.')}</p>
            <div class="row"><button class="btn btn-ghost" data-export>${icon('download')} ${L('Export JSON', 'تصدير JSON')}</button><label class="btn btn-ghost">${icon('upload')} ${L('Import JSON', 'استيراد JSON')}<input type="file" accept="application/json" data-import hidden></label><button class="btn btn-danger" data-reset>${icon('refresh')} ${L('Reset demo data', 'إعادة الضبط')}</button></div></div></div>`;
    }
    draw();
    body.addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; const st = S.settings();
      if (f.matches('[data-store]')) S.saveSettings({ storeName: f.storeName.value, email: f.email.value, phone: f.phone.value, instagram: f.instagram.value, maintenance: f.maintenance.checked, announcement_en: f.announcement_en.value, announcement_ar: f.announcement_ar.value });

      K.toast(L('Settings saved — live on the storefront.', 'تم الحفظ — مطبق على المتجر.'));
    });
    body.addEventListener('change', (e) => {
      const a = e.target.closest('[data-cact]'); if (a) { S.settings().coupons[+a.dataset.cact].active = a.checked; S.save(); K.toast(L('Coupon updated', 'تم تحديث الكوبون'), 'info'); }
      if (e.target.matches('[data-import]') && e.target.files[0]) { const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!j.products || !j.settings) throw 0; S.storage.set('kylz_db_v1', JSON.stringify(j)); K.toast(L('Imported — reloading…', 'تم الاستيراد — جارِ التحديث…')); setTimeout(() => location.reload(), 600); } catch (err) { K.toast(L('That file is not a KYLZ backup.', 'هذا الملف ليس نسخة KYLZ.'), 'error'); } }; r.readAsText(e.target.files[0]); }
    });
    body.addEventListener('click', async (e) => {
      const d = e.target.closest('[data-cdel]'); if (d && await K.confirmDialog(L('Delete this code?', 'حذف هذا الكود؟'), { danger: true, okText: L('Delete', 'حذف') })) { S.settings().coupons.splice(+d.dataset.cdel, 1); S.save(); draw(); }
      if (e.target.closest('[data-addc]')) {
        const m = K.modal({ title: L('New discount code', 'كود خصم جديد'), size: 'sm', body: `<form class="stack" data-cf><input class="input" name="code" placeholder="CODE" style="text-transform:uppercase" required><select class="select" name="type"><option value="percent">${L('Percent', 'نسبة')}</option><option value="fixed">${L('Fixed JOD', 'مبلغ ثابت')}</option></select><input class="input" type="number" name="value" placeholder="${L('Value', 'القيمة')}" min="1" required><input class="input" type="number" name="min" placeholder="${L('Minimum order (JOD)', 'الحد الأدنى (دينار)')}" min="0" value="0"></form>`, footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-ok>${L('Add', 'إضافة')}</button>` });
        $('[data-ok]', m.el).onclick = () => { const f = $('[data-cf]', m.el); const code = f.code.value.trim().toUpperCase(); if (!code || !(+f.value.value > 0)) { f.code.classList.toggle('invalid', !code); return; } if (S.settings().coupons.some((c) => c.code === code)) { K.toast(L('Code already exists', 'الكود موجود'), 'error'); return; } S.settings().coupons.push({ code, type: f.type.value, value: +f.value.value, min: +f.min.value || 0, active: true }); S.save(); m.close(); draw(); K.toast(L('Code added', 'تمت إضافة الكود')); };
      }
      if (e.target.closest('[data-export]')) { const a2 = document.createElement('a'); a2.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(S.db, null, 1)); a2.download = 'kylz-demo-backup.json'; a2.click(); }
    });
  }

  /* ================= AI MANAGEMENT ================= */
  function aiManagement(body) {
    const NAMES = { assistant: L('Design Assistant', 'مساعد التصميم'), generator: L('Design Generator', 'مولّد التصاميم'), shopping: L('Shopping Assistant', 'مساعد التسوق'), critic: L('Design Critic', 'ناقد التصميم') };
    function draw() {
      const ai = S.settings().ai; const U = S.db.aiUsage; const today = new Date().toISOString().slice(0, 10);
      body.innerHTML = `<div class="kpis">${Object.keys(NAMES).map((k) => `<div class="stat"><span class="k">${esc(NAMES[k])}</span><span class="v">${U[k] || 0}</span><span class="d ${ai.services[k] ? '' : 'down'}">${ai.services[k] ? L('Enabled', 'مفعّل') : L('Disabled', 'معطّل')}</span></div>`).join('')}</div>
        <div class="a-grid"><div class="stack"><div class="card"><div class="card-head"><h3>${L('Usage by service', 'الاستخدام حسب الخدمة')}</h3><span class="muted small">${S.db.aiLog.filter((x) => x.at.slice(0, 10) === today).length} / ${ai.dailyLimit} ${L('today', 'اليوم')}</span></div>${barChart(Object.keys(NAMES).map((k) => ({ label: NAMES[k], short: NAMES[k].split(' ')[0], value: U[k] || 0 })), { h: 200 })}</div>
          <div class="card"><div class="card-head"><h3>${L('Recent requests', 'آخر الطلبات')}</h3></div>${S.db.aiLog.length ? `<div class="table-wrap" style="border:0;max-height:340px"><table class="table"><thead><tr><th>${L('Time', 'الوقت')}</th><th>${L('Service', 'الخدمة')}</th><th>${L('Input', 'المدخل')}</th></tr></thead><tbody>${S.db.aiLog.slice(0, 40).map((x) => `<tr><td class="muted small">${K.date(x.at, true)}</td><td>${esc(NAMES[x.service] || x.service)}</td><td class="small">${esc(x.q)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">—</p>`}</div></div>
          <form class="card stack" data-ai><h3 style="margin:0">${L('Configuration', 'الإعدادات')}</h3>
            ${Object.keys(NAMES).map((k) => `<label class="set-row"><span>${esc(NAMES[k])}</span><span class="switch"><input type="checkbox" name="svc_${k}" ${ai.services[k] ? 'checked' : ''}><span></span></span></label>`).join('')}
            <label class="field"><span>${L('Provider', 'المزوّد')}</span><select class="select" name="provider"><option value="mock" ${ai.provider === 'mock' ? 'selected' : ''}>${L('Demo (local mock replies)', 'تجريبي (ردود محلية)')}</option><option value="live" ${ai.provider === 'live' ? 'selected' : ''}>${L('Live (via your backend endpoint)', 'حقيقي (عبر خادمك)')}</option></select></label>
            <label class="field"><span>${L('Backend endpoint', 'رابط الخادم')}</span><input class="input mono" name="endpoint" value="${esc(ai.endpoint)}"></label>
            <label class="field"><span>${L('Model name (sent to backend)', 'اسم النموذج')}</span><input class="input" name="model" value="${esc(ai.model)}"></label>
            <label class="field"><span>${L('Daily request limit', 'الحد اليومي للطلبات')}</span><input class="input" type="number" min="1" name="dailyLimit" value="${ai.dailyLimit}"></label>
            <button class="btn btn-primary">${L('Save AI settings', 'حفظ الإعدادات')}</button>
            <div class="hint-box">${icon('shield')}<span>${L('API keys are never entered here. The live endpoint must be your own server (e.g. Next.js API route or Supabase Edge Function) that stores the key as an environment secret.', 'لا تُدخل مفاتيح API هنا أبداً. يجب أن يكون الرابط خادمك الخاص (مثل Next.js API أو Supabase Edge Function) الذي يحفظ المفتاح كمتغير سري.')}</span></div>
            <button type="button" class="btn btn-ghost btn-sm" data-clearlog>${L('Clear usage log', 'مسح سجل الاستخدام')}</button></form></div>`;
    }
    draw();
    body.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; const ai = S.settings().ai;
      S.saveSettings({ ai: { ...ai, provider: f.provider.value, endpoint: f.endpoint.value.trim(), model: f.model.value.trim(), dailyLimit: Math.max(1, +f.dailyLimit.value), services: Object.fromEntries(Object.keys(NAMES).map((k) => [k, f['svc_' + k].checked])) } });
      K.toast(L('AI settings saved', 'تم حفظ الإعدادات')); draw(); });
    body.addEventListener('click', async (e) => { if (e.target.closest('[data-clearlog]') && await K.confirmDialog(L('Clear the AI usage log and counters?', 'مسح سجل وعدادات الاستخدام؟'), { okText: L('Clear', 'مسح') })) { S.db.aiLog = []; S.db.aiUsage = {}; S.save(); draw(); } });
  }

  /* ---------------- router ---------------- */
  const PAGES = {
    'admin-dashboard': [dashboard, 'Dashboard', 'لوحة التحكم'], 'admin-products': [products, 'Products', 'المنتجات'], 'admin-orders': [orders, 'Orders', 'الطلبات'],
    'admin-customers': [customers, 'Customers', 'العملاء'], 'admin-referrals': [referrals, 'Referrals', 'الإحالات'], 'admin-rewards': [loyaltyPage, 'Loyalty points', 'نقاط الولاء'],
    'admin-stickers': [stickersPage, 'Stickers', 'الملصقات'], 'admin-pricing': [pricingPage, 'Pricing settings', 'إعدادات الأسعار'],
    'admin-wallet': [wallet, 'Wallets', 'المحافظ'], 'admin-production': [production, 'Production', 'الإنتاج'], 'admin-analytics': [analytics, 'Analytics', 'التحليلات'],
    'admin-settings': [settings, 'Settings', 'الإعدادات'], 'admin-ai': [aiManagement, 'AI Management', 'إدارة الذكاء الاصطناعي']
  };
  K.admin = { shell, barChart, donut, hbars, orderModal };
  if (PAGES[page]) K.ready(() => { const [fn, en, ar] = PAGES[page]; document.title = L(en, ar) + ' — KYLZ Admin'; fn(shell({ nav: ADMIN_NAV, active: page, title: L(en, ar) })); });
})();
