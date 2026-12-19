# KYLZ WEAR — E-Commerce Prototype

متجر هوديات وتيشيرتات متكامل (نسخة تجريبية Frontend) مع استوديو تصميم، معاينة ثلاثية الأبعاد، خدمات ذكاء اصطناعي تجريبية، نقاط ومكافآت، إحالات، محفظة، ولوحتي إدارة وإنتاج.
مبني بـ HTML + CSS + JavaScript فقط، ويعمل مباشرة على **GitHub Pages** بدون أي خادم.

> ⚠️ **نسخة تجريبية:** لا يوجد دفع حقيقي، ولا مصادقة حقيقية، ولا ذكاء اصطناعي متصل. كل البيانات محفوظة في LocalStorage داخل المتصفح.

---

## ⚡ التشغيل السريع / Quick start

### محلياً (Locally)
افتح مجلد المشروع في الطرفية وشغّل خادماً بسيطاً:

```bash
cd KYLZ-WEAR
python3 -m http.server 8000
# أو: npx serve .
```
ثم افتح `http://localhost:8000`.

> يمكن فتح `index.html` مباشرة بالضغط عليه، لكن بعض المتصفحات تقيّد LocalStorage على `file://`، لذلك يُفضّل استخدام خادم محلي.

### الرفع على GitHub Pages
1. أنشئ مستودعاً جديداً على GitHub (مثلاً `kylz-wear`).
2. ارفع **محتوى** مجلد `KYLZ-WEAR` (يجب أن يكون `index.html` في جذر المستودع):
   ```bash
   cd KYLZ-WEAR
   git init
   git add .
   git commit -m "KYLZ WEAR prototype"
   git branch -M main
   git remote add origin https://github.com/USERNAME/kylz-wear.git
   git push -u origin main
   ```
3. من المستودع: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. بعد دقيقة تقريباً سيعمل الموقع على: `https://USERNAME.github.io/kylz-wear/`

كل الروابط نسبية، والمكتبات (Fabric.js و Three.js) مضمّنة داخل ``، لذلك يعمل الموقع تحت أي مسار فرعي بدون إعدادات إضافية. ملف `.nojekyll` موجود لمنع GitHub من معالجة الملفات.

---

## 💰 Business rules (Final — v2)

| القاعدة | التطبيق |
|---|---|
| الأسعار الأساسية | هودي **18** د.أ (تكلفة 10) · تيشيرت **14** د.أ (تكلفة 7) — قابلة للتعديل من **الإدارة ← الأسعار**. التكاليف تظهر للإدارة فقط. |
| الملصقات | لكل ملصق سعره الخاص. **لا توجد أي أسعار افتراضية** — كل الملصقات تبدأ "بدون سعر" وغير مفعّلة حتى يحدد المالك سعرها من **الإدارة ← الملصقات**. لا يمكن تفعيل ملصق بدون سعر. |
| سعر القطعة | السعر الأساسي − خصم المنتج (إن وجد) + Σ (سعر الملصق × الكمية) |
| خيارات الاستوديو | النص المخصص، الصورة المخصصة، والطباعة الخلفية هي "خيارات تصميم" مسعّرة من الإدارة مثل الملصقات (بدون سعر = مقفلة في الاستوديو). |
| النقاط | 1 نقطة لكل 1 د.أ على الهوديات والتيشيرتات (شاملة الملصقات، بعد خصم المنتج، قبل التوصيل). **التقريب للأسفل** لعدد صحيح. تُمنح مرة واحدة فقط عند "تم التوصيل". 10 نقاط = 1 د.أ. الإلغاء أو الإرجاع بعد التوصيل يعكس النقاط. |
| التوصيل | رسوم **ثابتة 3 د.أ لكل مناطق الأردن**، تُحسب **مرة واحدة** لكل طلب بعد الملصقات والخصومات. المدير يقدر يغيّرها من **الإدارة ← الأسعار**، والطلبات القديمة تبقى برسومها الأصلية. |
| الطلب | يحفظ لقطة ثابتة للأسعار (الأساسي، الملصقات، الخصومات، النقاط، التوصيل، المعدلات، التكلفة). تغيير الأسعار لاحقاً لا يؤثر على الطلبات السابقة. |
| الدفع | **الدفع عند الاستلام فقط**. |

