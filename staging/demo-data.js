/* =========================================================================
   KYLZ WEAR — Demo data
   Edit this file to change the default catalogue, settings, customers, etc.
   It is loaded on first run (or after "Reset Demo Data") into LocalStorage.
   In the future full-stack version these become PostgreSQL / Supabase tables.
   ========================================================================= */
(function () {
  'use strict';

  // Hoodie colours used across the store and the studio
  const COLORS = [
    { id: 'black',    hex: '#141414', en: 'Jet Black',   ar: 'أسود' },
    { id: 'bone',     hex: '#E8E2D4', en: 'Bone',        ar: 'عاجي' },
    { id: 'charcoal', hex: '#3A3A3D', en: 'Charcoal',    ar: 'فحمي' },
    { id: 'ash',      hex: '#B7B7B4', en: 'Ash Grey',    ar: 'رمادي فاتح' },
    { id: 'olive',    hex: '#4A5131', en: 'Olive',       ar: 'زيتي' },
    { id: 'sand',     hex: '#C7B394', en: 'Sand',        ar: 'رملي' },
    { id: 'navy',     hex: '#1C2335', en: 'Midnight',    ar: 'كحلي' },
    { id: 'burgundy', hex: '#5A1C24', en: 'Burgundy',    ar: 'خمري' },
    { id: 'ember',    hex: '#E2531E', en: 'Ember',       ar: 'برتقالي ناري' },
    { id: 'sage',     hex: '#8E9C86', en: 'Sage',        ar: 'أخضر مريمي' }
  ];

  const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  // Product types — base prices & costs live in SETTINGS.pricing (admin-editable)
  const PRODUCT_TYPES = [
    { id: 'hoodie', en: 'Hoodie', ar: 'هودي' },
    { id: 'tshirt', en: 'T-Shirt', ar: 'تيشيرت' }
  ];

  const CATEGORIES = [
    { id: 'essentials', en: 'Essentials', ar: 'الأساسيات' },
    { id: 'graphic',    en: 'Graphic',    ar: 'جرافيك' },
    { id: 'oversized',  en: 'Oversized',  ar: 'أوفر سايز' },
    { id: 'zip',        en: 'Zip-Up',     ar: 'بسحّاب' },
    { id: 'limited',    en: 'Limited',    ar: 'إصدار محدود' }
  ];

  function stock(n) { const s = {}; SIZES.forEach((z, i) => { s[z] = Math.max(0, n - Math.abs(i - 2) * 3); }); return s; }

  // print: what the generated product illustration shows on the chest
  // KYLZ catalogue — real product photos live in assets/products/ (front + back).
  // Ratings/reviews start at 0: add real customer reviews when you have them.
  const PRODUCTS = [
    { id: 'kz-scarface', name_en: 'Scarface Hoodie', name_ar: 'هودي سكارفيس', category: 'graphic', productType: 'hoodie', discountPct: 0,
      colors: ['black'], stock: stock(12), rating: 0, reviews: 0, sold: 0, createdAt: '2026-12-10', badge: 'new',
      images: { front: 'scarface-front.webp', back: 'scarface-back.webp' },
      desc_en: 'Black oversized hoodie. Red SCARFACE wordmark on the chest and a full photo-collage print on the back.',
      desc_ar: 'هودي أسود بقصّة واسعة. كلمة SCARFACE باللون الأحمر على الصدر وطباعة كولاج صور كاملة على الظهر.' },
    { id: 'kz-fightclub', name_en: 'Fight Club Hoodie', name_ar: 'هودي فايت كلوب', category: 'graphic', productType: 'hoodie', discountPct: 0,
      colors: ['black'], stock: stock(12), rating: 0, reviews: 0, sold: 0, createdAt: '2026-12-08', badge: 'new',
      images: { front: 'fightclub-front.webp', back: 'fightclub-back.webp' },
      desc_en: 'Black oversized hoodie. Small photo print on the chest and a large red-and-black poster print across the back.',
      desc_ar: 'هودي أسود بقصّة واسعة. طباعة صورة صغيرة على الصدر وطباعة بوستر كبيرة بالأحمر والأسود على الظهر.' },
    { id: 'kz-blank', name_en: 'KYLZ Blank Hoodie', name_ar: 'هودي KYLZ سادة', category: 'essentials', productType: 'hoodie', discountPct: 0,
      colors: ['black'], stock: stock(20), rating: 0, reviews: 0, sold: 0, createdAt: '2026-12-01', badge: null,
      images: { front: 'blank-front.webp', back: 'blank-back.webp' },
      desc_en: 'The plain KYLZ hoodie: oversized boxy fit, dropped shoulders, kangaroo pocket, ribbed cuffs and hem. Add stickers or design your own.',
      desc_ar: 'هودي KYLZ السادة: قصّة واسعة مربعة، أكتاف منخفضة، جيب كنغر، وأساور وحافة مضلّعة. أضف ملصقات أو صمّم بنفسك.' }
  ];

  /* Sticker / design-option catalogue.
     price: null  → NOT configured. The owner sets every price in Admin → Stickers
     (or Admin → Pricing). Unpriced options cannot be activated or sold.
     kind: 'sticker' = graphic customers add; 'option' = a design service used by the studio. */
  const g = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '0 0 100 100'}">${inner}</svg>`;
  const STICKERS = [
    { id: 'opt_text',  kind: 'option', name_en: 'Custom text',        name_ar: 'نص مخصص',        svg: g('<text x="50" y="66" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="48" fill="#F3F1EC">Aa</text>'), desc_en: 'Each text element added in the studio.', desc_ar: 'كل نص يُضاف في الاستوديو.' },
    { id: 'opt_image', kind: 'option', name_en: 'Custom image / logo', name_ar: 'صورة / شعار مخصص', svg: g('<rect x="14" y="20" width="72" height="60" rx="6" fill="none" stroke="#F3F1EC" stroke-width="6"/><path d="M20 74l22-24 16 16 10-10 16 18z" fill="#FF5A1F"/>'), desc_en: 'Each uploaded image or AI concept.', desc_ar: 'كل صورة مرفوعة أو فكرة ذكاء اصطناعي.' },
    { id: 'opt_back',  kind: 'option', name_en: 'Back print',          name_ar: 'طباعة خلفية',      svg: g('<path d="M30 20h40l14 14-10 10v40H26V44L16 34z" fill="none" stroke="#F3F1EC" stroke-width="6"/><circle cx="50" cy="58" r="10" fill="#FF5A1F"/>'), desc_en: 'Charged once when the back has any design.', desc_ar: 'تُحتسب مرة واحدة إذا احتوى الظهر على تصميم.', allowQty: false },
    { id: 'st_star',   kind: 'sticker', name_en: 'Star',     name_ar: 'نجمة',   svg: g('<path d="M50 4l13 31 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3z" fill="#FF5A1F"/>') },
    { id: 'st_bolt',   kind: 'sticker', name_en: 'Bolt',     name_ar: 'برق',    svg: g('<path d="M58 2 14 58h30l-8 40 50-60H54z" fill="#FFD23F"/>') },
    { id: 'st_heart',  kind: 'sticker', name_en: 'Heart',    name_ar: 'قلب',    svg: g('<path d="M50 90S6 62 6 32a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 30-44 58-44 58z" fill="#F72585"/>') },
    { id: 'st_flame',  kind: 'sticker', name_en: 'Flame',    name_ar: 'لهب',    svg: g('<path d="M52 4c6 20 30 30 30 58a32 32 0 0 1-64 0c0-14 8-22 12-30 2 10 8 14 12 14-6-18 2-32 10-42z" fill="#FF5A1F"/>') },
    { id: 'st_crown',  kind: 'sticker', name_en: 'Crown',    name_ar: 'تاج',    svg: g('<path d="M8 78 4 26l24 20L50 14l22 32 24-20-4 52z" fill="#E8E2D4"/><rect x="8" y="82" width="84" height="10" fill="#E8E2D4"/>') },
    { id: 'st_smile',  kind: 'sticker', name_en: 'Smile',    name_ar: 'ابتسامة', svg: g('<circle cx="50" cy="50" r="46" fill="#FFD23F"/><circle cx="35" cy="40" r="6" fill="#141414"/><circle cx="65" cy="40" r="6" fill="#141414"/><path d="M28 60q22 22 44 0" stroke="#141414" stroke-width="7" fill="none" stroke-linecap="round"/>') },
    { id: 'st_halftone', kind: 'sticker', name_en: 'Halftone', name_ar: 'نقاط', svg: g(Array.from({ length: 7 }, (_, r) => Array.from({ length: 11 }, (_, c) => `<circle cx="${5 + c * 10}" cy="${5 + r * 10}" r="${Math.max(.6, 4.4 - r * .55 - Math.abs(c - 5) * .2).toFixed(2)}" fill="#F3F1EC"/>`).join('')).join(''), '0 0 110 70') },
    { id: 'st_badge',  kind: 'sticker', name_en: 'KYLZ box', name_ar: 'صندوق KYLZ', svg: g('<rect width="120" height="60" fill="#FF5A1F"/><text x="60" y="41" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="30" fill="#fff">KYLZ</text>', '0 0 120 60') },
    { id: 'st_mountain', kind: 'sticker', name_en: 'Wadi Rum', name_ar: 'وادي رم', svg: g('<path d="M0 70 38 18l16 20 18-30 48 62z" fill="#E8E2D4"/><circle cx="96" cy="14" r="9" fill="#FF5A1F"/>', '0 0 120 70') },
    { id: 'st_wave',   kind: 'sticker', name_en: 'Wave',     name_ar: 'موجة',   svg: g('<path d="M0 20q15-18 30 0t30 0 30 0 30 0" stroke="#4CC9F0" stroke-width="7" fill="none" stroke-linecap="round"/>', '0 0 120 40') }
  ].map((x) => Object.assign({ price: null, active: false, productTypes: ['hoodie', 'tshirt'], allowQty: true, maxQty: x.kind === 'sticker' ? 5 : 20, image: null, desc_en: '', desc_ar: '' }, x));

  const CUSTOMERS = [
    { id: 'c01', name: 'Lina Haddad',   email: 'lina@kylz.demo',  password: 'demo123', phone: '0791234567', city: 'Amman', area: 'Abdoun',       address: 'Street 12, Building 4', referralCode: 'LINA-7Q2', referredBy: null,  joinedAt: '2026-06-04', role: 'customer' },
    { id: 'c02', name: 'Omar Khalil',   email: 'omar@kylz.demo',  password: 'demo123', phone: '0782223344', city: 'Amman', area: 'Sweifieh',     address: 'Wakalat St. 8',        referralCode: 'OMAR-K4X', referredBy: 'c01', joinedAt: '2026-07-11', role: 'customer' },
    { id: 'c03', name: 'Sara Nasser',   email: 'sara@kylz.demo',  password: 'demo123', phone: '0775556677', city: 'Irbid', area: 'University St', address: 'Building 21',          referralCode: 'SARA-M9P', referredBy: 'c01', joinedAt: '2026-08-19', role: 'customer' },
    { id: 'c04', name: 'Yazan Saleh',   email: 'yazan@kylz.demo', password: 'demo123', phone: '0798889900', city: 'Amman', area: 'Khalda',       address: 'Wasfi Al-Tal St. 40',  referralCode: 'YAZN-2B8', referredBy: null,  joinedAt: '2026-05-02', role: 'customer' },
    { id: 'c05', name: 'Dana Qasem',    email: 'dana@kylz.demo',  password: 'demo123', phone: '0781112233', city: 'Zarqa', area: 'New Zarqa',    address: 'Block 7',              referralCode: 'DANA-R5T', referredBy: 'c04', joinedAt: '2026-09-30', role: 'customer' },
    { id: 'c06', name: 'Kareem Odeh',   email: 'kareem@kylz.demo',password: 'demo123', phone: '0794445566', city: 'Aqaba', area: 'Al-Rawda',     address: 'Villa 3',              referralCode: 'KRM-6W1',  referredBy: null,  joinedAt: '2026-10-12', role: 'customer' },
    { id: 'c07', name: 'Noor Abbadi',   email: 'noor@kylz.demo',  password: 'demo123', phone: '0776667788', city: 'Amman', area: 'Jabal Amman',  address: 'Rainbow St. 15',       referralCode: 'NOOR-3H7', referredBy: 'c02', joinedAt: '2026-11-03', role: 'customer' },
    { id: 'c08', name: 'Faris Tamimi',  email: 'faris@kylz.demo', password: 'demo123', phone: '0789990011', city: 'Salt',  area: 'Downtown',     address: 'Hammam St. 2',         referralCode: 'FRS-8L0',  referredBy: null,  joinedAt: '2026-11-28', role: 'customer' }
  ];

  const SETTINGS = {
    storeName: 'KYLZ WEAR',
    currency: 'JOD',
    email: 'hello@kylzwear.demo',
    phone: '+962 7 0000 0000',
    instagram: '@kylzwear',
    cities: ['Amman', 'Irbid', 'Zarqa', 'Aqaba', 'Salt', 'Madaba', 'Jerash', 'Karak', 'Mafraq', 'Ajloun', 'Tafilah', "Ma'an", 'Balqa'],
    // Official pricing (Final Business Rules). Costs are PRIVATE — admin only.
    pricing: {
      types: { hoodie: { base: 18, cost: 10 }, tshirt: { base: 14, cost: 7 } },
      deliveryFee: 3,             // confirmed: fixed 3 JOD for all of Jordan (admin can change it in Admin → Pricing)
      newCustomerDiscount: { pct: 10, scope: 'referred' }   // scope: 'referred' (first order with a referral code) | 'all' (every first order)
    },
    loyalty: { enabled: true, perJOD: 1, redeemRate: 10, maxRedeemPct: 100, eligibleTypes: ['hoodie', 'tshirt'], awardStatus: 'delivered', awardDelayDays: 0, referralBonus: 0, signupBonus: 0 },
    referral: { enabled: true, referrerReward: 1, minOrder: 0, qualifyingStatus: 'delivered' },
    wallet: { maxUsePct: 50, allowTopup: true },
    payment: { methods: ['cod'] },
    ai: {
      provider: 'mock', model: 'demo-model', endpoint: '/api/ai',
      services: { assistant: true, generator: true, shopping: true, critic: true },
      dailyLimit: 50
    },
    maintenance: false,
    announcement_en: 'Hoodies & tees printed in Amman · Delivery across Jordan · Cash on delivery',
    announcement_ar: 'هوديات وتيشيرتات تُطبع في عمّان · توصيل لكل الأردن · الدفع عند الاستلام'
  };

  const TESTIMONIALS = [
    { name: 'Lina H.', city: 'Amman', rating: 5, en: 'The weight of the fleece is unreal. Washed it ten times and it still looks new.', ar: 'ثقل القماش رهيب. غسلته عشر مرات وما زال كأنه جديد.' },
    { name: 'Omar K.', city: 'Amman', rating: 5, en: 'Designed hoodies for my team in 10 minutes. Arrived in four days.', ar: 'صممت هودي خاص لفريقي خلال 10 دقائق ووصل خلال أربعة أيام.' },
    { name: 'Sara N.', city: 'Irbid', rating: 4, en: 'Fit is boxy in the best way. Sizing guide was spot on.', ar: 'القصّة واسعة بشكل مثالي ودليل المقاسات كان دقيقاً.' }
  ];

  window.KYLZ_DEMO = { COLORS, SIZES, PRODUCT_TYPES, CATEGORIES, PRODUCTS, STICKERS, CUSTOMERS, SETTINGS, TESTIMONIALS, VERSION: 4 };
})();
