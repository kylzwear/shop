/* =========================================================================
   KYLZ WEAR — Customer account: sign in / register, profile, orders, wallet
   ⚠ Simulated auth (LocalStorage). Real auth needs Supabase Auth or similar.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, tr, esc, money, icon, url, $, $$ } = K;
  const page = document.body.dataset.page;
  const root = () => document.getElementById('page');

  const NAV = [['account', 'account.html', 'user', 'Overview', 'نظرة عامة'], ['orders', 'orders.html', 'box', 'Orders', 'الطلبات'], ['wallet', 'wallet.html', 'wallet', 'Wallet', 'المحفظة'],
    ['rewards', 'rewards.html', 'gift', 'Loyalty points', 'نقاط الولاء'], ['referrals', 'referrals.html', 'users', 'Referrals', 'الإحالات'], ['wishlist', 'wishlist.html', 'heart', 'Wishlist', 'المفضلة']];
  const initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();

  function shell(active, title, sub, inner) {
    const u = S.auth.current();
    root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">${L('My account', 'حسابي')}</span><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div></div>
      <div class="container acct-layout"><nav class="acct-nav"><div class="acct-user"><div class="avatar">${esc(initials(u.name))}</div><div><b>${esc(u.name)}</b><div class="muted small">${esc(u.email)}</div></div></div>
        ${NAV.map(([k, h, ic, en, ar]) => `<a href="${url(h)}" class="${k === active ? 'active' : ''}">${icon(ic)} ${L(en, ar)}</a>`).join('')}
        <a href="#" data-logout>${icon('logout')} ${L('Sign out', 'تسجيل الخروج')}</a></nav><div data-acct>${inner}</div></div>`;
    $('[data-logout]').addEventListener('click', async (e) => { e.preventDefault(); if (await K.confirmDialog(L('Sign out of your account on this device?', 'تسجيل الخروج من حسابك على هذا الجهاز؟'), { okText: L('Sign out', 'خروج') })) { await S.auth.logout(); location.href = url('account.html'); } });
  }

  /* ---------- auth gate ---------- */
  function authPage(reason) {
    const tab = K.qs('tab') === 'register' || K.qs('ref') ? 'register' : 'login';
    const st = S.settings();
    root().innerHTML = `<div class="container section"><div class="auth-wrap">
      <div class="auth-side"><div><span class="eyebrow">KYLZ ${L('Members', 'الأعضاء')}</span><h2 style="font-size:34px;margin-top:8px">${L('Points on every order. Rewards that are actually worth it.', 'نقاط مع كل طلب. ومكافآت تستحق فعلاً.')}</h2>
        <div class="perks"><div>${icon('gift')} ${L(`${st.loyalty.perJOD} point per JOD on hoodies & tees`, `${st.loyalty.perJOD} نقطة لكل دينار على الهوديات والتيشيرتات`)}</div><div>${icon('users')} ${L(`Refer friends, earn ${st.referral.referrerReward} JOD each`, `ادعُ أصدقاءك واكسب ${st.referral.referrerReward} دينار عن كل واحد`)}</div><div>${icon('box')} ${L('Track orders and save designs', 'تتبع الطلبات واحفظ التصاميم')}</div></div></div>
        <div class="hv">${K.hoodieSVG({ color: 'ember', print: { type: 'box', text: 'KYLZ' }, accent: '#141414' })}</div></div>
      <div class="auth-form">
        ${reason ? `<div class="hint-box info">${icon('info')}<span>${esc(reason)}</span></div>` : ''}
        <div class="tabs"><button class="tab ${tab === 'login' ? 'on' : ''}" data-t="login">${L('Sign in', 'تسجيل الدخول')}</button><button class="tab ${tab === 'register' ? 'on' : ''}" data-t="register">${L('Create account', 'إنشاء حساب')}</button></div>
        <form class="stack ${tab === 'login' ? '' : 'hide'}" data-login novalidate>
          <label class="field"><span>${L('Email', 'البريد الإلكتروني')}</span><input class="input" name="email" type="email" autocomplete="username" required></label>
          <label class="field"><span>${L('Password', 'كلمة المرور')}</span><input class="input" name="password" type="password" autocomplete="current-password" required></label>
          <p class="field-err" data-err></p>
          <button class="btn btn-primary btn-lg">${L('Sign in', 'تسجيل الدخول')}</button>
          <button type="button" class="link small" style="background:none;border:0" data-forgot>${L('Forgot password?', 'نسيت كلمة المرور؟')}</button>
        </form>
        <form class="stack ${tab === 'register' ? '' : 'hide'}" data-register novalidate>
          <label class="field"><span>${L('Full name', 'الاسم الكامل')}</span><input class="input" name="name" required autocomplete="name"></label>
          <label class="field"><span>${L('Email', 'البريد الإلكتروني')}</span><input class="input" name="email" type="email" required autocomplete="email"></label>
          <div class="grid-2" style="gap:12px"><label class="field"><span>${L('Phone', 'الهاتف')}</span><input class="input" name="phone" placeholder="07XXXXXXXX" inputmode="tel"></label>
          <label class="field"><span>${L('City', 'المدينة')}</span><select class="select" name="city">${st.cities.map((c) => `<option>${c}</option>`).join('')}</select></label></div>
          <label class="field"><span>${L('Password (6+ characters)', 'كلمة المرور (6 أحرف أو أكثر)')}</span><input class="input" name="password" type="password" minlength="6" required autocomplete="new-password"></label>
          <label class="field"><span>${L('Referral code (optional)', 'كود الإحالة (اختياري)')}</span><input class="input" name="ref" value="${esc(K.qs('ref') || '')}" placeholder="LINA-7Q2" style="text-transform:uppercase"><small class="muted">${L(`Get ${st.pricing.newCustomerDiscount.pct}% off your first order.`, `احصل على خصم ${st.pricing.newCustomerDiscount.pct}% على طلبك الأول.`)}</small></label>
          <p class="field-err" data-err></p>
          <button class="btn btn-primary btn-lg">${L('Create account', 'إنشاء الحساب')}</button>
        </form>
      </div></div></div>`;
    const next = () => { const n = K.qs('next'); location.href = url(n === 'cart' ? 'cart.html' : n === 'checkout' ? 'checkout.html' : n ? n + '.html' : 'account.html'); };
    root().addEventListener('click', (e) => {
      const t = e.target.closest('[data-t]'); if (t) { $$('[data-t]').forEach((b) => b.classList.toggle('on', b === t)); $('[data-login]').classList.toggle('hide', t.dataset.t !== 'login'); $('[data-register]').classList.toggle('hide', t.dataset.t !== 'register'); }
      if (e.target.closest('[data-forgot]')) forgot($('[data-login]').email.value.trim());
    });
    $('[data-login]').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; const btn = f.querySelector('.btn-primary'); if (btn.classList.contains('is-loading')) return; btn.classList.add('is-loading');
      const r = await S.auth.login(f.email.value, f.password.value).catch((er) => ({ ok: false, error: 'other', message: String(er) })); btn.classList.remove('is-loading');
      if (!r.ok) { $('[data-err]', f).textContent = authMsg(r); f.password.classList.add('invalid'); return; }
      K.toast(L('Welcome back, ', 'أهلاً بعودتك، ') + r.user.name.split(' ')[0]); setTimeout(next, 400);
    });
    $('[data-register]').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; const err = $('[data-err]', f); let bad = false;
      [['name', (v) => v.trim().length > 1], ['email', (v) => /^\S+@\S+\.\S+$/.test(v)], ['password', (v) => v.length >= 6]].forEach(([n, ok]) => { const b = !ok(f[n].value); f[n].classList.toggle('invalid', b); if (b) bad = true; });
      if (bad) { err.textContent = L('Please fix the highlighted fields.', 'يرجى تصحيح الحقول المحددة.'); return; }
      const btn = f.querySelector('.btn-primary'); if (btn.classList.contains('is-loading')) return; btn.classList.add('is-loading'); err.textContent = '';
      const r = await S.auth.register({ name: f.name.value.trim(), email: f.email.value.trim(), password: f.password.value, phone: f.phone.value.trim(), city: f.city.value, refCode: f.ref.value.trim() }).catch((er) => ({ ok: false, error: 'other', message: String(er) }));
      btn.classList.remove('is-loading');
      if (!r.ok) { err.textContent = r.error === 'badref' ? L('That referral code doesn’t exist.', 'كود الإحالة غير موجود.') : authMsg(r); if (r.error === 'badref') f.ref.classList.add('invalid'); return; }
      if (r.needsConfirm) { f.innerHTML = `<div class="hint-box info">${icon('mail')}<span>${L(`We sent a confirmation link to ${esc(f.email.value.trim())}. Open it to activate your account, then sign in.`, `أرسلنا رابط تأكيد إلى ${esc(f.email.value.trim())}. افتحه لتفعيل حسابك ثم سجّل الدخول.`)}</span></div>`; return; }
      K.toast(L('Account created — welcome to KYLZ!', 'تم إنشاء الحساب — أهلاً بك في KYLZ!')); setTimeout(next, 500);
    });
  }
  function authMsg(r) {
    return { invalid: L('Email or password is incorrect.', 'البريد أو كلمة المرور غير صحيحة.'), unconfirmed: L('Please confirm your email first — check your inbox for the link.', 'يرجى تأكيد بريدك أولاً — تفقد رسالة التأكيد في بريدك.'),
      exists: L('An account with this email already exists.', 'يوجد حساب بهذا البريد مسبقاً.'), rate: L('Too many attempts. Please wait a few minutes and try again.', 'محاولات كثيرة. انتظر بضع دقائق وحاول مجدداً.'),
      weak: L('Choose a stronger password (at least 6 characters).', 'اختر كلمة مرور أقوى (6 أحرف على الأقل).') }[r.error] || (r.message || L('Something went wrong. Try again.', 'حدث خطأ. حاول مجدداً.'));
  }
  function forgot(prefill) {
    const m = K.modal({ title: L('Reset your password', 'إعادة تعيين كلمة المرور'), size: 'sm', body: `<form class="stack" data-fp><label class="field"><span>${L('Email', 'البريد الإلكتروني')}</span><input class="input" name="email" type="email" value="${esc(prefill || '')}" required></label><p class="field-err" data-e></p></form>`,
      footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-ok>${L('Send link', 'أرسل الرابط')}</button>` });
    $('[data-ok]', m.el).onclick = async () => { const em = $('[data-fp]', m.el).email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { $('[data-e]', m.el).textContent = L('Enter a valid email.', 'أدخل بريداً صحيحاً.'); return; }
      const r = await S.auth.resetPassword(em); if (!r.ok) { $('[data-e]', m.el).textContent = authMsg(r); return; } m.close(); K.toast(L('If that email has an account, a reset link is on its way.', 'إذا كان للبريد حساب، فسيصلك رابط إعادة التعيين.')); };
  }
  function newPassword() {
    const m = K.modal({ title: L('Choose a new password', 'اختر كلمة مرور جديدة'), size: 'sm', body: `<form class="stack" data-np><input class="input" type="password" name="p1" minlength="6" autocomplete="new-password" placeholder="${L('New password', 'كلمة المرور الجديدة')}"><p class="field-err" data-e></p></form>`,
      footer: `<button class="btn btn-primary" data-ok>${L('Save password', 'حفظ كلمة المرور')}</button>` });
    $('[data-ok]', m.el).onclick = async () => { const v = $('[data-np]', m.el).p1.value; if (v.length < 6) { $('[data-e]', m.el).textContent = L('Use at least 6 characters.', 'استخدم 6 أحرف على الأقل.'); return; }
      const r = await S.auth.setPassword(v); if (!r.ok) { $('[data-e]', m.el).textContent = authMsg(r); return; } m.close(); K.toast(L('Password updated', 'تم تحديث كلمة المرور')); setTimeout(() => location.replace(url('account.html')), 500); };
  }
  S.auth.onRecovery(() => K.ready(newPassword));
  function requireUser(reason) { const u = S.auth.current(); if (!u) { authPage(reason); return null; } return u; }

  /* ---------- overview ---------- */
  function account() {
    const u = requireUser(); if (!u) return;
    const orders = S.ordersFor(u.id);
    const refs = S.referral.forReferrer(u.id);
    shell('account', L(`Hi, ${u.name.split(' ')[0]}`, `أهلاً، ${u.name.split(' ')[0]}`), L(`Member since ${K.date(u.joinedAt)}`, `عضو منذ ${K.date(u.joinedAt)}`), `
      <div class="grid-4 stats-2" style="margin-bottom:24px">
        <a class="stat" href="${url('orders.html')}"><span class="k">${icon('box')} ${L('Orders', 'الطلبات')}</span><span class="v">${orders.length}</span></a>
        <a class="stat" href="${url('wallet.html')}"><span class="k">${icon('wallet')} ${L('Wallet', 'المحفظة')}</span><span class="v">${money(S.ledger.walletBalance(u.id))}</span></a>
        <a class="stat" href="${url('rewards.html')}"><span class="k">${icon('gift')} ${L('Points', 'النقاط')}</span><span class="v">${S.ledger.pointsBalance(u.id).toLocaleString()}</span><span class="d" style="color:var(--muted)">≈ ${money(S.ledger.pointsSummary(u.id).value)}</span></a>
        <a class="stat" href="${url('referrals.html')}"><span class="k">${icon('users')} ${L('Referrals', 'الإحالات')}</span><span class="v">${refs.length}</span></a>
      </div>
      <div class="grid-2" style="align-items:start">
        <form class="card stack" data-profile novalidate><div class="card-head" style="margin:0"><h3>${L('Profile', 'الملف الشخصي')}</h3></div>
          <label class="field"><span>${L('Full name', 'الاسم الكامل')}</span><input class="input" name="name" value="${esc(u.name)}" required></label>
          <label class="field"><span>${L('Email', 'البريد الإلكتروني')}</span><input class="input" name="email" type="email" value="${esc(u.email)}" required></label>
          <label class="field"><span>${L('Phone', 'الهاتف')}</span><input class="input" name="phone" value="${esc(u.phone || '')}"></label>
          <div class="grid-2" style="gap:12px"><label class="field"><span>${L('City', 'المدينة')}</span><select class="select" name="city">${S.settings().cities.map((c) => `<option ${c === u.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="field"><span>${L('Area', 'المنطقة')}</span><input class="input" name="area" value="${esc(u.area || '')}"></label></div>
          <label class="field"><span>${L('Address', 'العنوان')}</span><input class="input" name="address" value="${esc(u.address || '')}"></label>
          <button class="btn btn-primary">${L('Save changes', 'حفظ التغييرات')}</button></form>
        <div class="stack">
          <div class="card"><div class="card-head"><h3>${L('Recent orders', 'آخر الطلبات')}</h3><a class="link small" href="${url('orders.html')}">${L('View all', 'عرض الكل')}</a></div>
            ${orders.length ? orders.slice(0, 3).map((o) => `<a class="row between" href="${url('orders.html?id=' + o.id)}" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b class="mono">${o.id}</b><div class="muted small">${K.date(o.createdAt)} · ${o.items.length} ${L('items', 'قطع')}</div></div><div style="text-align:end">${K.badge(o.status)}<div class="small" style="margin-top:4px">${money(o.total)}</div></div></a>`).join('') : `<p class="muted">${L('No orders yet.', 'لا توجد طلبات بعد.')}</p>`}</div>
          <div class="card"><div class="card-head"><h3>${L('Your referral code', 'كود الإحالة الخاص بك')}</h3></div><div class="code-box"><b>${esc(u.referralCode)}</b><button class="btn btn-sm btn-light" data-copy="${esc(u.referralCode)}">${icon('copy')} ${L('Copy', 'نسخ')}</button></div></div>
          <form class="card stack" data-pass><h3 style="margin:0">${L('Change password', 'تغيير كلمة المرور')}</h3><input class="input" type="password" name="p1" placeholder="${L('New password', 'كلمة المرور الجديدة')}" minlength="6" autocomplete="new-password"><button class="btn btn-ghost">${L('Update password', 'تحديث')}</button></form>
        </div></div>`);
    $('[data-profile]').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; if (!f.name.value.trim() || !/^\S+@\S+\.\S+$/.test(f.email.value)) { K.toast(L('Name and a valid email are required.', 'الاسم وبريد صحيح مطلوبان.'), 'error'); return; } S.auth.update({ name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), city: f.city.value, area: f.area.value.trim(), address: f.address.value.trim() }).then((r) => { if (!r.ok) { K.toast(r.message || L('Could not save', 'تعذّر الحفظ'), 'error'); return; } K.toast(r.emailPending ? L('Profile saved. Confirm the new email from the link we sent.', 'تم الحفظ. أكّد البريد الجديد من الرابط المرسل.') : L('Profile saved', 'تم حفظ الملف الشخصي')); }); });
    $('[data-pass]').addEventListener('submit', (e) => { e.preventDefault(); const v = e.target.p1.value; if (v.length < 6) { K.toast(L('Use at least 6 characters.', 'استخدم 6 أحرف على الأقل.'), 'error'); return; } S.auth.setPassword(v).then((r) => { if (!r.ok) { K.toast(authMsg(r), 'error'); return; } e.target.reset(); K.toast(L('Password updated', 'تم تحديث كلمة المرور')); }); });
  }

  const breakdown = (o) => { const p = o.pricing; const row = (l, v, c) => `<div class="sum-row ${c || ''}"><span>${l}</span><span>${v}</span></div>`;
    return `<div class="stack" style="gap:8px">${row(L('Base product prices', 'أسعار المنتجات الأساسية'), money(p.baseTotal))}${row(L('Sticker additions', 'إضافات الملصقات'), money(p.stickerTotal))}${p.productDiscount ? row(L('Product discounts', 'خصومات المنتجات'), '−' + money(p.productDiscount), 'disc') : ''}${p.newCustomer ? row(L(`New customer discount (${p.newCustomer.pct}%)`, `خصم العميل الجديد (${p.newCustomer.pct}%)`), '−' + money(p.newCustomer.amount), 'disc') : ''}${p.pointsRedeemed ? row(L(`Loyalty redemption (${p.pointsRedeemed} pts)`, `استبدال النقاط (${p.pointsRedeemed} نقطة)`), '−' + money(p.pointsValue), 'disc') : ''}${p.walletUsed ? row(L('Wallet credit', 'رصيد المحفظة'), '−' + money(p.walletUsed), 'disc') : ''}${row(L('Delivery fee', 'رسوم التوصيل'), p.deliveryFee == null ? L('Not recorded (sample order)', 'غير مسجلة (طلب تجريبي)') : money(p.deliveryFee))}<div class="sum-row total"><span>${L('Total (cash on delivery)', 'الإجمالي (عند الاستلام)')}</span><span>${money(p.total)}</span></div>${o.adjustments?.length ? o.adjustments.map((a) => `<div class="hint-box">${icon('refresh')}<span>${L('Adjustment', 'تعديل')} ${K.date(a.at)}: ${money(a.refundValue)} ${L('returned', 'مُرجع')}${a.pointsReversed ? ` · −${a.pointsReversed} ${L('pts', 'نقطة')}` : ''}${a.note ? ' — ' + esc(a.note) : ''}</span></div>`).join('') : ''}</div>`; };

  /* ---------- orders ---------- */
  function orders() {
    const u = requireUser(L('Sign in to see your orders.', 'سجّل الدخول لرؤية طلباتك.')); if (!u) return;
    const id = K.qs('id');
    if (id) return orderDetail(u, id);
    const list = S.ordersFor(u.id);
    const filter = K.qs('status') || 'all';
    const groups = { all: () => true, active: (o) => !['delivered', 'cancelled'].includes(o.status), delivered: (o) => o.status === 'delivered', cancelled: (o) => o.status === 'cancelled' };
    const shown = list.filter(groups[filter] || groups.all);
    shell('orders', L('Orders', 'الطلبات'), L(`${list.length} orders`, `${list.length} طلب`), `
      <div class="tabs" style="margin-bottom:20px">${[['all', 'All', 'الكل'], ['active', 'Active', 'الحالية'], ['delivered', 'Delivered', 'تم توصيلها'], ['cancelled', 'Cancelled', 'الملغاة']].map(([k, en, ar]) => `<a class="tab ${filter === k ? 'on' : ''}" href="?status=${k}">${L(en, ar)}</a>`).join('')}</div>
      <div class="stack">${shown.length ? shown.map((o) => { const step = S.STATUS_FLOW.indexOf(o.status);
        return `<div class="order-card"><div class="row between"><div><b class="mono">${o.id}</b> <span class="muted small">· ${K.date(o.createdAt)}</span></div>${K.badge(o.status)}</div>
          <div class="order-items">${o.items.map((it) => `<span class="thumb-sm" title="${esc(tr(it, 'name'))}">${K.itemArt(it)}</span>`).join('')}</div>
          ${o.status !== 'cancelled' ? `<div class="tracker">${S.STATUS_FLOW.map((_, i) => `<span class="${i <= step ? 'on' : ''}"></span>`).join('')}</div>` : ''}
          <div class="row between"><span>${o.items.reduce((s, i) => s + i.qty, 0)} ${L('items', 'قطع')} · <b>${money(o.total)}</b></span><a class="btn btn-ghost btn-sm" href="?id=${o.id}">${L('Details', 'التفاصيل')} ${icon('chevron')}</a></div></div>`; }).join('')
        : K.empty('box', L('No orders here', 'لا توجد طلبات هنا'), L('When you place an order it will show up here.', 'عندما تطلب ستظهر طلباتك هنا.'), `<a class="btn btn-primary" href="${url('shop.html')}">${L('Start shopping', 'ابدأ التسوق')}</a>`)}</div>`);
  }
  function orderDetail(u, id) {
    const o = S.order(id);
    if (!o || o.customerId !== u.id) { shell('orders', L('Order not found', 'الطلب غير موجود'), '', K.empty('alert', L('We couldn’t find that order', 'لم نجد هذا الطلب'), L('It may belong to another account.', 'قد يكون تابعاً لحساب آخر.'), `<a class="btn btn-ghost" href="${url('orders.html')}">${L('Back to orders', 'العودة للطلبات')}</a>`)); return; }
    const step = S.STATUS_FLOW.indexOf(o.status);
    shell('orders', L('Order ', 'الطلب ') + o.id, K.date(o.createdAt, true), `
      <a class="link small" href="${url('orders.html')}" style="margin-bottom:16px">${L('← All orders', '→ كل الطلبات')}</a>
      <div class="grid-2" style="align-items:start;margin-top:14px">
        <div class="stack">
          <div class="card"><div class="card-head"><h3>${L('Items', 'المنتجات')}</h3>${K.badge(o.status)}</div>
            ${o.items.map((it) => `<div class="row" style="flex-wrap:nowrap;padding:10px 0;border-bottom:1px solid var(--line);align-items:flex-start"><span class="thumb-sm" style="width:64px;height:64px">${K.itemArt(it)}</span><div style="flex:1"><b>${esc(tr(it, 'name'))}</b><div class="muted small">${esc(K.typeName(it.productType))} · ${esc(K.colorName(it.color))} · ${it.size} · ×${it.qty}${it.returnedQty ? ` · ${L('returned', 'مُرجع')} ${it.returnedQty}` : ''}</div>${it.basePrice != null ? `<div class="muted small">${L('Base', 'أساسي')} ${money(it.basePrice)}${it.productDiscount ? ` − ${money(it.productDiscount)}` : ''}${it.stickersPerUnit ? ` + ${money(it.stickersPerUnit)}` : ''} = ${money(it.unitPrice)}</div>` : ''}${K.stickerLine ? K.stickerLine(it) : ''}</div><b>${money(it.lineTotal ?? it.price * it.qty)}</b></div>`).join('')}
            <div style="margin-top:14px">${o.pricing ? breakdown(o) : ''}</div></div>
          <div class="row">${o.status === 'pending' ? `<button class="btn btn-danger" data-cancel>${L('Cancel order', 'إلغاء الطلب')}</button>` : ''}<button class="btn btn-ghost" data-reorder>${icon('refresh')} ${L('Order again', 'اطلب مجدداً')}</button><button class="btn btn-ghost" data-help>${icon('msg')} ${L('Get help', 'مساعدة')}</button></div>
        </div>
        <div class="stack">
          <div class="card"><h3>${L('Status', 'الحالة')}</h3><div class="timeline">${(o.status === 'cancelled' ? o.history.map((h) => h.status) : S.STATUS_FLOW).map((s, i) => { const h = o.history.slice().reverse().find((x) => x.status === s); return `<div class="tl ${o.status === 'cancelled' || i <= step ? 'on' : ''}"><i></i><div><b>${esc(K.statusLabel(s))}</b><div class="muted small">${h ? K.date(h.at, true) : L('Waiting', 'بالانتظار')}</div></div></div>`; }).join('')}</div></div>
          <div class="card"><h3>${L('Delivery', 'التوصيل')}</h3><p style="margin:0">${esc(o.shipping.name)}<br>${esc(o.shipping.phone)}<br>${esc(o.shipping.address)}, ${esc(o.shipping.area)}, ${esc(o.shipping.city)}</p>${o.notes ? `<p class="muted small" style="margin:10px 0 0">${L('Notes', 'ملاحظات')}: ${esc(o.notes)}</p>` : ''}<hr><div class="sum-row"><span>${L('Payment', 'الدفع')}</span><span>${esc(K.payLabel(o.payment))}</span></div></div>
          ${o.status === 'cancelled' ? '' : o.pointsAwarded ? `<div class="hint-box info">${icon('gift')}<span>${L(`${o.pointsAwarded - (o.pointsReversed || 0)} points from this order are in your balance.`, `${o.pointsAwarded - (o.pointsReversed || 0)} نقطة من هذا الطلب في رصيدك.`)}</span></div>` : `<div class="hint-box info">${icon('gift')}<span>${L(`You’ll earn ${o.pricing?.pointsToEarn || 0} points once this order is delivered.`, `ستحصل على ${o.pricing?.pointsToEarn || 0} نقطة بعد توصيل هذا الطلب.`)}</span></div>`}
        </div></div>`);
    $('[data-acct]').addEventListener('click', async (e) => {
      if (e.target.closest('[data-cancel]') && await K.confirmDialog(L('Cancel this order? Any wallet balance or points you used will be returned.', 'إلغاء هذا الطلب؟ سيُعاد أي رصيد أو نقاط استخدمتها.'), { danger: true, okText: L('Cancel order', 'إلغاء الطلب') })) { S.setOrderStatus(o.id, 'cancelled'); K.toast(L('Order cancelled', 'تم إلغاء الطلب')); orderDetail(u, id); }
      if (e.target.closest('[data-reorder]')) { o.items.forEach((it) => S.cart.add({ type: it.type, productId: it.productId, productType: it.productType, color: it.color, size: it.size, qty: it.qty, stickers: (it.stickers || []).map((x) => ({ id: x.id, qty: x.qty })), design: it.design, preview: it.preview, name_en: it.name_en, name_ar: it.name_ar })); K.bumpCart(); K.toast(L('Added to your bag at today’s prices', 'أضيفت للسلة بأسعار اليوم')); }
      if (e.target.closest('[data-help]')) location.href = url('contact.html');
    });
  }

  /* ---------- wallet ---------- */
  function wallet() {
    const u = requireUser(L('Sign in to see your wallet.', 'سجّل الدخول لرؤية محفظتك.')); if (!u) return;
    const tx = S.ledger.walletTx(u.id); const bal = S.ledger.walletBalance(u.id); const st = S.settings();
    const sum = (type) => S.round(tx.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0));
    const TYPES = { referral: ['Referral reward', 'مكافأة إحالة'], topup: ['Top-up', 'شحن'], payout: ['Payout', 'صرف'], purchase: ['Used on order', 'استخدام في طلب'], reward: ['Reward', 'مكافأة'], adjustment: ['Adjustment', 'تسوية'], reversal: ['Reversal / refund', 'عكس / استرداد'] };
    shell('wallet', L('Wallet', 'المحفظة'), L('Store credit you can use on orders.', 'رصيد متجر تستخدمه في طلباتك.'), `
      <div class="grid-2" style="align-items:stretch;margin-bottom:24px">
        <div class="balance-card"><span class="muted">${L('Available balance', 'الرصيد المتاح')}</span><div class="big">${money(bal)}</div>
          <p class="muted small">${L(`Use up to ${st.wallet.maxUsePct}% of any order at checkout.`, `استخدم حتى ${st.wallet.maxUsePct}% من أي طلب عند الدفع.`)}</p>
          <div class="row">${st.wallet.allowTopup ? `<button class="btn btn-primary" data-topup>${icon('plus')} ${L('Add demo funds', 'إضافة رصيد تجريبي')}</button>` : ''}<a class="btn btn-ghost" href="${url('referrals.html')}">${L('Earn by referring', 'اكسب بالإحالة')}</a></div></div>
        <div class="grid-2" style="gap:12px">
          <div class="stat"><span class="k">${icon('users')} ${L('From referrals', 'من الإحالات')}</span><span class="v">${money(sum('referral'))}</span></div>
          <div class="stat"><span class="k">${icon('gift')} ${L('Rewards & adjustments', 'مكافآت وتسويات')}</span><span class="v">${money(sum('reward') + sum('adjustment'))}</span></div>
          <div class="stat"><span class="k">${icon('plus')} ${L('Top-ups', 'الشحن')}</span><span class="v">${money(sum('topup'))}</span></div>
          <div class="stat"><span class="k">${icon('bag')} ${L('Spent', 'المصروف')}</span><span class="v">${money(Math.abs(sum('purchase')))}</span></div>
        </div></div>
      <div class="card-head"><h3>${L('Transactions', 'سجل المعاملات')}</h3><select class="select" data-ftype style="width:auto;height:38px"><option value="">${L('All types', 'كل الأنواع')}</option>${Object.entries(TYPES).map(([k, [en, ar]]) => `<option value="${k}">${L(en, ar)}</option>`).join('')}</select></div>
      <div data-tx></div>
`);
    const drawTx = (type) => { const rows = tx.filter((t) => !type || t.type === type);
      $('[data-tx]').innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>${L('Date', 'التاريخ')}</th><th>${L('Type', 'النوع')}</th><th>${L('Details', 'التفاصيل')}</th><th class="num">${L('Amount', 'المبلغ')}</th></tr></thead><tbody>${rows.map((t) => `<tr><td class="muted small">${K.date(t.createdAt, true)}</td><td>${esc(L(...(TYPES[t.type] || [t.type, t.type])))}</td><td>${esc(t.note)}</td><td class="num ${t.amount >= 0 ? 'amt-pos' : 'amt-neg'}">${t.amount >= 0 ? '+' : '−'}${money(Math.abs(t.amount))}</td></tr>`).join('')}</tbody></table></div>` : K.empty('wallet', L('No transactions yet', 'لا توجد معاملات بعد'), L('Referral rewards and refunds will appear here.', 'ستظهر هنا مكافآت الإحالة والمبالغ المستردة.')); };
    drawTx('');
    $('[data-ftype]').addEventListener('change', (e) => drawTx(e.target.value));
    $('[data-topup]')?.addEventListener('click', () => {
      let amt = 10;
      const m = K.modal({ title: L('Add demo funds', 'إضافة رصيد تجريبي'), size: 'sm', body: `<div class="stack"><div class="hint-box">${icon('alert')}<span>${L('This is a simulation. No payment is taken and the balance has no real value.', 'هذه محاكاة. لا يتم أي دفع والرصيد ليس له قيمة حقيقية.')}</span></div><div class="chips">${[5, 10, 20, 50].map((n) => `<button class="chip ${n === amt ? 'on' : ''}" data-amt="${n}">${n} ${L('JOD', 'د.أ')}</button>`).join('')}</div><label class="field"><span>${L('Or enter an amount', 'أو أدخل مبلغاً')}</span><input class="input" type="number" min="1" max="200" data-custom value="${amt}"></label></div>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn btn-primary" data-ok>${L('Add funds', 'إضافة')}</button>` });
      m.el.addEventListener('click', (e) => { const a = e.target.closest('[data-amt]'); if (a) { amt = +a.dataset.amt; $$('[data-amt]', m.el).forEach((x) => x.classList.toggle('on', x === a)); $('[data-custom]', m.el).value = amt; }
        if (e.target.closest('[data-ok]')) { const v = +$('[data-custom]', m.el).value; if (!(v > 0 && v <= 200)) { $('[data-custom]', m.el).classList.add('invalid'); return; } S.ledger.wallet(u.id, v, 'topup', 'Demo top-up'); m.close(); K.toast(L(`${v} JOD added (demo)`, `أضيف ${v} دينار (تجريبي)`)); wallet(); } });
    });
  }

  // shared copy handler
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-copy]'); if (!c) return; const v = c.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => K.toast(L('Copied: ', 'تم النسخ: ') + v)).catch(() => { const t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); K.toast(L('Copied: ', 'تم النسخ: ') + v); } catch (er) { K.toast(v, 'info'); } t.remove(); }); });

  K.acct = { shell, requireUser, authPage };
  K.ready(() => ({ account, orders, wallet }[page] || (() => {}))());
})();
