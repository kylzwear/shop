/* =========================================================================
   KYLZ WEAR — Referral programme
   Rules (editable in Admin → Referrals): new customer gets X% off the first
   order; the referrer earns 1 JOD (wallet) + bonus points when that order
   reaches the qualifying status. One reward per referred customer; reversed
   if the qualifying order is cancelled.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, K = window.KY;
  const { L, esc, money, icon, url, $ } = K;
  if (document.body.dataset.page !== 'referrals') return;
  const mask = (n) => { const p = n.split(' '); return p[0] + (p[1] ? ' ' + p[1][0] + '.' : ''); };

  function render() {
    const st = S.settings(); const R = st.referral; R.newCustomerDiscountPct = st.pricing.newCustomerDiscount.pct; const bonus = st.loyalty.enabled ? st.loyalty.referralBonus : 0;
    const u = K.acct.requireUser(L('Sign in to get your referral code.', 'سجّل الدخول للحصول على كود الإحالة.')); if (!u) return;
    const refs = S.referral.forReferrer(u.id);
    const done = refs.filter((r) => r.status === 'completed'), pending = refs.filter((r) => r.status === 'pending');
    const link = location.href.split('referrals.html')[0] + 'account.html?tab=register&ref=' + encodeURIComponent(u.referralCode);
    const msg = L(`Get ${R.newCustomerDiscountPct}% off your first KYLZ WEAR hoodie with my code ${u.referralCode} → ${link}`, `احصل على خصم ${R.newCustomerDiscountPct}% على أول هودي من KYLZ WEAR بكودي ${u.referralCode} ← ${link}`);
    const myOrders = S.ordersFor(u.id).filter((o) => o.status !== 'cancelled').length;
    const referrer = u.referredBy ? S.customer(u.referredBy) : null;
    const history = S.ledger.walletTx(u.id).filter((t) => t.type === 'referral' || (t.type === 'reversal' && /Referral/.test(t.note)));
    K.acct.shell('referrals', L('Refer a friend', 'ادعُ صديقاً'), L(`Give ${R.newCustomerDiscountPct}%, get ${R.referrerReward} JOD.`, `أعطِ ${R.newCustomerDiscountPct}% واحصل على ${R.referrerReward} دينار.`), `
      ${!R.enabled ? `<div class="hint-box" style="margin-bottom:18px">${icon('alert')}<span>${L('The referral programme is paused by the store right now.', 'برنامج الإحالة متوقف حالياً من المتجر.')}</span></div>` : ''}
      <div class="grid-2" style="align-items:stretch;margin-bottom:24px">
        <div class="balance-card"><span class="muted">${L('Your referral code', 'كود الإحالة الخاص بك')}</span>
          <div class="code-box" style="margin:14px 0"><b>${esc(u.referralCode)}</b><button class="btn btn-sm btn-light" data-copy="${esc(u.referralCode)}">${icon('copy')} ${L('Copy', 'نسخ')}</button></div>
          <div class="row"><button class="btn btn-ghost btn-sm" data-copy="${esc(link)}">${icon('copy')} ${L('Copy link', 'نسخ الرابط')}</button><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${L('Share on WhatsApp', 'شارك عبر واتساب')}</a><button class="btn btn-ghost btn-sm" data-share>${L('More…', 'المزيد…')}</button></div></div>
        <div class="grid-2" style="gap:12px">
          <div class="stat"><span class="k">${icon('users')} ${L('Total referrals', 'إجمالي الإحالات')}</span><span class="v">${refs.length}</span></div>
          <div class="stat"><span class="k">${icon('check')} ${L('Completed', 'المكتملة')}</span><span class="v">${done.length}</span></div>
          <div class="stat"><span class="k">${icon('clock')} ${L('Pending', 'المعلقة')}</span><span class="v">${pending.length}</span></div>
          <div class="stat"><span class="k">${icon('wallet')} ${L('Earned', 'الأرباح')}</span><span class="v">${money(S.referral.earnings(u.id))}</span></div>
        </div></div>
      <div class="card" style="margin-bottom:24px"><h3>${L('How it works', 'كيف يعمل')}</h3><div class="grid-3">
        ${[['send', 'Share your code', 'شارك كودك', 'Send it to friends who haven’t ordered from KYLZ before.', 'أرسله لأصدقاء لم يطلبوا من KYLZ من قبل.'],
           ['tag', `They get ${R.newCustomerDiscountPct}% off`, `يحصلون على خصم ${R.newCustomerDiscountPct}%`, 'Applied to their first order when they sign up or enter the code in the bag.', 'يُطبق على طلبهم الأول عند التسجيل أو إدخال الكود في السلة.'],
           ['wallet', `You get ${R.referrerReward} JOD`, `تحصل على ${R.referrerReward} دينار`, `Added to your wallet${bonus ? ` (+${bonus} pts)` : ''} once their first order${R.minOrder ? ` of ${R.minOrder}+ JOD` : ''} is delivered.`, `يُضاف لمحفظتك${bonus ? ` (+${bonus} نقطة)` : ''} عند توصيل طلبهم الأول${R.minOrder ? ` بقيمة ${R.minOrder} دينار أو أكثر` : ''}.`]]
          .map(([i, en, ar, den, dar], n) => `<div><div class="row" style="gap:10px;margin-bottom:6px"><span class="avatar" style="width:32px;height:32px;font-size:13px">${n + 1}</span><b>${L(en, ar)}</b></div><p class="muted small" style="margin:0">${L(den, dar)}</p></div>`).join('')}</div></div>
      <div class="card-head"><h3>${L('Your referrals', 'إحالاتك')}</h3></div>
      ${refs.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>${L('Friend', 'الصديق')}</th><th>${L('Joined', 'تاريخ الانضمام')}</th><th>${L('Status', 'الحالة')}</th><th>${L('Qualifying order', 'الطلب المؤهل')}</th><th class="num">${L('Reward', 'المكافأة')}</th></tr></thead><tbody>${refs.map((r) => { const c = S.customer(r.referredId) || { name: '—' }; return `<tr><td>${esc(mask(c.name))}</td><td class="muted small">${K.date(r.createdAt)}</td><td>${K.badge(r.status)}</td><td class="mono small">${r.orderId || '—'}</td><td class="num ${r.status === 'completed' ? 'amt-pos' : 'muted'}">${r.status === 'completed' ? '+' + money(r.reward) : r.status === 'reversed' ? L('Reversed', 'معكوسة') : L('Waiting', 'بالانتظار')}</td></tr>`; }).join('')}</tbody></table></div>`
        : K.empty('users', L('No referrals yet', 'لا توجد إحالات بعد'), L('Share your code — every friend who orders puts 1 JOD in your wallet.', 'شارك كودك — كل صديق يطلب يضيف دينار لمحفظتك.'))}
      <div class="grid-2" style="margin-top:28px;align-items:start">
        <div class="card"><h3>${L('Referral activity', 'سجل عمليات الإحالة')}</h3>${history.length ? history.map((t) => `<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><div class="small">${esc(t.note)}</div><div class="muted small">${K.date(t.createdAt, true)}</div></div><b class="${t.amount >= 0 ? 'amt-pos' : 'amt-neg'}">${t.amount >= 0 ? '+' : '−'}${money(Math.abs(t.amount))}</b></div>`).join('') : `<p class="muted small">${L('Rewards will be logged here.', 'ستُسجل المكافآت هنا.')}</p>`}</div>
        <div class="card"><h3>${L('Were you referred?', 'هل دعاك أحد؟')}</h3>
          ${referrer ? `<p class="muted">${L('You were referred by', 'تمت دعوتك من قِبل')} <b>${esc(mask(referrer.name))}</b> (${esc(referrer.referralCode)}).</p>` : myOrders ? `<p class="muted">${L('Referral codes can only be added before your first order.', 'يمكن إضافة كود الإحالة قبل طلبك الأول فقط.')}</p>` :
          `<form class="input-group" data-enter><input class="input" name="code" placeholder="${L('Friend’s code', 'كود صديقك')}" style="text-transform:uppercase"><button class="btn btn-primary">${L('Apply', 'تطبيق')}</button></form><p class="muted small" style="margin-top:8px">${L(`You’ll get ${R.newCustomerDiscountPct}% off your first order.`, `ستحصل على خصم ${R.newCustomerDiscountPct}% على طلبك الأول.`)}</p>`}</div></div>
      <div class="hint-box" style="margin-top:20px">${icon('shield')}<span>${L('Demo note: in production the server checks each referral once, blocks self-referrals and duplicate accounts, and reverses rewards on cancellations.', 'ملاحظة تجريبية: في المنصة الحقيقية يتحقق الخادم من كل إحالة مرة واحدة، ويمنع الإحالة الذاتية والحسابات المكررة، ويعكس المكافآت عند الإلغاء.')}</span></div>`);
    $('[data-share]')?.addEventListener('click', () => { if (navigator.share) navigator.share({ title: 'KYLZ WEAR', text: msg, url: link }).catch(() => {}); else { navigator.clipboard?.writeText(msg); K.toast(L('Share message copied', 'تم نسخ رسالة المشاركة')); } });
    $('[data-enter]')?.addEventListener('submit', (e) => {
      e.preventDefault(); const code = e.target.code.value.trim(); const owner = S.referral.findByCode(code);
      if (!owner) { e.target.code.classList.add('invalid'); K.toast(L('That code doesn’t exist.', 'هذا الكود غير موجود.'), 'error'); return; }
      if (owner.id === u.id) { K.toast(L('You can’t refer yourself.', 'لا يمكنك إحالة نفسك.'), 'error'); return; }
      S.auth.update({ referredBy: owner.id });
      S.db.referrals.push({ id: S.uid('rf'), referrerId: owner.id, referredId: u.id, status: 'pending', orderId: null, reward: R.referrerReward, createdAt: S.now(), completedAt: null }); S.save();
      K.toast(L('Referral added — your first-order discount is ready.', 'تمت إضافة الإحالة — خصم طلبك الأول جاهز.')); render();
    });
  }
  K.ready(render);
})();
