/* =========================================================================
   KYLZ WEAR — Core UI (shared by every page)
   Layout (navbar/footer), language + RTL, toasts, modals, confirm dialogs,
   icons, money formatting and the hoodie illustration engine.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE;
  const D = window.KYLZ_DEMO;

  /* ---------- base path (works on GitHub Pages sub-paths and file://) ---------- */
  const me = document.currentScript && document.currentScript.src;
  const BASE = me ? me.replace(/main\.js(\?.*)?$/, '') : '';
  const url = (p) => BASE + p;

  /* ---------- language ---------- */
  const lang = (S.storage.get('kylz_lang') || 'ar') === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  document.documentElement.lang = lang;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  /** L('English', 'عربي') → string in the current language */
  const L = (en, ar) => (isAr ? (ar ?? en) : en);
  const tr = (obj, field) => obj ? (obj[field + '_' + lang] ?? obj[field + '_en'] ?? '') : '';
  function setLang(l) { S.storage.set('kylz_lang', l); location.reload(); }

  /* ---------- formatting ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (+n || 0).toFixed(2) + ' ' + L('JOD', 'د.أ');
  const date = (iso, withTime) => { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleDateString(isAr ? 'ar-JO' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + (withTime ? ' · ' + d.toLocaleTimeString(isAr ? 'ar-JO' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) : ''); };
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const STATUS = {
    pending:       { en: 'Pending',       ar: 'قيد المراجعة', tone: 'warn' },
    confirmed:     { en: 'Confirmed',     ar: 'مؤكد',         tone: 'info' },
    in_production: { en: 'In production', ar: 'قيد التصنيع',  tone: 'info' },
    ready:         { en: 'Ready',         ar: 'جاهز',          tone: 'accent' },
    shipped:       { en: 'Shipped',       ar: 'تم الشحن',      tone: 'info' },
    delivered:     { en: 'Delivered',     ar: 'تم التوصيل',    tone: 'ok' },
    cancelled:     { en: 'Cancelled',     ar: 'ملغي',          tone: 'bad' },
    new:           { en: 'New',           ar: 'جديد',          tone: 'warn' },
    printing:      { en: 'Printing',      ar: 'قيد الطباعة',   tone: 'info' },
    quality:       { en: 'Quality check', ar: 'فحص الجودة',    tone: 'accent' },
    done:          { en: 'Done',          ar: 'مكتمل',         tone: 'ok' },
    completed:     { en: 'Completed',     ar: 'مكتملة',        tone: 'ok' },
    reversed:      { en: 'Reversed',      ar: 'معكوسة',        tone: 'bad' },
    active:        { en: 'Active',        ar: 'فعّال',         tone: 'ok' },
    used:          { en: 'Used',          ar: 'مستخدم',        tone: 'muted' },
    adjusted:      { en: 'Adjusted (return)', ar: 'تعديل (إرجاع)', tone: 'warn' }
  };
  const statusLabel = (s) => L(STATUS[s]?.en || s, STATUS[s]?.ar || s);
  const badge = (s) => `<span class="badge badge-${STATUS[s]?.tone || 'muted'}">${esc(statusLabel(s))}</span>`;
  const colorName = (id) => { const c = S.colorById(id); return L(c.en, c.ar); };
  const PAY = { cod: { en: 'Cash on delivery', ar: 'الدفع عند الاستلام' }, online_demo: { en: 'Online (legacy demo)', ar: 'دفع إلكتروني (تجريبي سابق)' } };
  const payLabel = (p) => L(PAY[p]?.en || p, PAY[p]?.ar || p);

  /* ---------- icons (stroke icons, 24px grid) ---------- */
  const P = {
    bag: 'M6 7h12l1 13H5L6 7Z M9 7a3 3 0 0 1 6 0',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21a8 8 0 0 1 16 0',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20 20l-4-4',
    menu: 'M4 7h16 M4 12h16 M4 17h16',
    x: 'M6 6l12 12 M18 6 6 18',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z',
    plus: 'M12 5v14 M5 12h14', minus: 'M5 12h14',
    trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
    copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
    edit: 'M4 20h4L19 9l-4-4L4 16v4Z M14 6l4 4',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    chevron: 'M9 6l6 6-6 6', chevDown: 'M6 9l6 6 6-6',
    check: 'M5 12l5 5L20 7',
    upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16', download: 'M12 4v12 M7 11l5 5 5-5 M4 20h16',
    undo: 'M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3',
    layers: 'M12 3l9 5-9 5-9-5 9-5Z M3 13l9 5 9-5',
    up: 'M12 19V5 M6 11l6-6 6 6', down: 'M12 5v14 M6 13l6 6 6-6',
    type: 'M5 6V4h14v2 M12 4v16 M9 20h6',
    image: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15 9.5a1.5 1.5 0 1 0 0-.01',
    sparkles: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z',
    wallet: 'M3 7h16v13H3z M3 7l12-4v4 M16 13.5h.01',
    gift: 'M3 9h18v4H3z M5 13h14v8H5z M12 9v12 M12 9S10.5 4 8 4.5 7.5 9 12 9Zm0 0s1.5-5 4-4.5S16.5 9 12 9Z',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M2 21a7 7 0 0 1 14 0 M16 3.5a4 4 0 0 1 0 7.5 M22 21a7 7 0 0 0-4-6.3',
    box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z M3 7.5l9 4.5 9-4.5 M12 12v9',
    truck: 'M2 6h12v10H2z M14 10h4l3 3v3h-7 M6 19a2 2 0 1 0 0-.01 M17 19a2 2 0 1 0 0-.01',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M19.4 13a7.6 7.6 0 0 0 0-2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1L15 3.5h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5Z',
    chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
    cpu: 'M7 7h10v10H7z M10 2v3 M14 2v3 M10 19v3 M14 19v3 M2 10h3 M2 14h3 M19 10h3 M19 14h3',
    home: 'M3 11 12 4l9 7 M5 10v10h14V10',
    logout: 'M15 4h4v16h-4 M10 8l-4 4 4 4 M6 12h10',
    filter: 'M3 5h18l-7 8v6l-4-2v-4L3 5Z',
    send: 'M4 12 20 4l-6 16-3-7-7-1Z',
    refresh: 'M20 11a8 8 0 0 0-14.6-4.5L4 8 M4 4v4h4 M4 13a8 8 0 0 0 14.6 4.5L20 16 M20 20v-4h-4',
    rotate: 'M4 12a8 8 0 1 0 2.4-5.7L4 8.5 M4 4v4.5h4.5',
    zoomIn: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20 20l-4-4 M8 11h6 M11 8v6',
    zoomOut: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20 20l-4-4 M8 11h6',
    palette: 'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z M7.5 11h.01 M10 7h.01 M15 7.5h.01',
    ruler: 'M3 16 16 3l5 5L8 21l-5-5Z M7 12l2 2 M10 9l2 2 M13 6l2 2',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z M10 21h4',
    factory: 'M3 21V10l6 3V10l6 3V6l6-3v18H3Z M7 17h2 M12 17h2 M17 17h2',
    tag: 'M3 12V3h9l9 9-9 9-9-9Z M7.5 7.5h.01',
    cube: 'M12 2 3 7v10l9 5 9-5V7l-9-5Z M3 7l9 5 9-5 M12 12v10',
    msg: 'M4 5h16v11H8l-4 4V5Z',
    flip: 'M12 3v18 M8 7 4 12l4 5V7Z M16 7l4 5-4 5V7Z',
    shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z',
    phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z',
    mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
    pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 11v5 M12 8h.01',
    alert: 'M12 3 2 20h20L12 3Z M12 10v4 M12 17h.01',
    print: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z',
    play: 'M7 4l13 8-13 8V4Z', pause: 'M7 4h3v16H7z M14 4h3v16h-3z',
    move: 'M12 3v18 M3 12h18 M12 3 9 6 M12 3l3 3 M12 21l-3-3 M12 21l3-3 M3 12l3-3 M3 12l3 3 M21 12l-3-3 M21 12l-3 3'
  };
  const icon = (name, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[name] || P.info}"/></svg>`;
  const stars = (r) => { let s = ''; for (let i = 1; i <= 5; i++) s += `<svg class="star ${i <= Math.round(r) ? 'on' : ''}" viewBox="0 0 24 24"><path d="${P.star}"/></svg>`; return `<span class="stars" aria-label="${r} / 5">${s}</span>`; };

  /* ---------- hoodie illustration engine (SVG) ---------- */
  function shade(hex, amt) { // amt -1..1
    let h = String(hex).replace('#', ''); if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h, 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function luminance(hex) { const h = String(hex).replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { const l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  const inkFor = (hex) => (luminance(hex) > 0.35 ? '#141414' : '#F3F1EC');

  let gid = 0;
  /**
   * hoodieSVG({ color, view: 'front'|'back', print: {type,text}, ink, accent, zip, plain })
   * Returns an SVG string. viewBox 0 0 400 440. Chest print centre ≈ (200, 185).
   */
  /* print areas in hoodie-art units (viewBox 400×440). Front/back cover the whole body; left/right are the sleeves
     (seen from the side: shoulder seam down to the cuff). Shared by the studio, the 3D preview and the design critic. */
  const PRINT_AREAS = {
    hoodie: { front: { x: 100, y: 112, w: 200, h: 280 }, back: { x: 100, y: 104, w: 200, h: 288 }, left: { x: 172, y: 98, w: 56, h: 272 }, right: { x: 172, y: 98, w: 56, h: 272 } },
    tshirt: { front: { x: 92, y: 96, w: 216, h: 304 }, back: { x: 92, y: 88, w: 216, h: 312 }, left: { x: 171, y: 84, w: 58, h: 104 }, right: { x: 171, y: 84, w: 58, h: 104 } }
  };
  const SIDES = ['front', 'back', 'left', 'right'];
  const printAreas = (garment) => PRINT_AREAS[garment === 'tshirt' ? 'tshirt' : 'hoodie'];
  const sideName = (s) => ({ front: L('Front', 'الأمام'), back: L('Back', 'الخلف'), left: L('Left sleeve', 'الكم الأيسر'), right: L('Right sleeve', 'الكم الأيمن') }[s] || s);

  // side view (left/right): the garment seen from the side with the sleeve facing the viewer.
  // Drawn for the right side (front of the garment to the viewer's right); the left side is the mirror image.
  function sideSVG(o, id, base, dark, darker, light) {
    const tee = o.garment === 'tshirt';
    const torso = tee ? 'M146 82C160 74 240 74 256 82L264 404C264 414 256 420 246 420L154 420C144 420 136 414 136 404Z'
      : 'M138 116C146 102 254 102 262 116L274 398C274 410 266 418 256 418L144 418C134 418 126 410 126 398Z';
    const sleeve = tee ? 'M156 80C178 70 210 70 232 82L244 196C226 204 190 206 172 200Z'
      : 'M156 122C154 94 174 78 198 78C222 78 242 94 240 122C242 200 240 280 236 350L234 376L184 376L180 350C172 280 158 200 156 122Z';
    let g = `<path d="${torso}" fill="${shade(base, -0.1)}"/>`;
    if (tee) g += `<path d="M220 80C236 78 250 80 256 86C246 92 232 92 220 80Z" fill="${darker}"/><path d="M136 410H264" stroke="${darker}" stroke-opacity=".35" stroke-width="2"/>`;
    else g += `<path d="M140 116C116 96 114 58 142 44C168 32 202 40 216 66C224 82 222 98 214 106C190 102 160 106 140 116Z" fill="${dark}"/><path d="M150 108C138 92 140 66 160 58C178 52 198 60 206 78C196 80 172 90 150 108Z" fill="${darker}" opacity=".55"/><path d="M236 104C246 104 256 108 262 116" stroke="${darker}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + `<path d="M126 392H274V398C274 410 266 418 256 418H144C134 418 126 410 126 398Z" fill="${dark}" opacity=".55"/><path d="M272 300Q258 340 272 382" stroke="${darker}" stroke-opacity=".35" stroke-width="1.5" fill="none"/>`;
    g += `<path d="${torso}" fill="url(#${id}s)"/><path d="${torso}" fill="none" stroke="${darker}" stroke-opacity=".5" stroke-width="1.5"/>`;
    g += `<path d="${sleeve}" fill="${light}"/>`;
    if (tee) g += `<path d="M172 200C190 206 226 204 244 196L242 188C224 196 190 198 174 192Z" fill="${dark}" opacity=".6"/>`;
    else g += `<path d="M184 374L232 374L230 404C230 410 224 414 218 414L200 414C194 414 188 410 188 404Z" fill="${dark}"/>`;
    if (!tee) g += `<path d="M178 250Q200 258 238 246" stroke="${darker}" stroke-opacity=".25" stroke-width="1.5" fill="none"/><path d="M180 300Q204 306 236 296" stroke="${darker}" stroke-opacity=".18" stroke-width="1.5" fill="none"/>`;
    g += `<path d="${sleeve}" fill="url(#${id}s)"/><path d="${sleeve}" fill="url(#${id}v)"/><path d="${sleeve}" fill="none" stroke="${darker}" stroke-opacity=".7" stroke-width="1.8"/>`;
    return `<g${o.view === 'left' ? ' transform="matrix(-1 0 0 1 400 0)"' : ''}>${g}</g>`;
  }

  function hoodieSVG(o) {
    o = o || {}; const id = 'h' + (++gid);
    const base = o.color && o.color[0] === '#' ? o.color : S.colorById(o.color || 'black').hex;
    const dark = shade(base, -0.28), darker = shade(base, -0.45), light = shade(base, 0.12);
    const ink = o.ink || inkFor(base), accent = o.accent || '#FF5A1F';
    const back = o.view === 'back';
    const tee = o.garment === 'tshirt';
    const body = tee ? 'M146 74C166 92 234 92 254 74L318 98C334 104 344 112 352 124L388 192L338 220L314 186L312 404C312 414 304 420 294 420L106 420C96 420 88 414 88 404L86 186L62 220L12 192L48 124C56 112 66 104 82 98Z'
      : 'M128 88C150 100 250 100 272 88L330 110C350 118 358 135 362 160L386 330C388 342 380 348 368 350L340 354C330 355 324 350 322 340L304 215L304 400C304 412 296 418 286 418L114 418C104 418 96 412 96 400L96 215L78 340C76 350 70 355 60 354L32 350C20 348 12 342 14 330L38 160C42 135 50 118 70 110Z';
    let s = `<svg viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg" class="hoodie-svg" role="img" aria-label="hoodie">
<defs><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>`;
    if (o.view === 'left' || o.view === 'right') return s + (o.printOnly ? '' : sideSVG(o, id, base, dark, darker, light)) + '</svg>';
    const po = !!o.printOnly; let s0 = s;
    // hood
    if (!back && !tee) s += `<path d="M128 92C118 30 282 30 272 92C250 70 150 70 128 92Z" fill="${dark}"/>`;
    s += `<path d="${body}" fill="${base}"/>`;
    if (tee) {
      s += back ? `<path d="M146 74C166 84 234 84 254 74" stroke="${dark}" stroke-width="7" fill="none"/>` : `<path d="M146 74C166 98 234 98 254 74C234 86 166 86 146 74Z" fill="${darker}"/><path d="M146 74C166 98 234 98 254 74" stroke="${dark}" stroke-width="6" fill="none"/>`;
      s += `<path d="M62 220L12 192L18 180L68 208Z M338 220L388 192L382 180L332 208Z" fill="${dark}" opacity=".45"/><path d="M88 410H312" stroke="${darker}" stroke-opacity=".35" stroke-width="2"/>`;
    } else {
    if (back) s += `<path d="M138 90C150 58 250 58 262 90C262 120 238 150 200 156C162 150 138 120 138 90Z" fill="${shade(base, -0.12)}" stroke="${darker}" stroke-opacity=".35" stroke-width="1.5"/>`;
    // waistband + cuffs
    s += `<path d="M96 396H304V404C304 412 296 418 286 418H114C104 418 96 412 96 404Z" fill="${dark}" opacity=".55"/>`;
    s += `<path d="M18 318L46 322L42 352L32 350C20 348 12 342 14 330Z" fill="${dark}" opacity=".5"/><path d="M382 318L354 322L358 352L368 350C380 348 388 342 386 330Z" fill="${dark}" opacity=".5"/>`;
    if (!back) {
      s += `<path d="M150 92C165 122 235 122 250 92C235 106 165 106 150 92Z" fill="${darker}"/>`;
      if (o.zip) s += `<path d="M200 112V396" stroke="${darker}" stroke-width="3"/><rect x="196" y="112" width="8" height="14" rx="2" fill="#bdbdbd"/>`;
      else s += `<path d="M140 300H260L284 380H116Z" fill="${shade(base, -0.06)}" stroke="${darker}" stroke-opacity=".35" stroke-width="1.5"/>`;
      s += `<path d="M180 108L174 172M220 108L226 172" stroke="${shade(base, luminance(base) > .4 ? -0.35 : 0.5)}" stroke-width="3" stroke-linecap="round"/><rect x="170" y="170" width="7" height="12" rx="2" fill="${light}"/><rect x="223" y="170" width="7" height="12" rx="2" fill="${light}"/>`;
    }
    // seams
    s += `<path d="M96 215L94 170M304 215L306 170" stroke="${darker}" stroke-opacity=".25" stroke-width="1.5" fill="none"/>`;
    }
    if (po) s = s0;
    // print
    const pr = o.print || {}; const t = esc(pr.text || '');
    const cx = 200, cy = back ? (tee ? 215 : 230) : (tee ? 175 : 190);
    if (!o.plain) switch (pr.type) {
      case 'wordmark': s += `<text x="${cx}" y="${cy + 8}" text-anchor="middle" font-family="Space Grotesk,Arial Black,sans-serif" font-weight="700" font-size="44" letter-spacing="-1" fill="${ink}">${t}</text><g fill="${accent}"><circle cx="${cx + 52}" cy="${cy + 20}" r="3"/><circle cx="${cx + 61}" cy="${cy + 20}" r="2"/></g>`; break;
      case 'arch': s += `<path id="${id}a" d="M120 ${cy + 25}Q200 ${cy - 45} 280 ${cy + 25}" fill="none"/><text font-family="Space Grotesk,Arial Black,sans-serif" font-weight="700" font-size="25" letter-spacing="2" fill="${ink}"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${t}</textPath></text><g fill="${accent}">${[0,1,2,3,4].map((i) => `<circle cx="${172 + i * 14}" cy="${cy + 30}" r="${3 - i * 0.4}"/>`).join('')}</g>`; break;
      case 'dots': { let d = ''; for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) { const rad = Math.max(0.6, 4.4 - r * 0.6 - Math.abs(c - 5) * 0.2); d += `<circle cx="${150 + c * 10}" cy="${cy - 26 + r * 10}" r="${rad.toFixed(2)}"/>`; } s += `<g fill="${ink}">${d}</g>`; if (t) s += `<text x="${cx}" y="${cy + 58}" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="16" letter-spacing="4" fill="${accent}">${t}</text>`; break; }
      case 'box': s += `<rect x="${cx - 62}" y="${cy - 24}" width="124" height="44" fill="${accent}"/><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-family="Space Grotesk,Arial Black,sans-serif" font-weight="700" font-size="32" fill="#fff">${t}</text>`; break;
      case 'stack': s += [0, 1, 2, 3].map((i) => `<text x="${cx}" y="${cy - 22 + i * 22}" text-anchor="middle" font-family="Space Grotesk,Arial Black,sans-serif" font-weight="700" font-size="24" letter-spacing="1" fill="${i === 3 ? accent : ink}" opacity="${1 - i * 0.18}">${t}</text>`).join(''); break;
      case 'minimal': s += `<text x="${cx + 52}" y="${cy - 22}" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="15" letter-spacing="2" fill="${ink}">${t}</text>`; break;
      case 'custom': s += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="Space Grotesk,Arial Black,sans-serif" font-weight="700" font-size="${Math.max(16, Math.min(34, 260 / Math.max(4, t.length)))}" fill="${pr.color || ink}">${t}</text>`; break;
      default: break;
    }
    if (po) return s + '</svg>';
    s += `<path d="${body}" fill="url(#${id}s)"/><path d="${body}" fill="url(#${id}v)"/><path d="${body}" fill="none" stroke="${darker}" stroke-opacity=".5" stroke-width="1.5"/></svg>`;
    return s;
  }
  // Raster version for canvases (studio, previews): returns a Promise<dataURL> of the tinted hoodie (800×880)
  const gcache = {};
  function garmentImage(color, view, garment) {
    const hex = color && color[0] === '#' ? color : S.colorById(color || 'black').hex;
    const key = [hex, view, garment].join('|'); if (gcache[key]) return gcache[key];
    return (gcache[key] = Promise.resolve('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hoodieSVG({ color: hex, view, plain: true, garment }).replace('<svg ', '<svg width="800" height="880" '))));
  }
  const productArt = (p, color, view) => p.images ? `<img src="${esc(/^(data:|https?:)/.test(p.images[view === 'back' ? 'back' : 'front'] || '') ? p.images[view === 'back' ? 'back' : 'front'] : url(p.images[view === 'back' ? 'back' : 'front'] || p.images.front))}" alt="${esc(tr(p, 'name'))}" loading="lazy" class="photo-img">` : p.image && !view ? `<img src="${esc(p.image)}" alt="${esc(tr(p, 'name'))}" loading="lazy">` : hoodieSVG({ color: color || p.colors[0], print: p.print, zip: p.category === 'zip' && p.productType !== 'tshirt', view, garment: p.productType });
  const itemArt = (it) => {
    if (it.preview) return `<img src="${esc(it.preview)}" alt="">`;
    if (it.type === 'custom') return hoodieSVG({ color: it.color, garment: it.productType, print: { type: 'custom', text: it.design?.spec?.text || 'KYLZ', color: it.design?.spec?.textColor } });
    const p = S.products.get(it.productId); return p ? productArt(p, it.color) : hoodieSVG({ color: it.color, garment: it.productType });
  };

  const stickerArt = (st) => st ? (st.image ? `<img src="${esc(st.image)}" alt="${esc(tr(st, 'name'))}">` : (st.svg || '')) : '';
  const typeName = (t) => { const x = D.PRODUCT_TYPES.find((y) => y.id === t); return x ? L(x.en, x.ar) : t; };
  const fee = () => S.settings().pricing.deliveryFee;
  const feeText = () => S.deliveryConfigured() ? money(fee()) : L('to be confirmed', 'سيُحدد لاحقاً');

  /* ---------- toasts ---------- */
  function toast(msg, type) {
    let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'toast toast-' + (type || 'ok');
    el.innerHTML = icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check') + `<span>${esc(msg)}</span>`;
    box.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  /* ---------- modal + confirm ---------- */
  function modal({ title, body, footer, size, onOpen, onClose }) {
    const wrap = document.createElement('div'); wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal ${size ? 'modal-' + size : ''}" role="dialog" aria-modal="true" aria-label="${esc(title || '')}">
      <div class="modal-head"><h3>${esc(title || '')}</h3><button class="icon-btn" data-close aria-label="${L('Close', 'إغلاق')}">${icon('x')}</button></div>
      <div class="modal-body">${body || ''}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</div>`;
    document.body.appendChild(wrap); document.body.classList.add('no-scroll');
    const close = () => { wrap.classList.remove('in'); document.body.classList.remove('no-scroll'); setTimeout(() => wrap.remove(), 200); document.removeEventListener('keydown', onKey); onClose && onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    requestAnimationFrame(() => wrap.classList.add('in'));
    onOpen && onOpen(wrap.querySelector('.modal'), close);
    return { el: wrap.querySelector('.modal'), close };
  }
  function confirmDialog(message, { title, okText, danger } = {}) {
    return new Promise((resolve) => {
      let done = false;
      const m = modal({ title: title || L('Are you sure?', 'هل أنت متأكد؟'), size: 'sm',
        body: `<p class="muted">${esc(message)}</p>`,
        footer: `<button class="btn btn-ghost" data-close>${L('Cancel', 'إلغاء')}</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(okText || L('Confirm', 'تأكيد'))}</button>`,
        onClose: () => { if (!done) resolve(false); } });
      m.el.querySelector('[data-ok]').addEventListener('click', () => { done = true; resolve(true); m.close(); });
    });
  }

  /* ---------- states ---------- */
  const empty = (ic, title, text, action) => `<div class="empty">${icon(ic)}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${action || ''}</div>`;
  const skeleton = (n, cls) => Array.from({ length: n || 4 }, () => `<div class="skeleton ${cls || 'sk-card'}"></div>`).join('');
  const errorState = (text) => `<div class="empty error">${icon('alert')}<h3>${L('Something went wrong', 'حدث خطأ ما')}</h3><p>${esc(text || '')}</p><button class="btn btn-ghost" onclick="location.reload()">${L('Try again', 'حاول مجدداً')}</button></div>`;

  /* ---------- wishlist ---------- */
  const wish = {
    get() { try { return JSON.parse(S.storage.get('kylz_wish_v1') || '[]'); } catch (e) { return []; } },
    has: (id) => wish.get().includes(id),
    toggle(id) { const w = wish.get(); const i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.push(id); S.storage.set('kylz_wish_v1', JSON.stringify(w)); document.dispatchEvent(new CustomEvent('kylz:wish')); return i < 0; }
  };

  /* ---------- product card ---------- */
  function productCard(p) {
    const out = !S.products.inStock(p);
    const price = S.products.price(p), base = S.products.base(p);
    const badgeTxt = out ? L('Sold out', 'نفدت الكمية') : p.badge === 'new' ? L('New', 'جديد') : p.badge === 'bestseller' ? L('Best seller', 'الأكثر مبيعاً') : p.badge === 'limited' ? L('Limited', 'محدود') : p.discountPct ? '-' + p.discountPct + '%' : '';
    return `<article class="pcard ${out ? 'is-out' : ''}" data-id="${p.id}">
      <a class="pcard-media ${p.images ? 'photo' : ''}" href="${url('product.html?id=' + p.id)}" aria-label="${esc(tr(p, 'name'))}">
        <div class="pcard-art" data-art>${productArt(p, p.colors[0])}</div>
        ${badgeTxt ? `<span class="pcard-badge ${out ? 'out' : p.badge || 'sale'}">${badgeTxt}</span>` : ''}
      </a>
      <button class="pcard-wish ${wish.has(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="${L('Add to wishlist', 'أضف للمفضلة')}">${icon('heart')}</button>
      <div class="pcard-body">
        <div class="pcard-swatches">${p.colors.map((c, i) => `<button class="sw ${i === 0 ? 'on' : ''}" style="--c:${S.colorById(c).hex}" data-sw="${c}" title="${esc(colorName(c))}" aria-label="${esc(colorName(c))}"></button>`).join('')}</div>
        <span class="muted small">${esc(typeName(p.productType))}</span><a href="${url('product.html?id=' + p.id)}" class="pcard-name">${esc(tr(p, 'name'))}</a>
        ${p.reviews ? `<div class="pcard-meta">${stars(p.rating)}<span class="muted small">(${p.reviews})</span></div>` : ''}
        <div class="pcard-foot"><div class="price">${money(price)}${price < base ? `<s>${money(base)}</s>` : ''}</div>
        <button class="btn btn-sm btn-ghost" data-quick="${p.id}" ${out ? 'disabled' : ''}>${icon('bag')}<span>${out ? L('Sold out', 'نفد') : L('Add', 'أضف')}</span></button></div>
      </div></article>`;
  }
  function bindProductCards(root) {
    root.addEventListener('click', (e) => {
      const w = e.target.closest('[data-wish]');
      if (w) { e.preventDefault(); const on = wish.toggle(w.dataset.wish); w.classList.toggle('on', on); toast(on ? L('Added to wishlist', 'أضيف للمفضلة') : L('Removed from wishlist', 'أزيل من المفضلة'), 'info'); return; }
      const sw = e.target.closest('[data-sw]');
      if (sw) { e.preventDefault(); const card = sw.closest('.pcard'); const p = S.products.get(card.dataset.id); card.querySelector('[data-art]').innerHTML = productArt(p, sw.dataset.sw); $$('.sw', card).forEach((x) => x.classList.toggle('on', x === sw)); card.dataset.color = sw.dataset.sw; return; }
      const q = e.target.closest('[data-quick]');
      if (q) { e.preventDefault(); quickAdd(q.dataset.quick, q.closest('.pcard')?.dataset.color); }
    });
  }
  function quickAdd(id, color) {
    const p = S.products.get(id);
    const sizes = D.SIZES.map((z) => `<button class="size ${p.stock[z] > 0 ? '' : 'na'}" data-size="${z}" ${p.stock[z] > 0 ? '' : 'disabled'}>${z}</button>`).join('');
    let sel = { color: color || p.colors[0], size: null };
    const m = modal({ title: tr(p, 'name'), size: 'md',
      body: `<div class="quick"><div class="quick-art ${p.images ? 'photo' : ''}" data-qa>${productArt(p, sel.color)}</div><div>
        <div class="price lg">${money(S.products.price(p))}</div><p class="muted small">${L('Add stickers on the product page.', 'أضف الملصقات من صفحة المنتج.')}</p>
        <label class="lbl">${L('Colour', 'اللون')}: <b data-cn>${esc(colorName(sel.color))}</b></label>
        <div class="swatches">${p.colors.map((c) => `<button class="sw lg ${c === sel.color ? 'on' : ''}" style="--c:${S.colorById(c).hex}" data-c="${c}" aria-label="${esc(colorName(c))}"></button>`).join('')}</div>
        <label class="lbl">${L('Size', 'المقاس')}</label><div class="sizes">${sizes}</div><p class="field-err" data-err></p></div></div>`,
      footer: `<a class="btn btn-ghost" href="${url('product.html?id=' + id)}">${L('Full details', 'كل التفاصيل')}</a><button class="btn btn-primary" data-add>${icon('bag')} ${L('Add to bag', 'أضف للسلة')}</button>` });
    m.el.addEventListener('click', (e) => {
      const c = e.target.closest('[data-c]'); if (c) { sel.color = c.dataset.c; $$('[data-c]', m.el).forEach((x) => x.classList.toggle('on', x === c)); $('[data-qa]', m.el).innerHTML = productArt(p, sel.color); $('[data-cn]', m.el).textContent = colorName(sel.color); }
      const z = e.target.closest('[data-size]'); if (z) { sel.size = z.dataset.size; $$('[data-size]', m.el).forEach((x) => x.classList.toggle('on', x === z)); $('[data-err]', m.el).textContent = ''; }
      if (e.target.closest('[data-add]')) {
        if (!sel.size) { $('[data-err]', m.el).textContent = L('Please choose a size.', 'يرجى اختيار المقاس.'); return; }
        addProductToCart(p, sel.color, sel.size, 1); m.close();
      }
    });
  }
  function addProductToCart(p, color, size, qty, stickers) {
    S.cart.add({ type: 'product', productId: p.id, productType: p.productType, name_en: p.name_en, name_ar: p.name_ar, color, size, qty: qty || 1, stickers: stickers || [] });
    toast(L('Added to bag', 'تمت الإضافة للسلة') + ' — ' + tr(p, 'name'));
    bumpCart();
  }

  /* ---------- layout ---------- */
  const NAV = [
    ['index.html', 'Home', 'الرئيسية'], ['shop.html', 'Shop', 'المتجر'], ['custom-studio.html', 'Design Studio', 'استوديو التصميم'],
    ['3d-preview.html', '3D Preview', 'معاينة 3D'], ['rewards.html', 'Rewards', 'المكافآت']
  ];
  function header() {
    const page = location.pathname.split('/').pop() || 'index.html';
    const user = S.auth.current();
    const st = S.settings();
    return `<div class="announce">${esc(L(st.announcement_en, st.announcement_ar))}</div>
    <header class="nav" id="nav"><div class="container nav-in">
      <button class="icon-btn nav-burger" data-menu aria-label="${L('Menu', 'القائمة')}">${icon('menu')}</button>
      <a class="brand" href="${url('index.html')}" aria-label="KYLZ WEAR"><img src="${url('kylz-logo.svg?v=2')}" alt="KYLZ" width="111" height="44"></a>
      <nav class="nav-links" aria-label="main">${NAV.map(([h, en, ar]) => `<a href="${url(h)}" class="${page === h ? 'active' : ''}">${L(en, ar)}</a>`).join('')}</nav>
      <div class="nav-actions">
        <button class="icon-btn" data-search aria-label="${L('Search', 'بحث')}">${icon('search')}</button>
        <button class="icon-btn lang-btn" data-lang aria-label="language">${isAr ? 'EN' : 'ع'}</button>
        <a class="icon-btn" href="${url('wishlist.html')}" aria-label="${L('Wishlist', 'المفضلة')}">${icon('heart')}<span class="dot-count" data-wish-count></span></a>
        <a class="icon-btn" href="${url('account.html')}" aria-label="${L('Account', 'الحساب')}" title="${user ? esc(user.name) : L('Sign in', 'تسجيل الدخول')}">${icon('user')}${user ? '<span class="dot-online"></span>' : ''}</a>
        <a class="icon-btn" href="${url('cart.html')}" aria-label="${L('Bag', 'السلة')}">${icon('bag')}<span class="dot-count" data-cart-count></span></a>
      </div></div></header>
    <div class="drawer" id="drawer" aria-hidden="true"><div class="drawer-panel">
      <div class="drawer-head"><img src="${url('kylz-logo.svg?v=2')}" alt="KYLZ" height="36"><button class="icon-btn" data-menu-close aria-label="${L('Close', 'إغلاق')}">${icon('x')}</button></div>
      <nav>${NAV.map(([h, en, ar]) => `<a href="${url(h)}" class="${page === h ? 'active' : ''}">${L(en, ar)}</a>`).join('')}
      <hr><a href="${url('account.html')}">${L('My account', 'حسابي')}</a><a href="${url('orders.html')}">${L('Orders', 'الطلبات')}</a><a href="${url('wallet.html')}">${L('Wallet', 'المحفظة')}</a><a href="${url('referrals.html')}">${L('Referrals', 'الإحالات')}</a><a href="${url('wishlist.html')}">${L('Wishlist', 'المفضلة')}</a>
      <hr><a href="${url('about.html')}">${L('About', 'من نحن')}</a><a href="${url('contact.html')}">${L('Contact', 'تواصل معنا')}</a>${S.auth.isAdmin() ? `<a href="${url('admin-index.html')}">${L('Admin dashboard', 'لوحة الإدارة')}</a><a href="${url('production-index.html')}">${L('Production', 'الإنتاج')}</a>` : ''}</nav>
    </div></div>`;
  }
  function footer() {
    const st = S.settings();
    return `<footer class="footer"><div class="container">
      <div class="footer-top">
        <div class="footer-brand"><img src="${url('kylz-logo.svg?v=2')}" alt="KYLZ" height="48"><p class="muted">${L('Heavyweight hoodies and tees, designed in Amman. Wear ours or design your own.', 'هوديات وتيشيرتات ثقيلة مصممة في عمّان. البس تصاميمنا أو صمّم قطعتك بنفسك.')}</p>
          <form class="news-mini" data-newsletter><input type="email" required placeholder="${L('Your email', 'بريدك الإلكتروني')}" aria-label="email"><button class="btn btn-primary btn-sm">${L('Join', 'اشترك')}</button></form></div>
        <div><h4>${L('Shop', 'تسوّق')}</h4><a href="${url('shop.html?type=hoodie')}">${L('Hoodies', 'الهوديات')}</a><a href="${url('shop.html?type=tshirt')}">${L('T-shirts', 'التيشيرتات')}</a><a href="${url('shop.html?cat=oversized')}">${L('Oversized', 'أوفر سايز')}</a><a href="${url('shop.html?cat=limited')}">${L('Limited drops', 'الإصدارات المحدودة')}</a><a href="${url('custom-studio.html')}">${L('Design your own', 'صمّم هوديك')}</a></div>
        <div><h4>${L('Account', 'الحساب')}</h4><a href="${url('account.html')}">${L('My account', 'حسابي')}</a><a href="${url('orders.html')}">${L('Track order', 'تتبع الطلب')}</a><a href="${url('rewards.html')}">${L('Rewards', 'المكافآت')}</a><a href="${url('referrals.html')}">${L('Refer a friend', 'ادعُ صديقاً')}</a></div>
        <div><h4>KYLZ</h4><a href="${url('about.html')}">${L('About', 'من نحن')}</a><a href="${url('contact.html')}">${L('Contact', 'تواصل معنا')}</a>${st.phones && st.phones.length ? st.phones.map((ph) => `<a href="tel:${esc(ph.replace(/\s/g, ''))}" dir="ltr">${esc(ph)}</a>`).join('') : ''}${st.email ? `<a href="mailto:${esc(st.email)}">${esc(st.email)}</a>` : ''}${S.auth.isAdmin() ? `<a href="${url('admin-index.html')}">${L('Admin', 'الإدارة')}</a><a href="${url('production-index.html')}">${L('Production', 'الإنتاج')}</a>` : ''}</div>
      </div>
      <div class="footer-bottom"><span class="muted small">© 2026 ${esc(st.storeName)} · ${L('Prices in JOD · Cash on delivery', 'الأسعار بالدينار الأردني · الدفع عند الاستلام')} · ${esc(st.instagram)}</span></div>
    </div></footer>`;
  }
  function bumpCart() { const n = S.cart.count(); $$('[data-cart-count]').forEach((el) => { el.textContent = n || ''; el.classList.toggle('show', n > 0); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }); }
  function bumpWish() { const n = wish.get().length; $$('[data-wish-count]').forEach((el) => { el.textContent = n || ''; el.classList.toggle('show', n > 0); }); }

  function openSearch() {
    const m = modal({ title: L('Search hoodies', 'ابحث عن هودي'), size: 'md',
      body: `<div class="search-box">${icon('search')}<input type="search" data-q placeholder="${L('Try “oversized”, “black”, “zip”…', 'جرّب "أوفر سايز"، "أسود"، "سحّاب"…')}" autofocus></div><div class="search-results" data-res></div>`,
      onOpen: (el) => {
        const inp = $('[data-q]', el), res = $('[data-res]', el);
        const run = () => {
          const q = inp.value.trim().toLowerCase();
          const list = S.products.list().filter((p) => !q || [p.name_en, p.name_ar, p.category, p.productType, typeName(p.productType), ...p.colors.map((c) => colorName(c)), ...p.colors].join(' ').toLowerCase().includes(q)).slice(0, 8);
          res.innerHTML = list.length ? list.map((p) => `<a class="sr" href="${url('product.html?id=' + p.id)}"><span class="sr-art">${productArt(p)}</span><span><b>${esc(tr(p, 'name'))}</b><small class="muted">${esc(typeName(p.productType))} · ${money(S.products.price(p))}</small></span></a>`).join('') : `<p class="muted center">${L('No matches. Try another word.', 'لا نتائج. جرّب كلمة أخرى.')}</p>`;
        };
        inp.addEventListener('input', run); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.href = url('shop.html?q=' + encodeURIComponent(inp.value)); });
        run(); setTimeout(() => inp.focus(), 50);
      } });
  }

  function mountStore() {
    const top = document.createElement('div'); top.innerHTML = header(); document.body.prepend(...top.childNodes);
    if (!document.body.dataset.noFooter) { const f = document.createElement('div'); f.innerHTML = footer(); document.body.append(...f.childNodes); }
    bumpCart(); bumpWish();
    const drawer = $('#drawer');
    const setDrawer = (open) => { drawer.classList.toggle('open', open); drawer.setAttribute('aria-hidden', !open); document.body.classList.toggle('no-scroll', open); };
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-menu]')) setDrawer(true);
      if (e.target.closest('[data-menu-close]') || e.target === drawer) setDrawer(false);
      if (e.target.closest('[data-lang]')) setLang(isAr ? 'en' : 'ar');
      if (e.target.closest('[data-search]')) openSearch();
    });
    document.addEventListener('submit', (e) => {
      const f = e.target.closest('[data-newsletter]'); if (!f) return; e.preventDefault();
      const em = f.querySelector('input').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) { toast(L('Enter a valid email', 'أدخل بريداً صحيحاً'), 'error'); return; }
      S.forms.newsletter(em).then(() => { f.reset(); toast(L('You’re on the list. Drops land in your inbox first.', 'تم الاشتراك. ستصلك الإصدارات أولاً.')); }).catch(() => toast(L('Could not subscribe right now. Try again later.', 'تعذّر الاشتراك الآن. حاول لاحقاً.'), 'error'));
    });
    window.addEventListener('scroll', () => $('#nav')?.classList.toggle('scrolled', scrollY > 10), { passive: true });
    document.addEventListener('kylz:cart', bumpCart); document.addEventListener('kylz:wish', bumpWish);
  }
  function resetDemo() { /* demo reset removed — data lives in Supabase */ }

  // Wait for the DOM and for the store to load its data from Supabase, then render.
  const domReady = new Promise((res) => { if (document.readyState !== 'loading') res(); else document.addEventListener('DOMContentLoaded', res); });
  domReady.then(() => { if (!document.body.classList.contains('ready')) { document.body.classList.add('loading'); const ld = document.createElement('div'); ld.className = 'boot-loader'; ld.setAttribute('aria-label', 'Loading'); document.body.appendChild(ld); } });
  const boot = Promise.all([domReady, S.ready]).then(() => {
    document.body.classList.remove('loading'); document.querySelector('.boot-loader')?.remove();
    const layout = document.body.dataset.layout || 'store';
    if (S.loadError) {
      document.getElementById('page').innerHTML = `<div class="container section">${errorState(L('We couldn’t load the store. Check your connection and try again.', 'تعذّر تحميل المتجر. تحقق من الاتصال وحاول مجدداً.'))}</div>`;
      document.body.classList.add('ready'); return false;
    }
    if (layout === 'store') mountStore();
    if (layout === 'admin' && !S.auth.isAdmin()) {
      const u = S.auth.current();
      document.getElementById('page').innerHTML = `<div class="container section">${empty('shield', L('Admins only', 'للإدارة فقط'), u ? L('This account doesn’t have admin access.', 'هذا الحساب لا يملك صلاحية الإدارة.') : L('Sign in with the admin account to open this page.', 'سجّل الدخول بحساب الإدارة لفتح هذه الصفحة.'), `<a class="btn btn-primary" href="${url('account.html?next=' + encodeURIComponent((location.pathname.split('/').pop() || 'admin-index.html').replace(/\.html$/, '')))}">${L('Sign in', 'تسجيل الدخول')}</a> <a class="btn btn-ghost" href="${url('index.html')}">${L('Back to store', 'العودة للمتجر')}</a>`)}</div>`;
      document.body.classList.add('ready'); return false;
    }
    document.body.classList.add('ready'); return true;
  });
  function ready(fn) { boot.then((ok) => { if (ok) fn(); }); }

  window.KY = { BASE, url, lang, isAr, L, tr, setLang, esc, money, date, qs, $, $$, icon, stars, STATUS, statusLabel, badge, colorName, payLabel,
    hoodieSVG, garmentImage, PRINT_AREAS, SIDES, printAreas, sideName, productArt, itemArt, stickerArt, typeName, feeText, shade, luminance, contrast, inkFor, toast, modal, confirmDialog, empty, skeleton, errorState,
    wish, productCard, bindProductCards, quickAdd, addProductToCart, bumpCart, resetDemo, ready };
})();
