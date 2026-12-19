/* =========================================================================
   KYLZ WEAR — Production dashboard (print team)
   Jobs are created automatically from custom-studio orders.
   Flow: new → printing → quality → done (order becomes "Ready").
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, K = window.KY;
  const { L, tr, esc, icon, url, $, $$ } = K;
  const page = document.body.dataset.page;
  const NAV = [[L('Production', 'الإنتاج')], ['prod-board', 'production-index.html', 'grid', 'Board', 'اللوحة', () => S.db.productionJobs.filter((j) => j.status === 'new').length], ['prod-jobs', 'production-jobs.html', 'layers', 'All jobs', 'كل المهام']];
  const FLOW = ['new', 'printing', 'quality', 'done'];
  const nextOf = (s) => FLOW[FLOW.indexOf(s) + 1];
  const item = (j) => S.order(j.orderId)?.items[j.itemIndex] || { color: j.color, size: j.size, qty: j.qty, type: 'custom', design: j.design };
  const cust = (j) => (S.customer(S.order(j.orderId)?.customerId) || { name: '—' }).name;
  const NEXT_LABEL = { new: ['Start printing', 'ابدأ الطباعة'], printing: ['Send to QC', 'أرسل للفحص'], quality: ['Mark done', 'تم التصنيع'] };

  async function advance(j, to, after) {
    to = to || nextOf(j.status); if (!to) return;
    if (to === 'done' && !(await K.confirmDialog(L(`Confirm ${j.id} is printed, checked and packed? The order will move to “Ready”.`, `تأكيد أن ${j.id} تمت طباعتها وفحصها وتغليفها؟ سينتقل الطلب إلى "جاهز".`), { title: L('Confirm manufacturing complete', 'تأكيد انتهاء التصنيع'), okText: L('Confirm done', 'تأكيد') }))) return;
    S.setJobStatus(j.id, to); K.toast(`${j.id} → ${K.statusLabel(to)}`); after && after();
  }

  function board(body) {
    function draw() {
      const J = S.db.productionJobs.filter((j) => j.status !== 'cancelled');
      const today = new Date().toISOString().slice(0, 10);
      body.innerHTML = `<div class="kpis">
        <div class="stat"><span class="k">${icon('bell')} ${L('New', 'جديدة')}</span><span class="v">${J.filter((j) => j.status === 'new').length}</span></div>
        <div class="stat"><span class="k">${icon('print')} ${L('In progress', 'قيد التنفيذ')}</span><span class="v">${J.filter((j) => j.status === 'printing' || j.status === 'quality').length}</span></div>
        <div class="stat"><span class="k">${icon('check')} ${L('Completed', 'مكتملة')}</span><span class="v">${J.filter((j) => j.status === 'done').length}</span></div>
        <div class="stat"><span class="k">${icon('clock')} ${L('Done today', 'أُنجزت اليوم')}</span><span class="v">${J.filter((j) => j.status === 'done' && j.history.some((h) => h.status === 'done' && h.at.slice(0, 10) === today)).length}</span></div></div>
        <div class="kanban">${FLOW.map((s) => { const col = J.filter((j) => j.status === s).sort((a, b) => (b.priority === 'high') - (a.priority === 'high') || a.createdAt.localeCompare(b.createdAt));
          return `<div class="kan-col"><h4>${K.badge(s)}<span class="muted">${col.length}</span></h4>${col.length ? col.slice(0, s === 'done' ? 8 : 50).map((j) => { const it = item(j); return `<div class="job"><div class="job-top"><span class="thumb-sm">${K.itemArt(it)}</span><div style="min-width:0"><a class="link mono small" href="${url('production-job-details.html?id=' + j.id)}">${j.id}</a><div class="small">${esc(K.colorName(j.color))} · ${j.size} · ×${j.qty}</div>${j.priority === 'high' ? `<span class="prio">${L('High priority', 'أولوية عالية')}</span>` : ''}</div></div>
            ${j.adminNotes ? `<div class="muted small">📝 ${esc(j.adminNotes)}</div>` : ''}<div class="job-actions"><a class="btn btn-ghost btn-xs" href="${url('production-job-details.html?id=' + j.id)}">${icon('eye')} ${L('Open', 'فتح')}</a>${NEXT_LABEL[s] ? `<button class="btn btn-primary btn-xs" data-next="${j.id}">${L(...NEXT_LABEL[s])}</button>` : ''}</div></div>`; }).join('') : `<p class="muted small center" style="padding:20px 0">${L('Empty', 'فارغ')}</p>`}</div>`; }).join('')}</div>`;
    }
    draw();
    body.addEventListener('click', (e) => { const n = e.target.closest('[data-next]'); if (n) advance(S.db.productionJobs.find((j) => j.id === n.dataset.next), null, draw); });
  }

  function jobs(body) {
    const st = { s: K.qs('status') || '', q: '' };
    function draw() {
      const list = S.db.productionJobs.filter((j) => (!st.s || j.status === st.s) && (!st.q || (j.id + j.orderId + cust(j)).toLowerCase().includes(st.q.toLowerCase())));
      $('[data-list]').innerHTML = list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th></th><th>${L('Job', 'المهمة')}</th><th>${L('Customer', 'العميل')}</th><th>${L('Colour / size', 'اللون / المقاس')}</th><th class="num">${L('Qty', 'الكمية')}</th><th>${L('Station', 'المحطة')}</th><th>${L('Created', 'التاريخ')}</th><th>${L('Status', 'الحالة')}</th><th></th></tr></thead><tbody>${list.map((j) => `<tr><td><span class="thumb-sm">${K.itemArt(item(j))}</span></td><td><a class="link mono" href="${url('production-job-details.html?id=' + j.id)}">${j.id}</a>${j.priority === 'high' ? ` <span class="badge badge-bad">${L('High', 'عالية')}</span>` : ''}</td><td>${esc(cust(j))}</td><td class="small">${esc(K.colorName(j.color))} · ${j.size}</td><td class="num">${j.qty}</td><td class="small">${esc(j.assignedTo || '—')}</td><td class="muted small">${K.date(j.createdAt)}</td><td>${K.badge(j.status)}</td><td>${NEXT_LABEL[j.status] ? `<button class="btn btn-ghost btn-xs" data-next="${j.id}">${L(...NEXT_LABEL[j.status])}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : K.empty('factory', L('No jobs', 'لا توجد مهام'), L('Custom orders from the studio appear here.', 'تظهر هنا طلبات الاستوديو المخصصة.'));
    }
    body.innerHTML = `<div class="a-toolbar"><div class="search">${icon('search')}<input class="input" data-q placeholder="${L('Job, order or customer', 'المهمة، الطلب أو العميل')}"></div><div class="tabs">${[['', 'All', 'الكل'], ...FLOW.map((s) => [s, K.STATUS[s].en, K.STATUS[s].ar])].map(([k, en, ar]) => `<button class="tab ${st.s === k ? 'on' : ''}" data-s="${k}">${L(en, ar)}</button>`).join('')}</div></div><div data-list></div>`;
    draw();
    $('[data-q]').addEventListener('input', (e) => { st.q = e.target.value; draw(); });
    body.addEventListener('click', (e) => { const t = e.target.closest('[data-s]'); if (t) { st.s = t.dataset.s; $$('[data-s]').forEach((b) => b.classList.toggle('on', b === t)); draw(); } const n = e.target.closest('[data-next]'); if (n) advance(S.db.productionJobs.find((j) => j.id === n.dataset.next), null, draw); });
  }

  const cap = (x) => x[0].toUpperCase() + x.slice(1);
  function details(body) {
    const j = S.db.productionJobs.find((x) => x.id === K.qs('id')) || S.db.productionJobs[0];
    if (!j) { body.innerHTML = K.empty('factory', L('Job not found', 'المهمة غير موجودة'), '', `<a class="btn btn-ghost" href="${url('production-jobs.html')}">${L('All jobs', 'كل المهام')}</a>`); return; }
    function draw() {
      const it = item(j); const o = S.order(j.orderId) || { shipping: {} }; const d = it.design || {};
      const hex = S.colorById(j.color).hex; const ink = d.spec?.textColor || K.inkFor(hex);
      const front = d.sides && !d.sides.includes('front') ? K.hoodieSVG({ color: j.color, plain: true, garment: it.productType || j.productType }) : it.preview ? `<img src="${it.preview}" alt="">` : K.itemArt(it);
      const back = d.previewBack ? `<img src="${d.previewBack}" alt="">` : K.hoodieSVG({ color: j.color, view: 'back', plain: true, garment: it.productType || j.productType });
      const instructions = [
        L(`Garment: KYLZ ${K.typeName(it.productType || j.productType || 'hoodie')}, ${K.colorName(j.color)} (${hex}), size ${j.size}, quantity ${j.qty}.`, `القطعة: ${K.typeName(it.productType || j.productType || 'hoodie')} KYLZ، ${K.colorName(j.color)} (${hex})، مقاس ${j.size}، الكمية ${j.qty}.`),
        ...((it.stickers || []).filter((x) => x.kind === 'sticker').length ? [L('Stickers: ', 'الملصقات: ') + it.stickers.filter((x) => x.kind === 'sticker').map((x) => `${K.tr(x, 'name')} ×${x.qty}`).join(', ')] : []),
        L(`Method: ${j.method}. ${K.luminance(hex) < 0.2 ? 'Dark garment — print a white underbase first.' : 'Light garment — no underbase needed.'}`, `الطريقة: ${j.method}. ${K.luminance(hex) < 0.2 ? 'قماش داكن — اطبع طبقة بيضاء أساسية أولاً.' : 'قماش فاتح — لا حاجة لطبقة أساسية.'}`),
        ...(d.sides || ['front']).map((s) => ({
          front: L('Front: the print file covers the whole front panel (collar to waistband). Place it exactly as in the front mockup.', 'الأمام: ملف الطباعة يغطي الواجهة كاملة (من الياقة للحزام). اطبعه بنفس مكانه بصورة الأمام.'),
          back: L('Back: the print file covers the whole back panel (below the hood to the waistband). Place it exactly as in the back mockup.', 'الخلف: ملف الطباعة يغطي الظهر كامل (من تحت الكابيشن للحزام). اطبعه بنفس مكانه بصورة الخلف.'),
          left: L('Left sleeve (wearer’s left): outer side of the sleeve, top of the file at the shoulder seam, bottom at the cuff.', 'الكم الأيسر (يسار اللابس): الجهة الخارجية للكم، أعلى الملف عند خياطة الكتف وأسفله عند الأسوارة.'),
          right: L('Right sleeve (wearer’s right): outer side of the sleeve, top of the file at the shoulder seam, bottom at the cuff.', 'الكم الأيمن (يمين اللابس): الجهة الخارجية للكم، أعلى الملف عند خياطة الكتف وأسفله عند الأسوارة.')
        }[s] || '')),
        d.fonts?.length ? L(`Fonts used: ${d.fonts.join(', ')} (already in the print file).`, `الخطوط المستخدمة: ${d.fonts.join('، ')} (موجودة في ملف الطباعة).`) : '',
        L('Cure at 160 °C for 90 s. Wash-test one piece per batch. Fold with tissue, KYLZ sticker, polybag.', 'التثبيت على 160 درجة لمدة 90 ثانية. اختبار غسيل لقطعة من كل دفعة. طيّ مع ورق ناعم وملصق KYLZ وكيس.')].filter(Boolean);
      body.innerHTML = `<div class="row between"><a class="link small" href="${url('production-index.html')}">${L('← Back to board', '→ العودة للوحة')}</a><div class="row no-print"><button class="btn btn-ghost btn-sm" onclick="window.print()">${icon('print')} ${L('Print job sheet', 'طباعة ورقة المهمة')}</button></div></div>
        <div class="a-grid"><div class="stack">
          <div class="card"><div class="card-head"><h3>${L('Design', 'التصميم')}</h3>${K.badge(j.status)}</div><div class="design-pane">
            <figure><div>${front}</div><figcaption class="muted small center">${L('Front mockup', 'صورة الأمام')}</figcaption></figure>
            <figure><div>${back}</div><figcaption class="muted small center">${L('Back mockup', 'صورة الخلف')}</figcaption></figure>
            ${['left', 'right'].filter((s) => d['preview' + cap(s)] || d['print' + cap(s)]).map((s) => `<figure><div>${d['preview' + cap(s)] ? `<img src="${d['preview' + cap(s)]}" alt="">` : K.hoodieSVG({ color: j.color, view: s, plain: true, garment: it.productType || j.productType })}</div><figcaption class="muted small center">${K.sideName(s)}</figcaption></figure>`).join('')}
            ${d.printFront ? `<figure><div class="checker"><img src="${d.printFront}" alt=""></div><a class="btn btn-ghost btn-xs" download="${j.id}-front-print.png" href="${d.printFront}">${icon('download')} ${L('Front print file', 'ملف طباعة الأمام')}</a></figure>` : ''}
            ${d.printBack ? `<figure><div class="checker"><img src="${d.printBack}" alt=""></div><a class="btn btn-ghost btn-xs" download="${j.id}-back-print.png" href="${d.printBack}">${icon('download')} ${L('Back print file', 'ملف طباعة الخلف')}</a></figure>` : ''}
            ${['left', 'right'].filter((s) => d['print' + cap(s)]).map((s) => `<figure><div class="checker"><img src="${d['print' + cap(s)]}" alt=""></div><a class="btn btn-ghost btn-xs" download="${j.id}-${s}-sleeve-print.png" href="${d['print' + cap(s)]}">${icon('download')} ${s === 'left' ? L('Left sleeve print file', 'ملف طباعة الكم الأيسر') : L('Right sleeve print file', 'ملف طباعة الكم الأيمن')}</a></figure>`).join('')}
            ${!d.printFront && !d.printBack && !d.printLeft && !d.printRight ? `<p class="muted small" style="grid-column:1/-1">${L('No print file saved — the print is generated from the order text:', 'لا يوجد ملف طباعة محفوظ — الطباعة مولّدة من نص الطلب:')} <b style="color:${esc(ink)}">${esc(d.spec?.text || '—')}</b></p>` : ''}
          </div></div>
          <div class="card"><h3>${L('Print instructions', 'تعليمات الطباعة')}</h3><ol style="margin:0;padding-inline-start:20px;display:grid;gap:8px">${instructions.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
        </div>
        <div class="stack">
          <div class="card"><h3>${L('Job', 'المهمة')} <span class="mono">${j.id}</span></h3><dl class="spec">
            <dt>${L('Order', 'الطلب')}</dt><dd class="mono"><a class="link" href="${url('admin-orders.html?id=' + j.orderId)}">${j.orderId}</a></dd>
            <dt>${L('Customer', 'العميل')}</dt><dd>${esc(cust(j))}</dd><dt>${L('Ship to', 'الشحن إلى')}</dt><dd>${esc(o.shipping.city || '—')}</dd>
            <dt>${L('Colour', 'اللون')}</dt><dd><span class="row" style="gap:8px"><span class="sw" style="--c:${hex}"></span>${esc(K.colorName(j.color))}</span></dd>
            <dt>${L('Product', 'المنتج')}</dt><dd>${esc(K.typeName(it.productType || j.productType || 'hoodie'))}</dd>
            <dt>${L('Size', 'المقاس')}</dt><dd>${j.size}</dd><dt>${L('Quantity', 'الكمية')}</dt><dd>${j.qty}</dd>
            <dt>${L('Sides', 'الجهات')}</dt><dd>${(d.sides || ['front']).map((s) => K.sideName(s)).join(' + ')}</dd>
            <dt>${L('Elements', 'العناصر')}</dt><dd>${d.elements ?? '—'}</dd><dt>${L('Priority', 'الأولوية')}</dt><dd>${j.priority === 'high' ? `<span class="badge badge-bad">${L('High', 'عالية')}</span>` : L('Normal', 'عادية')}</dd>
            <dt>${L('Station', 'المحطة')}</dt><dd><select class="select" data-station style="height:34px">${['', 'Print Station 1', 'Print Station 2', 'Embroidery'].map((s) => `<option value="${s}" ${s === j.assignedTo ? 'selected' : ''}>${s || '—'}</option>`).join('')}</select></dd></dl></div>
          <div class="card"><h3>${L('Admin notes', 'ملاحظات الإدارة')}</h3><p class="${j.adminNotes ? '' : 'muted'}" style="margin:0">${esc(j.adminNotes || L('No notes from admin.', 'لا توجد ملاحظات من الإدارة.'))}</p></div>
          <div class="card stack" style="gap:10px"><h3 style="margin:0">${L('Production status', 'حالة الإنتاج')}</h3>
            <div class="chips">${FLOW.map((s) => `<button class="chip ${s === j.status ? 'on' : ''}" data-set="${s}">${esc(K.statusLabel(s))}</button>`).join('')}</div>
            <label class="field"><span>${L('Production note (optional)', 'ملاحظة الإنتاج (اختياري)')}</span><textarea class="textarea" data-note style="min-height:70px">${esc(j.notes || '')}</textarea></label>
            ${j.status !== 'done' && j.status !== 'cancelled' ? `<button class="btn btn-primary" data-complete>${icon('check')} ${L('Confirm manufacturing complete', 'تأكيد انتهاء التصنيع')}</button>` : j.status === 'done' ? `<div class="hint-box info">${icon('check')}<span>${L('Completed. The order is ready to ship.', 'مكتملة. الطلب جاهز للشحن.')}</span></div>` : ''}</div>
          <div class="card"><h3>${L('History', 'السجل')}</h3><div class="timeline">${j.history.slice().reverse().map((h) => `<div class="tl on"><i></i><div><b>${esc(K.statusLabel(h.status))}</b><div class="muted small">${K.date(h.at, true)}${h.note ? ' · ' + esc(h.note) : ''}</div></div></div>`).join('')}</div></div>
        </div></div>`;
    }
    draw();
    body.addEventListener('click', (e) => {
      const s = e.target.closest('[data-set]'); if (s && s.dataset.set !== j.status) advance(j, s.dataset.set, draw);
      if (e.target.closest('[data-complete]')) advance(j, 'done', draw);
    });
    body.addEventListener('change', (e) => { if (e.target.matches('[data-station]')) { j.assignedTo = e.target.value; S.save(); K.toast(L('Station updated', 'تم تحديث المحطة')); } if (e.target.matches('[data-note]')) { j.notes = e.target.value; S.save(); K.toast(L('Note saved', 'تم حفظ الملاحظة')); } });
  }

  const PAGES = { 'prod-board': [board, 'Production board', 'لوحة الإنتاج'], 'prod-jobs': [jobs, 'All jobs', 'كل المهام'], 'prod-job': [details, 'Job details', 'تفاصيل المهمة'] };
  if (PAGES[page]) K.ready(() => { const [fn, en, ar] = PAGES[page]; document.title = L(en, ar) + ' — KYLZ Production'; fn(K.admin.shell({ nav: NAV, active: page === 'prod-job' ? 'prod-jobs' : page, title: L(en, ar), tag: 'production' })); });
})();
