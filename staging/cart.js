/* =========================================================================
   KYLZ WEAR — Cart + Checkout (Final Business Rules)
   Breakdown: base prices · sticker additions · product discounts ·
   new-customer discount · loyalty redemption · (wallet) · delivery · total.
   Payment: Cash on Delivery only. All numbers come from KYLZ_STORE.quote(),
   which the server must recompute before accepting an order.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, tr, esc, money, icon, url, $ } = K;
  const page = document.body.dataset.page;
  const root = () => document.getElementById('page');

  const refNote = (n) => ({ invalid: L('This referral code doesn’t exist.', 'كود الإحالة غير موجود.'), own: L('You can’t use your own referral code.', 'لا يمكنك استخدام كود الإحالة الخاص بك.'), notfirst: L('Referral codes only work on a first order.', 'كود الإحالة يعمل على الطلب الأول فقط.') }[n.code] || '');
  const stickerLine = (l) => l.stickers?.length ? `<div class="stk-chips">${l.stickers.map((x) => `<span>${esc(tr(x, 'name'))}${x.qty > 1 ? ' ×' + x.qty : ''} · +${money(x.total)}</span>`).join('')}</div>` : '';

  function breakdownHTML(q) {
    const row = (label, val, cls) => `<div class="sum-row ${cls || ''}"><span>${label}</span><span>${val}</span></div>`;
    return `<div class="stack" style="gap:10px">
      ${row(L('Base product prices', 'أسعار المنتجات الأساسية'), money(q.baseTotal))}
      ${row(L('Sticker additions', 'إضافات الملصقات'), q.stickerTotal ? '+' + money(q.stickerTotal) : money(0))}
      ${q.productDiscount ? row(L('Product discounts', 'خصومات المنتجات'), '−' + money(q.productDiscount), 'disc') : ''}
      ${q.newCustomer ? row(L(`New customer discount (${q.newCustomer.pct}%)`, `خصم العميل الجديد (${q.newCustomer.pct}%)`), '−' + money(q.newCustomer.amount), 'disc') : ''}
      ${q.pointsUsed ? row(L(`Loyalty redemption (${q.pointsUsed} pts)`, `استبدال النقاط (${q.pointsUsed} نقطة)`), '−' + money(q.pointsValue), 'disc') : ''}
      ${q.walletUsed ? row(L('Wallet credit', 'رصيد المحفظة'), '−' + money(q.walletUsed), 'disc') : ''}
      ${row(L('Delivery fee (all Jordan)', 'رسوم التوصيل (كل الأردن)'), q.deliveryConfigured ? money(q.deliveryFee) : `<span style="color:var(--warn)">${L('Not set yet', 'غير محددة بعد')}</span>`)}
      <div class="sum-row total"><span>${L('Amount due on delivery', 'المبلغ المستحق عند الاستلام')}</span><span>${money(q.total)}</span></div>
      ${q.pointsToEarn ? `<div class="muted small">${icon('gift')} ${L(`You’ll earn ${q.pointsToEarn} points when this order is delivered.`, `ستكسب ${q.pointsToEarn} نقطة عند توصيل هذا الطلب.`)}</div>` : ''}
      ${!q.deliveryConfigured ? `<div class="hint-box">${icon('alert')}<span>${L('The store hasn’t set its delivery fee yet, so orders can’t be placed right now.', 'لم يحدد المتجر رسوم التوصيل بعد، لذلك لا يمكن إتمام الطلبات حالياً.')}</span></div>` : ''}
    </div>`;
  }

  function optionsHTML(q) {
    const st = S.settings(); const user = S.auth.current(); const c = S.cart.get(); const NC = st.pricing.newCustomerDiscount; const Lp = st.loyalty;
    const rn = q.notes.find((n) => n.field === 'ref');
    const refBox = (user && user.referredBy) || !NC.pct ? '' : `<div class="field"><span class="lbl">${L('Referral code (first order)', 'كود الإحالة (للطلب الأول)')}</span><div class="input-group"><input class="input" data-ref value="${esc(c.refCode || '')}" placeholder="LINA-7Q2"><button class="btn btn-ghost" data-apply-ref>${L('Apply', 'تطبيق')}</button></div>
      ${rn ? `<p class="${rn.ok ? 'field-ok' : 'field-err'}">${rn.ok ? L(`Applied — ${NC.pct}% off your first order.`, `تم التطبيق — خصم ${NC.pct}% على طلبك الأول.`) : refNote(rn)}</p>` : ''}</div>`;
    const loyaltyBox = !user ? `<div class="hint-box info">${icon('user')}<span><a class="link" href="${url('account.html?next=cart')}">${L('Sign in', 'سجّل الدخول')}</a> ${L('to earn and redeem points.', 'لتكسب نقاطاً وتستبدلها.')}</span></div>`
      : `<div class="sum-box">
        ${Lp.enabled ? `<div class="row between"><span>${L('Redeem points', 'استبدل النقاط')}</span><span class="muted small">${S.ledger.pointsBalance(user.id)} ${L('pts', 'نقطة')} = ${money(S.ledger.pointsBalance(user.id) / Lp.redeemRate)}</span></div>
          <input type="range" min="0" max="${q.maxPoints}" step="1" value="${q.pointsUsed}" data-points ${q.maxPoints < 1 ? 'disabled' : ''} aria-label="points">
          <div class="row between small"><span class="muted">${Lp.redeemRate} ${L('pts = 1 JOD', 'نقاط = 1 دينار')}</span><span><b data-pts-val>${q.pointsUsed}</b> ${L('pts', 'نقطة')} · <button class="link small" style="background:none;border:0;padding:0" data-max>${L('use max', 'الحد الأقصى')}</button></span></div>` : `<span class="muted small">${L('The loyalty programme is paused.', 'برنامج النقاط متوقف حالياً.')}</span>`}
        ${S.ledger.walletBalance(user.id) > 0 ? `<hr style="margin:4px 0"><div class="row between"><label class="check"><input type="checkbox" data-wallet ${c.useWallet ? 'checked' : ''}> ${L('Use wallet credit', 'استخدم رصيد المحفظة')}</label><span class="muted small">${money(S.ledger.walletBalance(user.id))}</span></div>` : ''}
      </div>`;
    return refBox + loyaltyBox;
  }

  function bindOptions(box, rerender) {
    box.addEventListener('click', (e) => {
      const ar = e.target.closest('[data-apply-ref]'); if (ar) { const code = $('[data-ref]', box).value.trim().toUpperCase(); ar.classList.add('is-loading'); S.referral.check(code).finally(() => { S.cart.setOpt({ refCode: code }); rerender(); }); }
      if (e.target.closest('[data-max]')) { S.cart.setOpt({ points: 1e9 }); rerender(); }
    });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-ref]')) { e.preventDefault(); e.target.nextElementSibling.click(); } });
    box.addEventListener('change', (e) => { if (e.target.matches('[data-wallet]')) { S.cart.setOpt({ useWallet: e.target.checked }); rerender(); } if (e.target.matches('[data-points]')) { S.cart.setOpt({ points: +e.target.value }); rerender(); } });
    box.addEventListener('input', (e) => { if (e.target.matches('[data-points]')) { const v = $('[data-pts-val]', box); if (v) v.textContent = e.target.value; } });
  }

  /* ============================ CART ============================ */
  function cartPage() {
    root().innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">${L('Your bag', 'سلتك')}</span><h1>${L('Shopping bag', 'سلة المشتريات')}</h1></div></div><div class="container" data-cart></div>`;
    const box = $('[data-cart]');
    function render() {
      const c = S.cart.get();
      if (!c.items.length) { box.innerHTML = K.empty('bag', L('Your bag is empty', 'سلتك فارغة'), L('Find something heavyweight — or design your own.', 'ابحث عن قطعة تعجبك — أو صمّمها بنفسك.'), `<div class="row" style="justify-content:center"><a class="btn btn-primary" href="${url('shop.html')}">${L('Shop now', 'تسوّق الآن')}</a><a class="btn btn-ghost" href="${url('custom-studio.html')}">${L('Open studio', 'افتح الاستوديو')}</a></div>`); return; }
      const q = S.quote();
      box.innerHTML = `<div class="cart-layout"><div>
        <div class="row between muted small" style="border-bottom:1px solid var(--line);padding-bottom:12px"><span>${S.cart.count()} ${L('items', 'قطع')}</span><button class="link small" style="background:none;border:0" data-clear>${icon('trash')} ${L('Clear bag', 'إفراغ السلة')}</button></div>
        ${q.lines.map((it, i) => {
          const raw = c.items[i]; const p = raw.type === 'product' ? S.products.get(raw.productId) : null;
          if (it.error) return `<div class="cart-item" data-key="${raw.key}"><div class="ci-art"></div><div><b>${esc(tr(raw, 'name') || raw.productId)}</b><p class="field-err">${L('This item is no longer available.', 'هذا المنتج لم يعد متاحاً.')}</p></div><div class="ci-right"><button class="link small" style="background:none;border:0;color:var(--muted)" data-rm>${icon('trash')} ${L('Remove', 'حذف')}</button></div></div>`;
          const colors = p ? p.colors : D.COLORS.map((x) => x.id);
          return `<div class="cart-item" data-key="${raw.key}">
            <a class="ci-art" href="${p ? url('product.html?id=' + p.id) : url('custom-studio.html')}">${K.itemArt(raw)}</a>
            <div><b>${esc(tr(it, 'name'))}</b> <span class="badge badge-muted">${esc(K.typeName(it.productType))}</span>${raw.type === 'custom' ? ` <span class="badge badge-accent">${L('Custom', 'مخصص')}</span>` : ''}
              <div class="muted small">${L('Base', 'أساسي')} ${money(it.basePrice)}${it.productDiscount ? ` − ${money(it.productDiscount)}` : ''}${it.stickersPerUnit ? ` + ${L('stickers', 'ملصقات')} ${money(it.stickersPerUnit)}` : ''} = <b style="color:var(--text)">${money(it.unitPrice)}</b> ${L('each', 'للقطعة')}</div>
              ${stickerLine(it)}
              ${it.errors?.length ? `<p class="field-err">${L('Some add-ons are no longer available:', 'بعض الإضافات لم تعد متاحة:')} ${it.errors.map((x) => esc(x.name)).join(', ')} — <button class="link small" style="background:none;border:0;padding:0" data-fix>${L('remove them', 'احذفها')}</button></p>` : ''}
              <div class="ci-opts">
                <select class="select" data-opt="color" aria-label="${L('Colour', 'اللون')}" ${raw.type === 'custom' ? 'disabled' : ''}>${colors.map((cid) => `<option value="${cid}" ${cid === it.color ? 'selected' : ''}>${esc(K.colorName(cid))}</option>`).join('')}</select>
                <select class="select" data-opt="size" aria-label="${L('Size', 'المقاس')}">${D.SIZES.map((z) => `<option ${z === it.size ? 'selected' : ''} ${p && !(p.stock[z] > 0) ? 'disabled' : ''}>${z}</option>`).join('')}</select>
              </div>
              ${p && (p.stock[it.size] || 0) < it.qty ? `<p class="field-err">${L('Only', 'متوفر فقط')} ${p.stock[it.size] || 0} ${L('left in this size', 'من هذا المقاس')}</p>` : ''}
            </div>
            <div class="ci-right"><b>${money(it.lineTotal)}</b>
              <div class="qty"><button data-qm aria-label="-">${icon('minus')}</button><input type="number" value="${it.qty}" min="1" max="50" data-qi aria-label="${L('Quantity', 'الكمية')}"><button data-qp aria-label="+">${icon('plus')}</button></div>
              <button class="link small" style="background:none;border:0;color:var(--muted)" data-rm>${icon('trash')} ${L('Remove', 'حذف')}</button></div>
          </div>`; }).join('')}
        <div class="row" style="margin-top:20px"><a class="btn btn-ghost btn-sm" href="${url('shop.html')}">${L('Continue shopping', 'متابعة التسوق')}</a></div>
      </div>
      <aside class="summary" data-summary><h3>${L('Order summary', 'ملخص الطلب')}</h3>${optionsHTML(q)}${breakdownHTML(q)}
        <a class="btn btn-primary btn-lg btn-block ${q.canCheckout ? '' : 'is-disabled'}" href="${q.canCheckout ? url('checkout.html') : '#'}" ${q.canCheckout ? '' : 'aria-disabled="true"'} data-go>${L('Checkout', 'إتمام الطلب')} ${icon('chevron')}</a>
        <div class="row muted small" style="justify-content:center">${icon('wallet')} ${L('Cash on delivery only', 'الدفع عند الاستلام فقط')}</div></aside></div>`;
      bindOptions($('[data-summary]'), render);
    }
    box.addEventListener('click', async (e) => {
      const row = e.target.closest('[data-key]'); const key = row?.dataset.key;
      const it = S.cart.get().items.find((x) => x.key === key);
      if (e.target.closest('[data-go].is-disabled')) { e.preventDefault(); K.toast(L('Checkout is unavailable until the store sets its delivery fee.', 'إتمام الطلب غير متاح حتى يحدد المتجر رسوم التوصيل.'), 'error'); return; }
      if (e.target.closest('[data-qm]') && it) { if (it.qty > 1) S.cart.update(key, { qty: it.qty - 1 }); render(); }
      if (e.target.closest('[data-qp]') && it) { S.cart.update(key, { qty: Math.min(50, it.qty + 1) }); render(); }
      if (e.target.closest('[data-fix]') && it) { S.cart.update(key, { stickers: it.stickers.filter((x) => S.stickers.sellable(S.stickers.get(x.id), it.productType || (S.products.get(it.productId) || {}).productType)) }); render(); }
      if (e.target.closest('[data-rm]') && it) { S.cart.remove(key); K.toast(L('Removed from bag', 'أزيل من السلة'), 'info'); render(); }
      if (e.target.closest('[data-clear]') && await K.confirmDialog(L('Remove everything from your bag?', 'إزالة كل شيء من السلة؟'), { danger: true, okText: L('Clear bag', 'إفراغ') })) { S.cart.clear(); render(); }
    });
    box.addEventListener('change', (e) => {
      const key = e.target.closest('[data-key]')?.dataset.key; if (!key) return;
      if (e.target.matches('[data-opt]')) { S.cart.update(key, { [e.target.dataset.opt]: e.target.value }); render(); }
      if (e.target.matches('[data-qi]')) { S.cart.update(key, { qty: Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)) }); render(); }
    });
    render();
  }

  /* ============================ CHECKOUT ============================ */
  function checkout() {
    const okId = K.qs('success'); if (okId) return success(okId);
    const c = S.cart.get();
    if (!c.items.length) { root().innerHTML = `<div class="container section">${K.empty('bag', L('Nothing to check out', 'لا يوجد ما يمكن طلبه'), L('Your bag is empty.', 'سلتك فارغة.'), `<a class="btn btn-primary" href="${url('shop.html')}">${L('Shop now', 'تسوّق الآن')}</a>`)}</div>`; return; }
    const user = S.auth.current(); const st = S.settings();
    const city = c.city || user?.city || 'Amman';
    root().innerHTML = `<div class="container" style="padding-top:36px">
      <div class="steps"><a href="${url('cart.html')}">${L('Bag', 'السلة')}</a>${icon('chevron')}<b>${L('Delivery details', 'بيانات التوصيل')}</b>${icon('chevron')}<span>${L('Confirmation', 'التأكيد')}</span></div>
      <div class="cart-layout"><form class="stack" data-form novalidate>
        <h1 style="font-size:36px">${L('Checkout', 'إتمام الطلب')}</h1>
        ${user ? `<div class="hint-box info">${icon('user')}<span>${L('Signed in as', 'مسجّل الدخول باسم')} <b>${esc(user.name)}</b></span></div>` : `<div class="hint-box info">${icon('user')}<span>${L('Checking out as a guest.', 'تطلب كزائر.')} <a class="link" href="${url('account.html?next=checkout')}">${L('Sign in', 'سجّل الدخول')}</a> ${L('to earn points.', 'لتكسب نقاطاً.')}</span></div>`}
        <div class="card stack"><h3 style="margin:0">${L('Delivery details', 'بيانات التوصيل')}</h3>
          <div class="grid-2"><label class="field"><span>${L('Full name', 'الاسم الكامل')} *</span><input class="input" id="co-name" name="name" value="${esc(user?.name || '')}" required autocomplete="name"></label>
          <label class="field"><span>${L('Phone number', 'رقم الهاتف')} *</span><input class="input" id="co-phone" name="phone" value="${esc(user?.phone || '')}" placeholder="07XXXXXXXX" inputmode="tel" required autocomplete="tel"></label></div>
          ${user ? '' : `<label class="field"><span>${L('Email (for order updates)', 'البريد الإلكتروني (لتحديثات الطلب)')}</span><input class="input" id="co-email" name="email" type="email" autocomplete="email"></label>`}
          <div class="grid-2"><label class="field"><span>${L('City / governorate', 'المدينة / المحافظة')} *</span><select class="select" id="co-city" name="city">${st.cities.map((x) => `<option ${x === city ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
          <label class="field"><span>${L('Area', 'المنطقة')} *</span><input class="input" id="co-area" name="area" value="${esc(user?.area || '')}" required></label></div>
          <label class="field"><span>${L('Address (street, building, floor)', 'العنوان (الشارع، البناية، الطابق)')} *</span><input class="input" id="co-address" name="address" value="${esc(user?.address || '')}" required autocomplete="street-address"></label>
          <label class="field"><span>${L('Order notes (optional)', 'ملاحظات الطلب (اختياري)')}</span><textarea class="textarea" id="co-notes" name="notes" style="min-height:80px" placeholder="${L('e.g. call before delivery', 'مثال: اتصل قبل التوصيل')}"></textarea></label>
          <p class="muted small" style="margin:0">${icon('truck')} ${L('Same delivery fee to every city in Jordan.', 'نفس رسوم التوصيل لكل مدن الأردن.')}</p>
        </div>
        <div class="card stack"><h3 style="margin:0">${L('Payment', 'طريقة الدفع')}</h3>
          <label class="pay-opt"><input type="radio" name="pay" value="cod" checked><div><b>${L('Cash on delivery (COD)', 'الدفع عند الاستلام')}</b><small>${L('Pay the courier in cash when your order arrives. This is the only payment method for now.', 'ادفع نقداً للمندوب عند وصول طلبك. هذه طريقة الدفع الوحيدة حالياً.')}</small></div>${icon('wallet')}</label>
        </div>
        <p class="field-err" data-err></p>
        <button class="btn btn-primary btn-lg" data-place>${L('Place order', 'تأكيد الطلب')} · <span data-total></span></button>
      </form>
      <aside class="summary" data-summary></aside></div></div>`;
    const form = $('[data-form]');
    function renderSummary() {
      const cityV = form.city.value; S.cart.setOpt({ city: cityV });
      const q = S.quote({ city: cityV });
      $('[data-summary]').innerHTML = `<h3>${L('Order summary', 'ملخص الطلب')}</h3><div class="stack" style="gap:12px">${q.lines.filter((x) => !x.error).map((it) => `<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="thumb-sm">${K.itemArt(it)}</span><div style="flex:1;min-width:0"><div style="font-weight:600;font-size:14px">${esc(tr(it, 'name'))}</div><div class="muted small">${esc(K.typeName(it.productType))} · ${esc(K.colorName(it.color))} · ${it.size} · ×${it.qty}</div>${stickerLine(it)}</div><b class="small">${money(it.lineTotal)}</b></div>`).join('')}</div><hr style="margin:0">` + optionsHTML(q) + breakdownHTML(q);
      $('[data-total]').textContent = money(q.total);
      $('[data-place]').disabled = !q.canCheckout;
    }
    bindOptions($('[data-summary]'), renderSummary);
    form.addEventListener('change', (e) => { if (e.target.name === 'city') renderSummary(); });
    renderSummary();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [];
      ['name', 'phone', 'area', 'address'].forEach((n) => { const v = form[n].value.trim(); const invalid = !v || (n === 'phone' && !/^(\+?962|0)?7[789]\d{7}$/.test(v.replace(/[\s-]/g, ''))); form[n].classList.toggle('invalid', invalid); if (invalid) bad.push(n); });
      if (bad.length) { $('[data-err]').textContent = bad.includes('phone') ? L('Check the highlighted fields. Phone should be a Jordanian mobile, e.g. 0791234567.', 'تحقق من الحقول المحددة. يجب أن يكون الرقم أردنياً، مثل 0791234567.') : L('Please complete the highlighted fields.', 'يرجى تعبئة الحقول المحددة.'); form.querySelector('.invalid')?.focus(); return; }
      $('[data-err]').textContent = '';
      const btn = $('[data-place]'); if (btn.classList.contains('is-loading')) return; btn.classList.add('is-loading'); btn.disabled = true;
      (async () => {
        const res = await S.placeOrder({ name: form.name.value.trim(), phone: form.phone.value.trim(), email: form.email?.value || '', city: form.city.value, area: form.area.value.trim(), address: form.address.value.trim() }, 'cod', form.notes.value.trim());
        btn.classList.remove('is-loading'); btn.disabled = false;
        if (!res.ok) {
          $('[data-err]').textContent = { delivery: L('The store hasn’t set its delivery fee yet, so orders can’t be placed.', 'لم يحدد المتجر رسوم التوصيل بعد، لذلك لا يمكن إتمام الطلب.'), sticker: L(`“${res.item?.errors?.[0]?.name || ''}” is no longer available. Update your bag and try again.`, `"${res.item?.errors?.[0]?.name || ''}" لم يعد متاحاً. عدّل السلة وحاول مجدداً.`),
            stock: L(`Sorry, ${tr(res.item || {}, 'name')} (${res.item?.size || ''}) just sold out.`, `عذراً، ${tr(res.item || {}, 'name')} (${res.item?.size || ''}) نفد للتو.`),
            price: L(`Prices changed — the new total is ${money(res.total)}. Check the summary and place the order again.`, `تغيّرت الأسعار — الإجمالي الجديد ${money(res.total)}. راجع الملخص وأكد الطلب مجدداً.`),
            shipping: L('Check the delivery details — the phone must be a Jordanian mobile and the city from the list.', 'تحقق من بيانات التوصيل — يجب أن يكون الرقم أردنياً والمدينة من القائمة.') }[res.error] || L('Could not place the order. Please try again.', 'تعذّر تأكيد الطلب. حاول مجدداً.');
          renderSummary(); return;
        }
        K.bumpCart(); location.href = url('checkout.html?success=' + res.order.id);
      })();
    });
  }

  function success(id) {
    const o = S.order(id);
    if (!o) { root().innerHTML = `<div class="container section">${K.errorState(L('Order not found.', 'الطلب غير موجود.'))}</div>`; return; }
    const user = S.auth.current(); const p = o.pricing;
    root().innerHTML = `<div class="container"><div class="success">
      <div class="tick">${icon('check')}</div>
      <span class="eyebrow">${L('Order placed', 'تم تأكيد الطلب')}</span>
      <h1 style="font-size:40px">${L('Thank you!', 'شكراً لك!')}</h1>
      <p class="muted">${L('Your order number is', 'رقم طلبك هو')} <b class="mono" style="color:var(--text)">${esc(o.id)}</b>. ${L(`Please have ${money(o.total)} in cash ready for the courier.`, `يرجى تجهيز ${money(o.total)} نقداً للمندوب.`)}</p>
      <div class="card" style="text-align:start;margin:26px 0">
        ${o.items.map((it) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:10px;align-items:flex-start"><span class="thumb-sm">${K.itemArt(it)}</span><div style="flex:1"><b>${esc(tr(it, 'name'))}</b><div class="muted small">${esc(K.typeName(it.productType))} · ${esc(K.colorName(it.color))} · ${it.size} · ×${it.qty} · ${money(it.unitPrice)} ${L('each', 'للقطعة')}</div>${stickerLine(it)}</div><b>${money(it.lineTotal)}</b></div>`).join('')}
        <hr>${breakdownHTML({ baseTotal: p.baseTotal, stickerTotal: p.stickerTotal, productDiscount: p.productDiscount, newCustomer: p.newCustomer, pointsUsed: p.pointsRedeemed, pointsValue: p.pointsValue, walletUsed: p.walletUsed, deliveryConfigured: true, deliveryFee: p.deliveryFee, total: p.total, pointsToEarn: user ? p.pointsToEarn : 0 })}
        <div class="sum-row" style="margin-top:10px"><span>${L('Delivery to', 'التوصيل إلى')}</span><span>${esc(o.shipping.city)}, ${esc(o.shipping.area)}</span></div>
        ${o.items.some((i) => i.type === 'custom') ? `<div class="hint-box info" style="margin-top:14px">${icon('factory')}<span>${L('Your custom design was sent to our production team. Printing takes 3–5 working days.', 'تم إرسال تصميمك لفريق الإنتاج. تستغرق الطباعة 3–5 أيام عمل.')}</span></div>` : ''}
      </div>
      <div class="row" style="justify-content:center">${user ? `<a class="btn btn-primary" href="${url('orders.html?id=' + o.id)}">${L('Track order', 'تتبع الطلب')}</a>` : `<a class="btn btn-primary" href="${url('account.html?tab=register')}">${L('Create an account to earn points', 'أنشئ حساباً لتكسب النقاط')}</a>`}<a class="btn btn-ghost" href="${url('shop.html')}">${L('Keep shopping', 'متابعة التسوق')}</a></div>
    </div></div>`;
  }

  K.ready(() => ({ cart: cartPage, checkout }[page] || (() => {}))());
  K.breakdownHTML = breakdownHTML; K.stickerLine = stickerLine;
})();