> **قبل التجربة:** رسوم التوصيل جاهزة (3 د.أ). افتح `admin-stickers.html` وحدد أسعار الملصقات وفعّلها. بدون ذلك لن تظهر الملصقات — وهذا مقصود حسب القواعد.

## 🔑 حسابات تجريبية / Demo accounts

| الدور | الدخول |
|---|---|
| عميل | `lina@kylz.demo` / `demo123` (معبأ مسبقاً في صفحة الدخول) |
| عملاء آخرون | `omar@` `sara@` `yazan@` `dana@` `kareem@` `noor@` `faris@` + `kylz.demo` — كلمة المرور `demo123` |
| كود إحالة للتجربة | `LINA-7Q2` أو `OMAR-K4X` |
| لوحة الإدارة | `/admin/index.html` (بدون كلمة مرور في النسخة التجريبية) |
| لوحة الإنتاج | `/production/index.html` |

زر **Reset demo data** موجود في أسفل كل صفحة وفي لوحة الإدارة لإعادة كل شيء لوضعه الأصلي.

### جرّب الدورة الكاملة
1. **الإدارة ← الملصقات:** حدد أسعار بعض الملصقات و"نص مخصص" وفعّلها.
2. افتح أي منتج → اختر ملصقات → لاحظ السعر الأساسي + الإضافات + السعر النهائي.
3. سجّل دخول بحساب Lina → في السلة استبدل النقاط (10 نقاط = 1 د.أ) → أكمل الطلب (الدفع عند الاستلام).
4. **الإدارة ← الطلبات** → حوّل الطلب إلى "تم التوصيل" → تُضاف النقاط (1 لكل دينار). جرّب "تسجيل إرجاع" لعكس نقاط قطعة.
5. غيّر رسوم التوصيل أو سعر ملصق → الطلب السابق يبقى بأسعاره الأصلية.
6. أنشئ حساباً بكود `OMAR-K4X` → خصم العميل الجديد → عند التوصيل يحصل Omar على 1 د.أ في محفظته.

---

## 📁 Project structure

```text
KYLZ-WEAR/
├── index.html … contact.html      16 storefront pages
├── admin/                          13 admin pages (incl. stickers.html, pricing.html, rewards.html = Loyalty)
├── production/                     3 production pages
├── database/schema.sql             Supabase/Postgres schema: snapshots, sticker prices, ledgers, RLS
├── assets/
│   ├── logo/kylz-logo.svg          ← PLACEHOLDER logo (replace)
│   ├── logo/kylz-mark.svg          ← PLACEHOLDER icon/favicon (replace)
│   ├── vendor/fabric.min.js        Fabric.js 5.3.0 (MIT)
│   ├── vendor/three.min.js         Three.js r149 (MIT)
│   ├── images/ products/ icons/    for your own photos/icons
├── css/
│   ├── style.css                   design system + storefront
│   ├── responsive.css              tablet + mobile
│   ├── studio.css                  studio, 3D, AI pages
│   └── admin.css                   admin + production dashboards
└── js/
    ├── demo-data.js                ← EDIT: products, product types, sticker catalogue, settings, demo customers
    ├── store.js                    pricing/order/loyalty engine + data layer (port to the backend)
    ├── main.js                     layout, AR/EN + RTL/LTR, toasts, modals, icons, hoodie art engine
    ├── shop.js                     home, shop (filters/sort), product, wishlist, about, contact
    ├── cart.js                     cart pricing, checkout, order success
    ├── studio.js                   Custom Hoodie Studio (Fabric.js)
    ├── preview3d.js                3D preview (Three.js)
    ├── ai.js                       KYLZ AI (4 services + provider layer)
    ├── account.js                  sign in/up, profile, orders, wallet
    ├── rewards.js / referrals.js   loyalty dashboard + referral programme
    ├── admin.js                    all admin pages + SVG charts
    └── production.js               production board, jobs, job details
```

---

## 🎨 Brand, logo & products

