/* =========================================================================
   KYLZ WEAR — Loyalty points (customer dashboard)
   Rules from Admin → Loyalty: points per JOD on eligible product types
   (hoodies + T-shirts, stickers included), awarded when an order is
   Delivered; redeem at checkout (redeemRate points = 1 JOD).
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, K = window.KY;
  const { L, esc, money, icon, url } = K;
  if (document.body.dataset.page !== 'rewards') return;
  const root = () => document.getElementById('page');
  const PT = { earn: ['Order delivered', 'توصيل طلب'], earn_reversal: ['Reversed (cancel/return)', 'عكس (إلغاء/إرجاع)'], redeem: ['Redeemed at checkout', 'استبدال عند الدفع'], redeem_refund: ['Redemption returned', 'إعادة نقاط مستبدلة'], referral: ['Referral bonus', 'مكافأة إحالة'], bonus: ['Bonus', 'مكافأة'], admin: ['Adjustment', 'تعديل'] };

  function rules(Lp) {
    const types = Lp.eligibleTypes.map(K.typeName).join(L(' & ', ' و'));
    return `<div class="grid-3" style="margin-bottom:28px">
      <div class="card">${icon('bag')}<h3 style="margin:12px 0 4px">${Lp.perJOD} ${L(Lp.perJOD === 1 ? 'point per 1 JOD' : 'points per 1 JOD', 'نقطة لكل دينار')}</h3><p class="muted small" style="margin:0">${L(`On ${types}, stickers included, after product discounts. Delivery fees don’t earn points. Rounded down to a whole point.`, `على ${types} شاملة الملصقات وبعد خصومات المنتجات. رسوم التوصيل لا تكسب نقاطاً. تُقرّب للأسفل لأقرب نقطة كاملة.`)}</p></div>
      <div class="card">${icon('truck')}<h3 style="margin:12px 0 4px">${L('Added when delivered', 'تُضاف عند التوصيل')}</h3><p class="muted small" style="margin:0">${L(`Points land in your balance once the order is marked Delivered${Lp.awardDelayDays ? ` (+${Lp.awardDelayDays} days)` : ''}. Cancelled orders earn nothing.`, `تُضاف النقاط بعد تحويل الطلب إلى "تم التوصيل"${Lp.awardDelayDays ? ` (+${Lp.awardDelayDays} أيام)` : ''}. الطلبات الملغاة لا تكسب نقاطاً.`)}</p></div>
      <div class="card">${icon('wallet')}<h3 style="margin:12px 0 4px">${Lp.redeemRate} ${L('points = 1 JOD', 'نقاط = 1 دينار')}</h3><p class="muted small" style="margin:0">${L('Use them at checkout on eligible products — a slider shows exactly how much you save.', 'استخدمها عند الدفع على المنتجات المشمولة — يظهر لك مقدار التوفير بالضبط.')}</p></div></div>`;
  }

  function render() {
    const u = S.auth.current(); const Lp = S.settings().loyalty;
    if (!u) {
      root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">KYLZ ${L('Loyalty', 'النقاط')}</span><h1>${L('Points on every hoodie and tee', 'نقاط على كل هودي وتيشيرت')}</h1><div class="row"><a class="btn btn-primary" href="${url('account.html?tab=register')}">${L('Join now', 'انضم الآن')}</a><a class="btn btn-ghost" href="${url('account.html?next=rewards')}">${L('Sign in', 'تسجيل الدخول')}</a></div></div></div><div class="container">${Lp.enabled ? rules(Lp) : K.empty('gift', L('Loyalty programme paused', 'برنامج النقاط متوقف'), '')}</div>`;
      return;
    }
    const sm = S.ledger.pointsSummary(u.id); const tx = S.ledger.pointsTx(u.id);
    const pending = S.ordersFor(u.id).filter((o) => !['cancelled', 'delivered'].includes(o.status)).reduce((s, o) => s + (o.pricing?.pointsToEarn || 0), 0);
    K.acct.shell('rewards', L('Loyalty points', 'نقاط الولاء'), L('Earn on every hoodie and T-shirt, redeem at checkout.', 'اكسب مع كل هودي وتيشيرت واستبدل عند الدفع.'), `
      ${!Lp.enabled ? `<div class="hint-box" style="margin-bottom:18px">${icon('alert')}<span>${L('The loyalty programme is paused. Your balance is kept.', 'برنامج النقاط متوقف حالياً. رصيدك محفوظ.')}</span></div>` : ''}
      <div class="grid-2" style="margin-bottom:24px;align-items:stretch">
        <div class="balance-card"><span class="muted">${L('Current points balance', 'رصيد النقاط الحالي')}</span><div class="big" data-balance>${sm.balance.toLocaleString()}</div>
          <p style="margin:0">${L('Redeemable value', 'القيمة القابلة للاستبدال')}: <b data-value>${money(sm.value)}</b></p>
          ${pending ? `<p class="muted small" style="margin:8px 0 0">+${pending} ${L('points pending on orders not yet delivered', 'نقطة معلّقة على طلبات لم تُسلَّم بعد')}</p>` : ''}
          <div class="row" style="margin-top:16px"><a class="btn btn-primary" href="${url('shop.html')}">${L('Shop to earn', 'تسوّق لتكسب')}</a><a class="btn btn-ghost" href="${url('cart.html')}">${L('Redeem in bag', 'استبدل في السلة')}</a></div></div>
        <div class="grid-2" style="gap:12px">
          <div class="stat"><span class="k">${icon('plus')} ${L('Total points earned', 'إجمالي النقاط المكتسبة')}</span><span class="v" data-earned>${sm.earned.toLocaleString()}</span></div>
          <div class="stat"><span class="k">${icon('tag')} ${L('Total points redeemed', 'إجمالي النقاط المستبدلة')}</span><span class="v" data-redeemed>${sm.redeemed.toLocaleString()}</span></div>
          <div class="stat"><span class="k">${icon('wallet')} ${L('Saved so far', 'وفّرت حتى الآن')}</span><span class="v">${money(sm.redeemed / Lp.redeemRate)}</span></div>
          <div class="stat"><span class="k">${icon('clock')} ${L('Pending', 'معلّقة')}</span><span class="v">${pending}</span></div></div></div>
      ${rules(Lp)}
      <div class="card-head"><h3>${L('Points transaction history', 'سجل معاملات النقاط')}</h3></div>
      ${tx.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>${L('Date', 'التاريخ')}</th><th>${L('Type', 'النوع')}</th><th>${L('Details', 'التفاصيل')}</th><th class="num">${L('Points', 'النقاط')}</th></tr></thead><tbody>${tx.map((t) => `<tr><td class="muted small">${K.date(t.createdAt, true)}</td><td>${esc(L(...(PT[t.type] || [t.type, t.type])))}</td><td>${esc(t.note)}</td><td class="num ${t.amount >= 0 ? 'amt-pos' : 'amt-neg'}">${t.amount >= 0 ? '+' : ''}${t.amount.toLocaleString()}</td></tr>`).join('')}</tbody></table></div>`
        : K.empty('gift', L('No points yet', 'لا توجد نقاط بعد'), L('Points appear here after your first order is delivered.', 'ستظهر النقاط هنا بعد توصيل طلبك الأول.'))}`);
  }
  K.ready(render);
})();
