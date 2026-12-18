/* =========================================================================
   KYLZ WEAR — KYLZ AI (demo)
   Four services: Design Assistant, Design Generator, Shopping Assistant,
   Design Critic. Responses come from local rule-based "mock" engines.

   ▶ Connecting a real model later
   AIProvider.send() is the only place that talks to an AI. Set
   settings.ai.provider = 'live' (Admin → AI Management) and point
   settings.ai.endpoint to YOUR backend route (e.g. a Next.js /api/ai or a
   Supabase Edge Function). That server holds the API key and calls OpenAI /
   another provider. NEVER put an API key in this file or any frontend file.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, esc, money, icon, url, $, $$ } = K;
  if (document.body.dataset.page !== 'ai') return;

  const SERVICES = {
    assistant: { icon: 'sparkles', en: 'Design Assistant', ar: 'مساعد التصميم', den: 'Ideas for colours, fonts and layout.', dar: 'أفكار للألوان والخطوط والتنسيق.' },
    generator: { icon: 'image', en: 'Design Generator', ar: 'مولّد التصاميم', den: 'Describe it, get design concepts.', dar: 'صف فكرتك واحصل على تصاميم.' },
    shopping: { icon: 'bag', en: 'Shopping Assistant', ar: 'مساعد التسوق', den: 'Find the right hoodie for your style and budget.', dar: 'اعثر على الهودي المناسب لذوقك وميزانيتك.' },
    critic: { icon: 'eye', en: 'Design Critic', ar: 'ناقد التصميم', den: 'Feedback on contrast, text and balance.', dar: 'ملاحظات عن التباين والنصوص والتوازن.' }
  };

  /* ---------------- provider layer ---------------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const AIProvider = {
    async send(service, payload) {
      const cfg = S.settings().ai;
      if (!cfg.services[service]) throw new Error('disabled');
      const today = new Date().toISOString().slice(0, 10);
      if (S.db.aiLog.filter((x) => x.at.slice(0, 10) === today).length >= cfg.dailyLimit) throw new Error('limit');
      S.trackAI(service, payload.text || payload.prompt || '');
      if (cfg.provider === 'live') {
        try {
          const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service, lang: K.lang, ...payload }) });
          if (!r.ok) throw new Error('http ' + r.status);
          return await r.json(); // expected shape: same as the mock engines return
        } catch (e) { K.toast(L('Live AI endpoint unreachable — using demo replies.', 'تعذّر الوصول للذكاء الاصطناعي — سيتم استخدام ردود تجريبية.'), 'info'); }
      }
      await sleep(500 + Math.random() * 700);
      return Mock[service](payload);
    }
  };

  /* ---------------- helpers ---------------- */
  const PALETTES = {
    ember: { en: 'Ember on black', ar: 'ناري على أسود', hoodie: 'black', inks: ['#FF5A1F', '#F3F1EC', '#FFD23F'] },
    mono: { en: 'Monochrome', ar: 'أحادي اللون', hoodie: 'charcoal', inks: ['#F3F1EC', '#B7B7B4', '#141414'] },
    earth: { en: 'Desert earth', ar: 'ألوان الصحراء', hoodie: 'sand', inks: ['#4A5131', '#5A1C24', '#141414'] },
    ice: { en: 'Ice & navy', ar: 'جليدي وكحلي', hoodie: 'navy', inks: ['#4CC9F0', '#F3F1EC', '#E8E2D4'] },
    bone: { en: 'Bone classic', ar: 'عاجي كلاسيكي', hoodie: 'bone', inks: ['#141414', '#E2531E', '#4A5131'] },
    neon: { en: 'Night neon', ar: 'نيون ليلي', hoodie: 'black', inks: ['#F72585', '#3DDC97', '#4CC9F0'] }
  };
  const swatchRow = (arr) => `<div class="palette-row">${arr.map((h) => `<span style="background:${h}" title="${h}"></span>`).join('')}</div>`;
  const has = (t, words) => words.some((w) => t.includes(w));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------------- mock engines ---------------- */
  const Mock = {
    assistant({ text }) {
      const t = text.toLowerCase();
      if (has(t, ['colour', 'color', 'palette', 'لون', 'ألوان', 'الوان'])) {
        const keys = Object.keys(PALETTES); const a = PALETTES[pick(keys)], b = PALETTES[pick(keys.filter((k) => PALETTES[k] !== a))];
        return { text: L(`Two palettes that print well on heavyweight fleece:\n\n1. ${a.en} — ${K.colorName(a.hoodie)} hoodie with these inks:`, `لوحتان تُطبعان بشكل ممتاز على القماش الثقيل:\n\n1. ${a.ar} — هودي ${K.colorName(a.hoodie)} مع هذه الألوان:`),
          html: swatchRow(a.inks) + `<p style="margin:10px 0 4px">2. ${esc(L(b.en, b.ar))} — ${esc(K.colorName(b.hoodie))}</p>` + swatchRow(b.inks) + `<p class="muted small" style="margin-top:10px">${L('Rule of thumb: keep it to 2–3 ink colours and make sure the main text has strong contrast with the hoodie.', 'القاعدة: التزم بـ 2–3 ألوان للطباعة وتأكد أن النص الرئيسي واضح على لون الهودي.')}</p>`,
          actions: [{ label: L('Try palette 1 in studio', 'جرّب اللوحة 1 في الاستوديو'), href: url('custom-studio.html?color=' + a.hoodie) }] };
      }
      if (has(t, ['font', 'type', 'خط', 'خطوط'])) return { text: L('Font pairings that work on hoodies:\n\n• Anton (headline) + Space Grotesk (small details) — bold streetwear.\n• Bebas Neue + Permanent Marker — sporty with a handmade accent.\n• Reem Kufi (Arabic) + Space Grotesk (English) — clean bilingual.\n\nKeep the smallest text above ~2 cm tall when printed so it stays readable.', 'خطوط تناسب الهوديات:\n\n• Anton للعنوان + Space Grotesk للتفاصيل — ستايل ستريت وير جريء.\n• Bebas Neue + Permanent Marker — رياضي مع لمسة يدوية.\n• Reem Kufi للعربي + Space Grotesk للإنجليزي — ثنائي اللغة ونظيف.\n\nاجعل أصغر نص بارتفاع 2 سم تقريباً عند الطباعة ليبقى مقروءاً.') };
      if (has(t, ['place', 'position', 'where', 'back', 'front', 'مكان', 'خلف', 'أمام', 'وين'])) return { text: L('Placement guide:\n\n• Left chest (small logo, 8–10 cm) — subtle and premium.\n• Centre chest (20–25 cm) — the classic graphic hoodie.\n• Full back (up to 30 cm wide) — statement pieces, team names and numbers.\n• Combo: small logo front + big graphic back looks the most "designed".', 'دليل أماكن الطباعة:\n\n• الصدر الأيسر (شعار صغير 8–10 سم) — راقٍ وهادئ.\n• منتصف الصدر (20–25 سم) — الهودي الجرافيك الكلاسيكي.\n• كامل الظهر (حتى 30 سم) — للتصاميم الجريئة وأسماء الفرق والأرقام.\n• الأفضل: شعار صغير أمام + تصميم كبير خلف.') };
      if (has(t, ['team', 'club', 'فريق', 'نادي'])) return { text: L('Team hoodie idea: team name arched across the chest in Anton, a big number on the back, and each player’s name above the number. Use the team’s 2 colours max. Set the quantity in the studio for the whole team.', 'فكرة لهودي فريق: اسم الفريق بشكل مقوّس على الصدر بخط Anton، رقم كبير على الظهر، واسم كل لاعب فوق رقمه. استخدم لونين فقط من ألوان الفريق. حدد الكمية في الاستوديو لكل الفريق.'), actions: [{ label: L('Open team template', 'افتح قالب الفريق'), href: url('custom-studio.html') }] };
      if (has(t, ['grad', 'class', 'تخرج', 'دفعة'])) return { text: L('Graduation idea: "CLASS OF 2027" in varsity type on the front, everyone’s names in small caps on the back in a block. Bone hoodie with black ink looks timeless in photos.', 'فكرة للتخرج: "CLASS OF 2027" بخط جامعي على الأمام، وأسماء الدفعة بخط صغير على الظهر. هودي عاجي مع طباعة سوداء يبدو رائعاً في الصور.') };
      if (has(t, ['arabic', 'عربي', 'عبارة', 'slogan', 'quote', 'كلمة'])) return { text: L('Slogan ideas that fit KYLZ’s tone:\n\n• "على راسي" — playful and local\n• "عمّان بالليل" / AMMAN NIGHTS\n• "خلّيها على الله" — calm confidence\n• "مش مستعجل" — slow-living vibe\n\nSet Arabic in Reem Kufi or Changa, and pair with a small English line underneath.', 'أفكار لعبارات تناسب KYLZ:\n\n• "على راسي" — مرحة ومحلية\n• "عمّان بالليل" / AMMAN NIGHTS\n• "خلّيها على الله" — ثقة وهدوء\n• "مش مستعجل" — طابع هادئ\n\nاستخدم خط Reem Kufi أو Changa مع سطر إنجليزي صغير تحته.') };
      return { text: L('I can help with colour palettes, font pairings, where to place your print, and ideas for teams, graduations or Arabic slogans. What are you designing for?', 'أستطيع مساعدتك في لوحات الألوان، اختيار الخطوط، مكان الطباعة، وأفكار للفرق أو التخرج أو العبارات العربية. لأي مناسبة تصمم؟') };
    },

    shopping({ text }) {
      const t = text.toLowerCase();
      const nums = (t.match(/\d+(\.\d+)?/g) || []).map(Number);
      const budget = nums.length ? Math.max(...nums.filter((n) => n >= 10 && n <= 500)) || null : null;
      const colors = D.COLORS.filter((c) => t.includes(c.id) || t.includes(c.en.toLowerCase()) || t.includes(c.ar) || (c.id === 'black' && has(t, ['dark', 'غامق'])) || (c.id === 'bone' && has(t, ['white', 'cream', 'أبيض', 'ابيض'])) || (c.id === 'ash' && has(t, ['grey', 'gray', 'رمادي'])) || (c.id === 'navy' && has(t, ['blue', 'أزرق', 'ازرق'])) || (c.id === 'olive' && has(t, ['green', 'أخضر', 'اخضر']))).map((c) => c.id);
      const cats = [];
      if (has(t, ['oversize', 'baggy', 'loose', 'واسع', 'أوفر', 'اوفر'])) cats.push('oversized');
      if (has(t, ['zip', 'سحاب', 'سحّاب'])) cats.push('zip');
      if (has(t, ['graphic', 'print', 'logo', 'جرافيك', 'طباعة', 'رسمة'])) cats.push('graphic');
      if (has(t, ['plain', 'minimal', 'simple', 'basic', 'سادة', 'بسيط'])) cats.push('essentials');
      if (has(t, ['limited', 'rare', 'drop', 'محدود'])) cats.push('limited');
      const gift = has(t, ['gift', 'هدية']);
      let list = S.products.list().filter((p) => S.products.inStock(p));
      if (has(t, ['tee', 't-shirt', 'tshirt', 'shirt', 'تيشيرت', 'تيشرت', 'قميص'])) list = list.filter((p) => p.productType === 'tshirt');
      else if (has(t, ['hoodie', 'هودي'])) list = list.filter((p) => p.productType === 'hoodie');
      if (budget) list = list.filter((p) => S.products.price(p) <= budget);
      if (colors.length) list = list.filter((p) => p.colors.some((c) => colors.includes(c)));
      if (cats.length) list = list.filter((p) => cats.includes(p.category));
      list.sort((a, b) => (b.rating * Math.log(b.reviews + 2)) - (a.rating * Math.log(a.reviews + 2)));
      const understood = [budget && L(`under ${budget} JOD`, `أقل من ${budget} دينار`), colors.length && colors.map(K.colorName).join(L(' or ', ' أو ')), cats.length && cats.map((c) => { const x = D.CATEGORIES.find((y) => y.id === c); return L(x.en, x.ar); }).join(', ')].filter(Boolean);
      if (has(t, ['tee', 'shirt', 'تيشيرت', 'تيشرت'])) understood.push(L('T-shirts', 'تيشيرتات'));
      if (!understood.length && !gift) return { text: L('Tell me what you like and I’ll narrow it down — for example: "black oversized under 40", "something plain in bone", or "a gift for my brother, zip".', 'أخبرني بما يعجبك وسأختار لك — مثلاً: "أسود أوفر سايز أقل من 40"، "سادة لون عاجي"، أو "هدية لأخي بسحّاب".'), quick: [L('Black oversized under 40', 'أسود أوفر سايز أقل من 40'), L('Plain bone hoodie', 'هودي سادة عاجي'), L('Gift under 35', 'هدية أقل من 35')] };
      if (!list.length) return { text: L(`Nothing in stock matches ${understood.join(', ')} right now. You could design exactly that in the studio from ${S.typePrice('tshirt').base} JOD.`, `لا يوجد حالياً ما يطابق ${understood.join('، ')}. يمكنك تصميمه بنفسك في الاستوديو بدءاً من ${S.typePrice('tshirt').base} دينار.`), actions: [{ label: L('Open studio', 'افتح الاستوديو'), href: url('custom-studio.html' + (colors[0] ? '?color=' + colors[0] : '')) }] };
      const top = list.slice(0, 3);
      return { text: (understood.length ? L(`Looking for ${understood.join(', ')}. `, `تبحث عن ${understood.join('، ')}. `) : '') + (gift ? L('For gifts, our best sellers are the safe choice — and exchanges are free for 14 days.\n', 'للهدايا، الأكثر مبيعاً هو الخيار الآمن — والاستبدال مجاني خلال 14 يوماً.\n') : '') + L(`Here ${top.length === 1 ? 'is my pick' : `are my top ${top.length}`}:`, 'هذه أفضل اختياراتي:'),
        html: `<div class="mini-products">${top.map((p) => `<a class="mini-p" href="${url('product.html?id=' + p.id + (colors[0] && p.colors.includes(colors[0]) ? '&color=' + colors[0] : ''))}"><div class="art">${K.productArt(p, colors.find((c) => p.colors.includes(c)) || p.colors[0])}</div><b>${esc(K.tr(p, 'name'))}</b><span>${esc(K.typeName(p.productType))} · ${money(S.products.price(p))} · ★ ${p.rating}</span></a>`).join('')}</div>`,
        quick: [L('Cheaper options', 'خيارات أرخص'), L('Show zip hoodies', 'اعرض الهوديات بسحّاب'), L('Something limited', 'شيء محدود')] };
    },

    generator({ prompt, style, palette, hoodie }) {
      const pal = PALETTES[palette] || PALETTES.ember;
      const words = (prompt || 'KYLZ').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !['the', 'and', 'with', 'for', 'design', 'hoodie', 'make', 'want', 'that', 'تصميم', 'هودي', 'مع', 'على'].includes(w.toLowerCase()));
      const main = (words.slice(0, 2).join(' ') || 'KYLZ').toUpperCase();
      const sub = (words.slice(2, 5).join(' ') || (K.isAr ? 'عمّان 2026' : 'AMMAN · 2026')).toUpperCase();
      const isArabic = /[\u0600-\u06FF]/.test(main);
      const font = isArabic ? 'Reem Kufi, Changa, sans-serif' : style === 'vintage' ? 'Georgia, serif' : style === 'graffiti' ? 'Permanent Marker, cursive' : 'Anton, Impact, Arial Black, sans-serif';
      const [c1, c2, c3] = pal.inks;
      const v = [];
      const W = 300, H = 364;
      const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
      const fs = (txt, base) => Math.max(22, Math.min(base, 520 / Math.max(3, txt.length)));
      // 1 — arched badge
      v.push(wrap(`<defs><path id="ga" d="M40 170Q150 40 260 170"/></defs><text font-family="${font}" font-size="${fs(main, 48)}" fill="${c1}" text-anchor="middle" letter-spacing="2"><textPath href="#ga" startOffset="50%">${esc(main)}</textPath></text><text x="150" y="215" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="18" letter-spacing="5" fill="${c2}">${esc(sub)}</text>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${110 + i * 20}" cy="245" r="${5 - i * .7}" fill="${c3}"/>`).join('')}`));
      // 2 — stacked repeat
      v.push(wrap([0, 1, 2, 3, 4].map((i) => `<text x="150" y="${80 + i * 52}" text-anchor="middle" font-family="${font}" font-size="${fs(main, 54)}" fill="${i === 2 ? c1 : c2}" opacity="${i === 2 ? 1 : .35 + i * .08}">${esc(main)}</text>`).join('')));
      // 3 — box + halftone
      let dots = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) dots += `<circle cx="${45 + c * 15}" cy="${200 + r * 14}" r="${Math.max(.6, 5 - r * .55).toFixed(2)}" fill="${c2}"/>`;
      v.push(wrap(`<rect x="30" y="60" width="240" height="100" fill="${c1}"/><text x="150" y="${125 + (isArabic ? 0 : 6)}" text-anchor="middle" font-family="${font}" font-size="${fs(main, 56)}" fill="${K.inkFor(c1)}">${esc(main)}</text>${style === 'minimal' ? '' : dots}`));
      // 4 — minimal / emblem
      v.push(wrap(style === 'minimal'
        ? `<text x="150" y="160" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="${fs(main, 40)}" letter-spacing="6" fill="${c2}">${esc(main)}</text><line x1="110" y1="185" x2="190" y2="185" stroke="${c1}" stroke-width="3"/>`
        : `<circle cx="150" cy="170" r="110" fill="none" stroke="${c2}" stroke-width="5"/><circle cx="150" cy="170" r="96" fill="none" stroke="${c1}" stroke-width="2" stroke-dasharray="4 6"/><text x="150" y="${182}" text-anchor="middle" font-family="${font}" font-size="${fs(main, 46)}" fill="${c1}">${esc(main)}</text><text x="150" y="225" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13" letter-spacing="4" fill="${c2}">${esc(sub)}</text><path d="M150 70l6 14 15 1-11 10 3 15-13-8-13 8 3-15-11-10 15-1z" fill="${c3}"/>`));
      const names = [L('Arched badge', 'شعار مقوّس'), L('Echo stack', 'تكرار النص'), L('Box + halftone', 'صندوق ونقاط'), style === 'minimal' ? L('Minimal line', 'خط بسيط') : L('Emblem', 'شعار دائري')];
      return { text: L(`Here are 4 concepts for “${prompt}” in a ${style} style on a ${K.colorName(hoodie || pal.hoodie)} hoodie. Send any of them to the studio to edit.`, `هذه 4 أفكار لـ "${prompt}" بأسلوب ${style} على هودي ${K.colorName(hoodie || pal.hoodie)}. أرسل أياً منها للاستوديو لتعديله.`), designs: v.map((svg, i) => ({ svg, name: names[i] })), hoodie: hoodie || pal.hoodie };
    },

    critic({ design }) { return analyseDesign(design); }
  };

  /* ---------------- design critic (real heuristics on the saved studio design) ---------------- */
  const AREA = { front: { x: 125, y: 112, w: 150, h: 182 }, back: { x: 112, y: 104, w: 176, h: 250 } };
  function analyseDesign(d) {
    if (!d || !d.sides) return { empty: true };
    const hoodieHex = S.colorById(d.color).hex; const SC = 560 / 400;
    const items = []; let score = 100; const objs = [];
    ['front', 'back'].forEach((side) => (d.sides[side]?.objects || []).forEach((o) => objs.push({ ...o, side })));
    if (!objs.length) return { empty: true };
    const texts = objs.filter((o) => o.type === 'i-text' || o.type === 'textbox');
    const add = (lvl, en, ar, pts) => { items.push({ lvl, msg: L(en, ar) }); score -= pts || 0; };
    // contrast
    texts.forEach((o) => {
      if (typeof o.fill !== 'string' || !o.fill.startsWith('#')) return;
      const cr = K.contrast(o.fill, hoodieHex);
      if (cr < 2) add('bad', `“${o.text.slice(0, 18)}” almost disappears on ${K.colorName(d.color)} (contrast ${cr.toFixed(1)}:1). Use a lighter or darker ink.`, `"${o.text.slice(0, 18)}" يكاد يختفي على اللون ${K.colorName(d.color)} (تباين ${cr.toFixed(1)}:1). استخدم لوناً أفتح أو أغمق.`, 18);
      else if (cr < 3.5) add('warn', `“${o.text.slice(0, 18)}” has low contrast (${cr.toFixed(1)}:1) — fine for accents, weak for main text.`, `"${o.text.slice(0, 18)}" تباينه منخفض (${cr.toFixed(1)}:1) — مقبول للزينة وضعيف للنص الرئيسي.`, 8);
    });
    if (texts.length && texts.every((o) => typeof o.fill === 'string' && o.fill.startsWith('#') && K.contrast(o.fill, hoodieHex) >= 4.5)) add('good', 'All text has strong contrast with the hoodie colour.', 'كل النصوص واضحة على لون الهودي.');
    // readability
    texts.forEach((o) => { const cm = (o.fontSize * (o.scaleY || 1)) / SC / 440 * 72 * 0.7; if (cm < 1.2) add('warn', `“${o.text.slice(0, 18)}” will print about ${cm.toFixed(1)} cm tall — hard to read from a distance.`, `"${o.text.slice(0, 18)}" سيُطبع بارتفاع ${cm.toFixed(1)} سم تقريباً — صعب القراءة من بعيد.`, 7); });
    // fonts + colours
    const fonts = [...new Set(texts.map((o) => o.fontFamily))];
    if (fonts.length > 2) add('warn', `${fonts.length} different fonts (${fonts.join(', ')}). Two is usually the maximum for a clean look.`, `${fonts.length} خطوط مختلفة (${fonts.join('، ')}). خطان كحد أقصى يعطي مظهراً أنظف.`, 8);
    else if (texts.length) add('good', `Font choice is tidy (${fonts.join(' + ')}).`, `اختيار الخطوط مرتب (${fonts.join(' + ')}).`);
    const inks = [...new Set(objs.map((o) => (typeof o.fill === 'string' ? o.fill.toLowerCase() : null)).filter((x) => x && x.startsWith('#')))];
    if (inks.length > 4) add('warn', `${inks.length} ink colours. Screen printing costs rise with each colour — 3 or fewer is ideal.`, `${inks.length} ألوان طباعة. تكلفة الطباعة ترتفع مع كل لون — 3 أو أقل هو الأفضل.`, 6);
    // bounds + balance per side
    ['front', 'back'].forEach((side) => {
      const so = objs.filter((o) => o.side === side); if (!so.length) return;
      const A = AREA[side]; const ax = A.x * SC, ay = A.y * SC, aw = A.w * SC, ah = A.h * SC;
      let cx = 0, cy = 0, tw = 0, out = 0;
      so.forEach((o) => {
        const w = (o.width || 0) * Math.abs(o.scaleX || 1), h = (o.height || 0) * Math.abs(o.scaleY || 1);
        const left = o.originX === 'center' ? o.left - w / 2 : o.left, top = o.originY === 'center' ? o.top - h / 2 : o.top;
        if (left < ax - 2 || top < ay - 2 || left + w > ax + aw + 2 || top + h > ay + ah + 2) out++;
        const wt = w * h || 1; cx += (left + w / 2) * wt; cy += (top + h / 2) * wt; tw += wt;
      });
      const sideName = side === 'front' ? L('front', 'الأمام') : L('back', 'الخلف');
      if (out) add('bad', `${out} element(s) on the ${sideName} go past the print area and will be cut off.`, `${out} عنصر على ${sideName} يتجاوز منطقة الطباعة وسيُقص.`, 12);
      const offX = Math.abs(cx / tw - (ax + aw / 2)) / aw;
      if (offX > 0.18) add('warn', `The ${sideName} feels off-centre horizontally. Centre it, or commit to a clear left-chest placement.`, `تصميم ${sideName} غير متمركز أفقياً. ضعه في المنتصف أو اجعله بوضوح على الصدر الأيسر.`, 6);
      else add('good', `The ${sideName} composition is well balanced.`, `تكوين ${sideName} متوازن بشكل جيد.`);
    });
    if (!objs.some((o) => o.side === 'back')) add('tip', 'Tip: a small detail on the back (a date, a city, a number) makes the hoodie feel more finished.', 'نصيحة: تفصيل صغير على الظهر (تاريخ، مدينة، رقم) يجعل الهودي أكثر اكتمالاً.');
    const imgs = objs.filter((o) => o.type === 'image');
    imgs.forEach((o) => { if (o.width && o.width * Math.abs(o.scaleX || 1) > o.width * 1.3) add('warn', 'An uploaded image is enlarged beyond its original size and may print blurry.', 'تم تكبير صورة مرفوعة أكثر من حجمها الأصلي وقد تُطبع غير واضحة.', 8); });
    score = Math.max(20, Math.min(100, score));
    return { score, items, color: d.color, objs, counts: { texts: texts.length, other: objs.length - texts.length, fonts: fonts.length, inks: inks.length } };
  }
  function miniPreview(r) {
    // draw text objects approximately on the hoodie art so the user sees what was analysed
    const SC = 560 / 400; let overlay = '';
    r.objs.filter((o) => o.side === 'front').forEach((o) => {
      const x = o.left / SC, y = o.top / SC; const fsz = o.fontSize * (o.scaleY || 1) / SC;
      if (o.type === 'i-text') overlay += `<text x="${x}" y="${y + fsz * 0.35}" text-anchor="middle" font-family="${esc(o.fontFamily)}" font-size="${fsz}" fill="${esc(o.fill)}" transform="rotate(${o.angle || 0} ${x} ${y})">${esc(o.text)}</text>`;
      else overlay += `<rect x="${x - (o.width * (o.scaleX || 1)) / SC / 2}" y="${y - (o.height * (o.scaleY || 1)) / SC / 2}" width="${(o.width * (o.scaleX || 1)) / SC}" height="${(o.height * (o.scaleY || 1)) / SC}" fill="none" stroke="#FF5A1F" stroke-dasharray="4 3"/>`;
    });
    return K.hoodieSVG({ color: r.color, plain: true }).replace('</svg>', overlay + `<rect x="125" y="112" width="150" height="182" fill="none" stroke="rgba(255,90,31,.5)" stroke-dasharray="5 5"/></svg>`);
  }

  /* ---------------- UI ---------------- */
  let current = K.qs('tab') && SERVICES[K.qs('tab')] ? K.qs('tab') : 'assistant';
  const root = document.getElementById('page');
  root.innerHTML = `<div class="page-head"><div class="container"><span class="eyebrow">KYLZ AI</span><h1>${L('Your design and style assistant', 'مساعدك في التصميم والتسوق')}</h1>
    <p class="muted">${L('Demo mode: answers are generated locally with smart rules — no data leaves your browser. The code is ready to connect to a real AI service through a secure backend.', 'وضع تجريبي: الردود تُولّد محلياً بقواعد ذكية — لا تخرج أي بيانات من متصفحك. الكود جاهز للربط بخدمة ذكاء اصطناعي حقيقية عبر خادم آمن.')}</p></div></div>
    <div class="container ai-wrap"><nav class="ai-nav" data-nav></nav><section data-svc></section></div>`;

  function renderNav() {
    const cfg = S.settings().ai.services;
    $('[data-nav]').innerHTML = Object.entries(SERVICES).map(([k, s]) => `<button class="${k === current ? 'on' : ''} ${cfg[k] ? '' : 'off'}" data-svc-btn="${k}">${icon(s.icon)}<span><b>${L(s.en, s.ar)}</b><small>${cfg[k] ? L(s.den, s.dar) : L('Disabled by admin', 'معطّل من الإدارة')}</small></span></button>`).join('');
  }
  function errorMsg(e) { return e.message === 'disabled' ? L('This AI service is turned off in Admin → AI Management.', 'هذه الخدمة معطلة من لوحة الإدارة ← إدارة الذكاء الاصطناعي.') : e.message === 'limit' ? L('Daily demo limit reached. An admin can raise it in AI Management.', 'تم الوصول للحد اليومي. يمكن للمدير رفعه من إدارة الذكاء الاصطناعي.') : L('Something went wrong. Please try again.', 'حدث خطأ. حاول مرة أخرى.'); }

  function chatUI(svc, greeting, suggestions) {
    const s = SERVICES[svc];
    $('[data-svc]').innerHTML = `<div class="chat"><div class="chat-head"><h3>${icon(s.icon)} ${L(s.en, s.ar)}</h3><button class="btn btn-ghost btn-sm" data-clear-chat>${icon('refresh')} ${L('New chat', 'محادثة جديدة')}</button></div>
      <div class="chat-log" data-log></div><div class="chat-suggest" data-sug></div>
      <form class="chat-input" data-chat><input class="input" data-msg placeholder="${L('Type a message…', 'اكتب رسالتك…')}" autocomplete="off" aria-label="message"><button class="btn btn-primary" aria-label="${L('Send', 'إرسال')}">${icon('send')}</button></form></div>`;
    const log = $('[data-log]');
    const addMsg = (who, text, extra) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text; if (extra) { const x = document.createElement('div'); x.className = 'msg-extra'; x.innerHTML = extra; m.appendChild(x); } log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    const setSug = (arr) => { $('[data-sug]').innerHTML = (arr || []).map((q) => `<button class="chip" data-sq="${esc(q)}">${esc(q)}</button>`).join(''); };
    addMsg('bot', greeting); setSug(suggestions);
    async function send(text) {
      if (!text.trim()) return;
      addMsg('user', text); setSug([]);
      const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
      try {
        const r = await AIProvider.send(svc, { text, history: [] });
        typing.remove();
        const extra = (r.html || '') + (r.actions ? `<div class="row" style="margin-top:10px">${r.actions.map((a) => `<a class="btn btn-sm btn-light" href="${a.href}">${esc(a.label)}</a>`).join('')}</div>` : '');
        addMsg('bot', r.text, extra || null); setSug(r.quick || suggestions);
      } catch (e) { typing.remove(); addMsg('bot', errorMsg(e)); }
    }
    $('[data-chat]').addEventListener('submit', (e) => { e.preventDefault(); const i = $('[data-msg]'); const v = i.value; i.value = ''; send(v); });
    $('[data-svc]').onclick = (e) => { const q = e.target.closest('[data-sq]'); if (q) send(q.dataset.sq); if (e.target.closest('[data-clear-chat]')) render(); };
  }

  function generatorUI() {
    $('[data-svc]').onclick = null;
    $('[data-svc]').innerHTML = `<div class="chat" style="height:auto;min-height:0"><div class="chat-head"><h3>${icon('image')} ${L('Design Generator', 'مولّد التصاميم')}</h3><span class="badge badge-warn">${L('Demo concepts', 'أفكار تجريبية')}</span></div>
      <form class="gen-form" data-gen>
        <label class="field"><span>${L('Describe your design', 'صف التصميم الذي تريده')}</span><textarea class="textarea" data-prompt style="min-height:80px" placeholder="${L('e.g. “Amman nights, retro, for my friends group”', 'مثال: "عمّان بالليل، ستايل قديم، لمجموعة أصحابي"')}">${K.isAr ? 'عمّان بالليل' : 'Amman Nights crew'}</textarea></label>
        <div class="grid-3" style="gap:12px">
          <label class="field"><span>${L('Style', 'الأسلوب')}</span><select class="select" data-style><option value="streetwear">${L('Bold streetwear', 'ستريت وير جريء')}</option><option value="minimal">${L('Minimal', 'بسيط')}</option><option value="vintage">${L('Vintage', 'كلاسيكي قديم')}</option><option value="graffiti">${L('Graffiti', 'جرافيتي')}</option></select></label>
          <label class="field"><span>${L('Palette', 'لوحة الألوان')}</span><select class="select" data-pal>${Object.entries(PALETTES).map(([k, p]) => `<option value="${k}">${esc(L(p.en, p.ar))}</option>`).join('')}</select></label>
          <label class="field"><span>${L('Hoodie colour', 'لون الهودي')}</span><select class="select" data-hc><option value="">${L('Match palette', 'حسب اللوحة')}</option>${D.COLORS.map((c) => `<option value="${c.id}">${esc(L(c.en, c.ar))}</option>`).join('')}</select></label>
        </div>
        <div class="row between"><span class="muted small">${L('Each generation counts toward the daily demo limit.', 'كل توليد يُحسب من الحد اليومي التجريبي.')}</span><button class="btn btn-primary" data-go>${icon('sparkles')} ${L('Generate 4 concepts', 'ولّد 4 أفكار')}</button></div>
      </form><div data-out></div></div>`;
    $('[data-gen]').addEventListener('submit', async (e) => {
      e.preventDefault(); const prompt = $('[data-prompt]').value.trim();
      if (!prompt) { $('[data-prompt]').classList.add('invalid'); return; } $('[data-prompt]').classList.remove('invalid');
      const out = $('[data-out]'); const btn = $('[data-go]'); btn.classList.add('is-loading');
      out.innerHTML = `<div class="gen-results">${K.skeleton(4, 'sk-card')}</div><p class="muted small center" data-stage-txt>${L('Reading your prompt…', 'جارِ قراءة وصفك…')}</p>`;
      const stages = [L('Choosing typography…', 'جارِ اختيار الخطوط…'), L('Composing layouts…', 'جارِ تكوين التصاميم…'), L('Applying palette…', 'جارِ تطبيق الألوان…')];
      let si = 0; const iv = setInterval(() => { const st = $('[data-stage-txt]'); if (st) st.textContent = stages[si++ % stages.length]; }, 450);
      try {
        const r = await AIProvider.send('generator', { prompt, style: $('[data-style]').value, palette: $('[data-pal]').value, hoodie: $('[data-hc]').value });
        await sleep(600); clearInterval(iv);
        out.innerHTML = `<p style="padding:16px 20px 0;margin:0">${esc(r.text)}</p><div class="gen-results">${r.designs.map((d, i) => `<div class="gen-card"><div class="art">${K.hoodieSVG({ color: r.hoodie, plain: true })}<div class="print-over">${d.svg}</div></div><div class="gc-foot"><b style="width:100%;font-size:13px">${esc(d.name)}</b><button class="btn btn-primary btn-xs" data-use="${i}">${icon('edit')} ${L('Edit in studio', 'عدّل في الاستوديو')}</button><button class="btn btn-ghost btn-xs" data-dl="${i}">${icon('download')} SVG</button></div></div>`).join('')}</div>`;
        out.onclick = (ev) => {
          const u = ev.target.closest('[data-use]'), dl = ev.target.closest('[data-dl]');
          if (u) { S.storage.set('kylz_ai_design', r.designs[+u.dataset.use].svg); location.href = url('custom-studio.html?ai=1&color=' + r.hoodie); }
          if (dl) { const a = document.createElement('a'); a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.designs[+dl.dataset.dl].svg); a.download = 'kylz-ai-concept-' + (+dl.dataset.dl + 1) + '.svg'; a.click(); }
        };
      } catch (err) { clearInterval(iv); out.innerHTML = `<div style="padding:20px">${K.empty('alert', L('Could not generate', 'تعذّر التوليد'), errorMsg(err))}</div>`; }
      btn.classList.remove('is-loading');
    });
  }

  function criticUI() {
    $('[data-svc]').onclick = null;
    const studio = (() => { try { return JSON.parse(S.storage.get('kylz_studio_v1') || 'null'); } catch (e) { return null; } })();
    const saved = S.db.designs;
    $('[data-svc]').innerHTML = `<div class="chat" style="height:auto;min-height:0"><div class="chat-head"><h3>${icon('eye')} ${L('Design Critic', 'ناقد التصميم')}</h3>
      <div class="row" style="gap:8px"><select class="select" data-pick style="height:38px;width:auto"><option value="current">${L('Current studio design', 'التصميم الحالي في الاستوديو')}</option>${saved.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select><button class="btn btn-primary btn-sm" data-run>${icon('sparkles')} ${L('Analyse', 'حلّل')}</button></div></div>
      <div data-report style="padding:20px">${studio ? `<p class="muted">${L('Press “Analyse” to review your current studio design.', 'اضغط "حلّل" لمراجعة تصميمك الحالي.')}</p>` : K.empty('edit', L('No design to analyse yet', 'لا يوجد تصميم لتحليله'), L('Create something in the Design Studio first, then come back here.', 'صمّم شيئاً في الاستوديو أولاً ثم عد إلى هنا.'), `<a class="btn btn-primary" href="${url('custom-studio.html')}">${L('Open studio', 'افتح الاستوديو')}</a>`)}</div></div>`;
    $('[data-run]').addEventListener('click', async () => {
      const v = $('[data-pick]').value; const d = v === 'current' ? studio : saved.find((x) => x.id === v);
      const box = $('[data-report]'); const btn = $('[data-run]'); btn.classList.add('is-loading');
      box.innerHTML = `<div class="skeleton sk-line" style="width:60%"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line" style="width:80%"></div>`;
      try {
        const r = await AIProvider.send('critic', { design: d, text: 'critic' });
        if (r.empty) { box.innerHTML = K.empty('edit', L('This design is empty', 'هذا التصميم فارغ'), L('Add text or images in the studio, then analyse again.', 'أضف نصاً أو صوراً في الاستوديو ثم حلّل مجدداً.'), `<a class="btn btn-primary" href="${url('custom-studio.html')}">${L('Open studio', 'افتح الاستوديو')}</a>`); }
        else {
          const verdict = r.score >= 85 ? L('Ready to print', 'جاهز للطباعة') : r.score >= 65 ? L('Good — a few tweaks', 'جيد — يحتاج تعديلات بسيطة') : L('Needs work before printing', 'يحتاج تحسين قبل الطباعة');
          const ic = { good: 'check', warn: 'alert', bad: 'x', tip: 'sparkles' };
          box.innerHTML = `<div class="grid-2" style="align-items:start"><div class="stack"><div class="critic-score"><div class="score-ring" style="--v:${r.score}"><b>${r.score}</b></div><div><h3 style="margin:0">${verdict}</h3><p class="muted small" style="margin:4px 0 0">${r.counts.texts} ${L('texts', 'نصوص')} · ${r.counts.other} ${L('images/graphics', 'صور/رسومات')} · ${r.counts.fonts} ${L('fonts', 'خطوط')} · ${r.counts.inks} ${L('ink colours', 'ألوان طباعة')}</p></div></div>
            <div class="crit-list">${r.items.map((it) => `<div class="crit ${it.lvl === 'tip' ? 'good' : it.lvl}">${icon(ic[it.lvl])}<span>${esc(it.msg)}</span></div>`).join('')}</div>
            <a class="btn btn-primary" href="${url('custom-studio.html')}">${icon('edit')} ${L('Fix it in the studio', 'عدّله في الاستوديو')}</a></div>
            <div class="card" style="padding:14px"><div class="muted small" style="margin-bottom:6px">${L('What was analysed (front, approximate)', 'ما تم تحليله (الأمام، تقريبي)')}</div>${miniPreview(r)}</div></div>`;
        }
      } catch (e) { box.innerHTML = K.empty('alert', L('Could not analyse', 'تعذّر التحليل'), errorMsg(e)); }
      btn.classList.remove('is-loading');
    });
  }

  function render() {
    renderNav();
    if (!S.settings().ai.services[current]) { $('[data-svc]').innerHTML = K.empty('cpu', L('This service is turned off', 'هذه الخدمة معطّلة'), L('An admin disabled it in AI Management. Try another service.', 'قام المدير بتعطيلها من إدارة الذكاء الاصطناعي. جرّب خدمة أخرى.'), `<a class="btn btn-ghost" href="${url('admin-ai-management.html')}">${L('Open AI Management', 'افتح إدارة الذكاء الاصطناعي')}</a>`); return; }
    if (current === 'assistant') chatUI('assistant', L('Hi! I’m the KYLZ design assistant. Ask me about colours, fonts, placement, or ideas for a team, graduation or Arabic slogan.', 'أهلاً! أنا مساعد التصميم من KYLZ. اسألني عن الألوان، الخطوط، أماكن الطباعة، أو أفكار لفريق أو تخرج أو عبارة عربية.'), [L('Suggest a colour palette', 'اقترح لوحة ألوان'), L('Which fonts go together?', 'ما الخطوط المتناسقة؟'), L('Idea for a team hoodie', 'فكرة لهودي فريق'), L('Arabic slogan ideas', 'أفكار عبارات عربية')]);
    if (current === 'shopping') chatUI('shopping', L('Hey! Tell me your style, favourite colours and budget, and I’ll pick hoodies for you.', 'أهلاً! أخبرني بأسلوبك وألوانك المفضلة وميزانيتك وسأختار لك.'), [L('Black oversized under 40', 'أسود أوفر سايز أقل من 40'), L('Plain bone hoodie', 'هودي سادة عاجي'), L('Gift under 35', 'هدية أقل من 35'), L('Zip hoodie in grey', 'هودي سحّاب رمادي')]);
    if (current === 'generator') generatorUI();
    if (current === 'critic') criticUI();
  }
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-svc-btn]'); if (b) { current = b.dataset.svcBtn; history.replaceState(null, '', '?tab=' + current); render(); } });
  render();
  window.KYLZ_AI = { AIProvider, Mock, analyseDesign };
})();