- **Logo:** `kylz-logo.svg` (white, for the dark site), `kylz-logo-dark.svg` (black, for light backgrounds) and `kylz-mark.svg` (icon/favicon) — traced to vector from the official KYLZ logo. The supplied image was cropped at both edges (the symbol and the Z touch the border); replace these files with the original logo file for a perfect version — keep the same names.
- **Identity:** taken from the logo — monochrome (ink black `#0B0B0C` + bone `#F3F1EC`) with a classic spaced serif (`Cinzel`) for headings. Edit `:root` in `css/style.css`.
- **Products:** `js/demo-data.js` → `PRODUCTS`. Each product has `images: { front, back }` (photos in ``, transparent WebP). Admin → Products can upload front/back photos too.
- **Hoodie in the editor & everywhere it's drawn:** built from the real KYLZ blank photo. `front-shade.webp` / `back-shade.webp` are shading maps (grey = the hoodie's folds, seams and pocket); the chosen colour is applied with a *soft-light* blend, so every colour keeps the real garment's look. `front.webp` / `back.webp` are the original black photos (fallback when the site is opened from `file://`).
- To use a new blank photo: shoot front and back on a white background, same framing, and regenerate the two shading maps (cut out → greyscale → denoise → centre the median at 50% grey).

## ✅ What works in the demo (frontend only)

**Storefront** — KYLZ product photos (front/back) on paper tiles, product-type filter, per-product sticker picker with live base / additions / final price, home (hero, new arrivals, categories, best sellers, offers, features, reviews, newsletter), shop with filters (category, colour, size, price, stock, search) + sorting (featured, newest, best selling, price), product page (colours, sizes, stock levels, quantity, size guide, zoom, reviews, related), wishlist, about, contact form, global search, Arabic/English with RTL/LTR, responsive mobile/tablet/desktop.

**Custom Studio** — hoodie or T-shirt, four sides (front and back covering the whole body, plus left and right sleeve from shoulder to cuff), 10 colours, admin-priced stickers & design options (text / image / back print — locked until priced), text (10 fonts incl. Arabic, size, colour, spacing, bold/italic/underline, outline, shadow), image upload (drag & drop, auto-downscale, low-res warning), graphics library, templates, move/resize/rotate, duplicate, delete, layer order, lock, flip, opacity, layers panel, undo/redo (per side), reset, print-area guide + clipping, size, quantity, live price from the same engine as checkout (base + Σ options/stickers), auto-save, saved designs, PNG mockup + transparent print-file export, 3D hand-off, add to bag with previews and print files. Keyboard: `Ctrl+Z/Y`, `Ctrl+D`, `Delete`, arrow keys.

**3D Preview** — real hoodie and T-shirt models (`hoodie.glb` with hood up/down toggle, `tshirt.glb`; procedural fallback), drag to rotate, wheel/pinch zoom, front/back/left/right/top cameras, auto-rotate, 10 colours, studio design textures (front + back), product print, quick text, image upload, 3 lighting presets, screenshot.

**KYLZ AI (mock)** — Design Assistant (palettes, fonts, placement, ideas), Design Generator (4 SVG concepts from a prompt + style + palette → send to studio or download), Shopping Assistant (understands budget, colours, fit, gifts in English/Arabic → real product matches), Design Critic (real heuristics on your saved design: contrast ratio, print size, fonts, ink count, print-area overflow, balance → score). Admin can switch services on/off and set a daily limit.

**Accounts & loyalty** — simulated sign-up/sign-in, profile, order history with full price snapshot + tracking timeline + cancel/re-order, wallet ledger, loyalty dashboard (balance, total earned, total redeemed, redeemable JOD value, pending, full history), referral code + share link + WhatsApp + referral history.

**Cart & checkout** — breakdown: base prices · sticker additions · product discounts · new-customer discount · loyalty redemption · delivery fee · amount due. Referral code (first order), points slider (10 pts = 1 JOD), optional wallet credit, fixed delivery fee of **3 JOD** for all Jordan, charged once per order (admin can change it; old orders keep their fee), Jordanian mobile validation, **Cash on Delivery only**, re-pricing + sticker availability + stock checks at order time.

**Admin** — dashboard (KPIs incl. gross profit from snapshot costs, setup alerts), **Stickers** (add/edit/upload image/individual price/availability per product type/qty rules/activate/preview), **Pricing** (hoodie & tee base prices, private manufacturing costs, fixed delivery fee, new-customer discount, all sticker prices, change log), **Loyalty** (enable, points per JOD, redemption rate, eligible types, award timing, transaction history), products CRUD (type, product discount %, colours, stock, image), orders (search/filter, snapshot breakdown with stickers & costs, status change, cancel, post-delivery return adjustment with point reversal, CSV export, print), customers (orders, spend, points, wallet, referrals, balance adjustments), referrals (rules, codes, manual approval), wallets (ledger, adjustments, settlements), production overview, analytics (hoodies vs tees: revenue, sticker revenue, cost, margin), settings (store, export/import/reset), AI management.

**Production** — kanban board (new → printing → quality → done), jobs list, job sheet (mockups, transparent print files to download, colour/size/qty, auto-generated print instructions, admin notes, production notes, history, printable), "confirm manufacturing complete" moves the order to *Ready*.

**Business rules modelled** — see the table at the top. Plus: balances derived from ledgers, one referral reward per referred customer, self-referral blocked, full reversal (wallet, points, referral, stock, production jobs) on cancellation, partial reversal on returns.

> Removed in v2 to match the final rules: coupon codes, the points rewards catalogue (replaced by direct 10:1 redemption), per-city delivery & free-delivery threshold, the studio bulk discount, and the demo card payment.

## 🔒 What needs a real backend / API

| Feature | Why | Suggested |
|---|---|---|
| Authentication & roles | LocalStorage "auth" can be edited by anyone; admin is unprotected | Supabase Auth + `role` column + Row Level Security |
| Orders, prices, discounts | Totals must be recalculated server-side | Next.js API route / Supabase Edge Function using the same rules as `store.js → quote()` |
| Wallet & points | Money-like balances must never live in the browser | Postgres ledger tables, insert-only, written by server functions |
| Referral rewards | Prevent duplicates, fraud, self-referral across devices | Unique constraint on `referred_id`; reward via DB trigger when order hits qualifying status |
| Payments | COD only for now | Add a Jordan-supported gateway later if needed |
| AI services | Mock rules only | Backend route calling OpenAI (or similar); key stored as a server secret |
| Images & print files | Stored as data URLs in LocalStorage (size-limited) | Supabase Storage buckets (`designs`, `products`) |
| Emails / SMS | Not sent | Resend / Twilio / local SMS provider |
| Stock reservations | Per-browser only | Transactional decrement in Postgres |
| Analytics funnel | Illustrative numbers | GA4 / PostHog |

---

## 🧱 Migrating to the full-stack version (Next.js + Supabase)

The prototype was structured so the UI can move without a redesign:

- **`js/store.js` is the API contract.** Each function (`products.list`, `quote`, `placeOrder`, `setOrderStatus`, `redeemReward`, `setJobStatus`, `ledger.*`, `referral.*`) becomes a server action / API route with the same name and return shape.
- **Database:** `database/schema.sql` is ready for the Supabase SQL editor (tested on PostgreSQL 16). It includes product types + admin-only costs, sticker catalogue + eligibility + price history, single-row settings with the delivery fee defaulting to 3 JOD, immutable order/item snapshots (triggers), `order_item_stickers` with historical prices, integer points ledger with a unique index that blocks duplicate awards, `award_order_points()`, COD-only constraint, and RLS policies. Still to add: `production_jobs`, `designs`, `ai_usage`.
- **Studio** keeps Fabric.js; save `canvas.toJSON()` per side and upload print PNGs to Storage. **3D** keeps Three.js; swap the procedural mesh for a `.glb` hoodie via `GLTFLoader`.
- **AI:** set Admin → AI Management → Provider = *Live* and Endpoint = your route (e.g. `/api/ai`). `ai.js` already POSTs `{ service, lang, text | prompt, … }` and expects the same JSON the mock returns.
- **Styling:** CSS variables in `style.css` map directly to a Tailwind theme (`colors.accent`, `bg`, `surface`, `line`, …).

## 🛡️ Security notes (for production)
- Protect `/admin` and `/production` with server-side auth and role checks.
- Never trust prices, discounts, wallet or points sent from the browser.
- Keep a ledger for wallet and points; reverse rewards on cancellation/refund per policy.
- Never put API keys in frontend files.
- Never let a client change its own role or permissions.

---

## Licences
Fabric.js (MIT) and Three.js (MIT) — licence files in ``. Fonts load from Google Fonts (OFL). All other code and illustrations in this project were written for KYLZ WEAR ONLY.
