/* =========================================================================
   KYLZ WEAR — 3D hoodie preview (Three.js r149, no external model needed)
   Hoodie and T-shirt are the real KYLZ models (hoodie.glb with a hood up/down
   toggle, tshirt.glb); the procedural garments below are only a fallback if a
   model can't load.
   ========================================================================= */
(function () {
  'use strict';
  const S = window.KYLZ_STORE, D = window.KYLZ_DEMO, K = window.KY;
  const { L, esc, icon, url, $, $$ } = K;
  if (document.body.dataset.page !== 'preview3d') return;

  const fromStudio = K.qs('from') === 'studio';
  const studio = (() => { try { return JSON.parse(S.storage.get('kylz_studio_preview') || 'null'); } catch (e) { return null; } })();
  const product = K.qs('product') ? S.products.get(K.qs('product')) : null;
  const st = {
    color: K.qs('color') || (fromStudio && studio ? studio.color : product ? product.colors[0] : 'black'),
    garment: ['hoodie', 'tshirt'].includes(K.qs('type')) ? K.qs('type') : (fromStudio && studio ? studio.garment || 'hoodie' : product ? product.productType : 'hoodie'),
    source: fromStudio && studio ? 'studio' : product && product.print ? 'product' : 'text',
    text: 'KYLZ', auto: true, yaw: 0, pitch: 0.05, tYaw: 0, tPitch: 0.05, dist: 5.2, tDist: 5.2, light: 'studio', hood: 'down'
  };

  const root = document.getElementById('page');
  root.innerHTML = `<div class="p3d">
    <div class="p3d-stage" data-stage><div class="p3d-loading" data-loading>${L('Loading 3D…', 'جارِ تحميل العرض ثلاثي الأبعاد…')}</div>
      <div class="p3d-hint">${icon('move')} ${L('Drag to rotate · scroll or pinch to zoom', 'اسحب للتدوير · مرّر أو قرّب بإصبعين للتكبير')}</div>
      <div class="p3d-zoom"><button class="icon-btn" data-zoom="in" aria-label="${L('Zoom in', 'تكبير')}">${icon('zoomIn')}</button><button class="icon-btn" data-zoom="out" aria-label="${L('Zoom out', 'تصغير')}">${icon('zoomOut')}</button></div>
      <div class="p3d-cam">
        <button class="btn btn-ghost" data-hood-toggle style="display:none"></button>
        <button class="btn btn-ghost" data-cam="front">${L('Front', 'أمام')}</button><button class="btn btn-ghost" data-cam="back">${L('Back', 'خلف')}</button>
        <button class="btn btn-ghost" data-cam="left">${L('Left', 'يسار')}</button><button class="btn btn-ghost" data-cam="right">${L('Right', 'يمين')}</button>
        <button class="btn btn-ghost" data-cam="top">${L('Above', 'من الأعلى')}</button>
        <button class="btn btn-ghost" data-auto>${icon('pause')} <span>${L('Auto-rotate', 'تدوير تلقائي')}</span></button>
        <button class="btn btn-ghost" data-cam="reset">${icon('rotate')}</button>
      </div></div>
    <aside class="p3d-side">
      <div><span class="eyebrow">${L('3D Preview', 'معاينة ثلاثية الأبعاد')}</span><h2 style="margin:6px 0 0;font-size:26px">${fromStudio && studio ? L('Your design in 3D', 'تصميمك بالأبعاد الثلاثة') : product ? esc(K.tr(product, 'name')) : L('See it from every angle', 'شاهده من كل الزوايا')}</h2></div>
      <div><h4>${L('Product', 'المنتج')}</h4><div class="chips">${D.PRODUCT_TYPES.map((t) => `<button class="chip" data-garment="${t.id}">${L(t.en, t.ar)}</button>`).join('')}</div></div>
      <div><h4>${L('Colour', 'اللون')}</h4><div class="swatches">${D.COLORS.map((c) => `<button class="sw lg" data-c="${c.id}" style="--c:${c.hex}" aria-label="${esc(L(c.en, c.ar))}" title="${esc(L(c.en, c.ar))}"></button>`).join('')}<label class="sw lg" style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;background:conic-gradient(red,#ff0,lime,cyan,blue,magenta,red)" title="${L('Any colour', 'أي لون')}"><input type="color" data-custom-color style="opacity:0;width:1px;height:1px;position:absolute"></label></div></div>
      <div><h4>${L('Design on the piece', 'التصميم على القطعة')}</h4>
        <div class="stack" style="gap:8px">
          ${studio ? `<label class="check"><input type="radio" name="src" value="studio" ${st.source === 'studio' ? 'checked' : ''}> ${L('My studio design', 'تصميمي من الاستوديو')}</label>` : ''}
          ${product && product.print ? `<label class="check"><input type="radio" name="src" value="product" ${st.source === 'product' ? 'checked' : ''}> ${L('This product’s print', 'طباعة هذا المنتج')}</label>` : ''}
          <label class="check"><input type="radio" name="src" value="text" ${st.source === 'text' ? 'checked' : ''}> ${L('Quick text', 'نص سريع')}</label>
          <input class="input" data-text value="${esc(st.text)}" maxlength="18" aria-label="${L('Text', 'النص')}">
          <label class="check"><input type="radio" name="src" value="upload"> ${L('Upload an image', 'رفع صورة')}</label>
          <input type="file" accept="image/*" data-file class="input" style="padding:10px;height:auto">
          <label class="check"><input type="radio" name="src" value="none"> ${L('Plain (no design)', 'بدون تصميم')}</label>
        </div></div>
      ${studio ? `<div><h4>${L('Print files from studio', 'ملفات الطباعة من الاستوديو')}</h4><div class="tex-thumbs"><div style="background-image:url('${studio.front || ''}')">${L('Front', 'أمام')}</div><div style="background-image:url('${studio.back || ''}')">${L('Back', 'خلف')}</div>${studio.left ? `<div style="background-image:url('${studio.left}')">${K.sideName('left')}</div>` : ''}${studio.right ? `<div style="background-image:url('${studio.right}')">${K.sideName('right')}</div>` : ''}</div></div>` : ''}
      <div><h4>${L('Lighting', 'الإضاءة')}</h4><div class="chips"><button class="chip on" data-light="studio">${L('Studio', 'استوديو')}</button><button class="chip" data-light="day">${L('Daylight', 'نهار')}</button><button class="chip" data-light="night">${L('Night', 'ليل')}</button></div></div>
      <div class="stack" style="gap:8px">
        <button class="btn btn-ghost btn-block" data-shot>${icon('download')} ${L('Save screenshot', 'حفظ لقطة')}</button>
        <a class="btn btn-primary btn-block" href="${url(fromStudio ? 'custom-studio.html?color=' + encodeURIComponent(st.color) : product ? 'product.html?id=' + product.id : 'custom-studio.html?color=' + encodeURIComponent(st.color))}" data-back>${icon(fromStudio ? 'edit' : 'bag')} ${fromStudio ? L('Back to studio', 'العودة للاستوديو') : product ? L('Back to product', 'العودة للمنتج') : L('Design this in the studio', 'صمّمه في الاستوديو')}</a>
      </div>
      
    </aside></div>`;

  const stage = $('[data-stage]');
  function fail(msg) { $('[data-loading]').innerHTML = `<div class="center" style="max-width:360px">${icon('alert')}<p>${msg}</p><div style="max-width:220px;margin:0 auto">${K.hoodieSVG({ color: st.color, print: { type: 'wordmark', text: st.text } })}</div></div>`; }
  if (!window.THREE) return fail(L('The 3D library could not be loaded.', 'تعذّر تحميل مكتبة العرض ثلاثي الأبعاد.'));
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return fail(L('Your browser does not support WebGL 3D. Here is a 2D preview instead.', 'متصفحك لا يدعم WebGL. هذه معاينة ثنائية الأبعاد بدلاً من ذلك.')); }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  stage.prepend(renderer.domElement);
  $('[data-loading]').remove();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.75); scene.add(hemi);
  const amb = new THREE.AmbientLight(0xffffff, 0.3); scene.add(amb);
  const key = new THREE.DirectionalLight(0xffffff, 1.55); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe4ff, 1.35); rim.position.set(-4, 2, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(-4, 0, 3); scene.add(fill);
  const rim2 = new THREE.DirectionalLight(0xffffff, 0.6); rim2.position.set(0, 3, -5); scene.add(rim2);
  // a soft light fixed near the camera's own viewpoint, so pure-black fabric still shows its
  // shape (a visible sheen/edge) at every rotation angle instead of swallowing into a flat silhouette
  const camLight = new THREE.PointLight(0xffffff, 0.9, 20); camLight.position.set(0, 1.2, 6); scene.add(camLight);

  // knit texture for fabric feel
  function knitTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = 110 + Math.random() * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3, 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
  }
  function ribTexture() {
    // vertical rib-knit stripes for cuffs/waistband/hood-rim trim, wrapped around the tube
    const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 32);
    for (let x = 0; x < 64; x += 4) { g.fillStyle = (x / 4) % 2 === 0 ? '#9a9a9a' : '#606060'; g.fillRect(x, 0, 2, 32); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); return t;
  }
  const knit = knitTexture();
  const rib = ribTexture();
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.78, metalness: 0, bumpMap: knit, bumpScale: 0.006 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.82, metalness: 0, bumpMap: knit, bumpScale: 0.016 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.75, bumpMap: rib, bumpScale: 0.018 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1, side: THREE.DoubleSide });

  const hoodie = new THREE.Group(); scene.add(hoodie);
  // torso: extruded silhouette with a real, rounded body depth (not a flat slab) so the
  // side profile reads as an actual garment, not a panel
  const TORSO_DEPTH = 0.62, TORSO_BEVEL_T = 0.19, TORSO_BEVEL_S = 0.17;
  const sh = new THREE.Shape();
  sh.moveTo(-0.62, -1.0); sh.lineTo(0.62, -1.0); sh.lineTo(0.62, 0.7); sh.quadraticCurveTo(0.62, 0.88, 0.4, 0.92); sh.lineTo(0.2, 0.96);
  sh.quadraticCurveTo(0, 0.88, -0.2, 0.96); sh.lineTo(-0.4, 0.92); sh.quadraticCurveTo(-0.62, 0.88, -0.62, 0.7); sh.closePath();
  const torsoGeo = new THREE.ExtrudeGeometry(sh, { depth: TORSO_DEPTH, bevelEnabled: true, bevelThickness: TORSO_BEVEL_T, bevelSize: TORSO_BEVEL_S, bevelSegments: 14, curveSegments: 28 });
  torsoGeo.translate(0, 0, -TORSO_DEPTH / 2);
  const FRONT_Z = TORSO_DEPTH / 2 + TORSO_BEVEL_T;
  hoodie.add(new THREE.Mesh(torsoGeo, fabricMat));
  // waistband (wraps the full new depth so it doesn't read as a flat strip glued to the front)
  const wb = new THREE.Shape(); wb.moveTo(-0.63, -1.04); wb.lineTo(0.63, -1.04); wb.lineTo(0.63, -0.88); wb.lineTo(-0.63, -0.88); wb.closePath();
  const wbGeo = new THREE.ExtrudeGeometry(wb, { depth: TORSO_DEPTH, bevelEnabled: true, bevelThickness: TORSO_BEVEL_T, bevelSize: TORSO_BEVEL_S * 0.8, bevelSegments: 10 }); wbGeo.translate(0, 0, -TORSO_DEPTH / 2);
  hoodie.add(new THREE.Mesh(wbGeo, trimMat));
  // sleeves — attach just outside the (now properly deep) shoulder, hang mostly straight down
  // with a gentle elbow bend, so from any angle you see a real tapered arm, not a rod poking out
  function limbSeg(p1, p2, r1, r2) {
    const len = p1.distanceTo(p2);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 32, 1, true), sleeveMat);
    seg.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p2).normalize());
    return seg;
  }
  function sleeve(sign) {
    const g = new THREE.Group();
    const a = new THREE.Vector3(sign * 0.72, 0.56, 0.0);
    const elbow = new THREE.Vector3(sign * 0.88, -0.02, 0.12);
    const b = new THREE.Vector3(sign * 0.85, -0.6, 0.05);
    g.add(limbSeg(a, elbow, 0.195, 0.165));
    g.add(limbSeg(elbow, b, 0.165, 0.135));
    const sj = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), sleeveMat); sj.position.copy(a); sj.scale.set(1, 1, 0.95); g.add(sj);
    const ej = new THREE.Mesh(new THREE.SphereGeometry(0.163, 24, 18), sleeveMat); ej.position.copy(elbow); g.add(ej);
    const cuffQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), elbow.clone().sub(b).normalize());
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.133, 0.14, 36), trimMat); cuff.position.copy(b); cuff.quaternion.copy(cuffQuat); g.add(cuff);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.124, 32), innerMat); hole.position.copy(b.clone().add(b.clone().sub(elbow).normalize().multiplyScalar(0.072))); hole.quaternion.copy(cuffQuat); hole.rotateX(Math.PI / 2); g.add(hole);
    return g;
  }
  hoodie.add(sleeve(1), sleeve(-1));
  // hood — a wide, flattened pouch draped across the upper back and shoulders (like a
  // real hoodie hood lying down), not a ball perched on top of the body
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.46, 48, 32), fabricMat); hood.scale.set(1.0, 0.58, 0.88); hood.position.set(0, 0.8, -0.3); hoodie.add(hood);
  const rimHood = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 18, 48), fabricMat); rimHood.position.set(0, 0.9, 0.18); rimHood.rotation.x = -1.2; rimHood.scale.set(0.88, 0.72, 1); hoodie.add(rimHood);
  const neck = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), innerMat); neck.position.set(0, 0.92, 0.17); neck.rotation.x = -1.2 - Math.PI / 2 + Math.PI; neck.scale.set(0.88, 0.72, 1); hoodie.add(neck);
  const neckDeep = new THREE.Mesh(new THREE.CircleGeometry(0.21, 40), innerMat); neckDeep.position.set(0, 0.87, 0.06); neckDeep.rotation.x = -1.2 - Math.PI / 2 + Math.PI; neckDeep.scale.set(0.84, 0.68, 1); hoodie.add(neckDeep);
  // drawstrings
  [-0.07, 0.07].forEach((x) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), trimMat); s.position.set(x, 0.74, FRONT_Z + 0.02); s.rotation.z = x > 0 ? -0.05 : 0.05; hoodie.add(s); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: .6, roughness: .3 })); tip.position.set(x * 1.15, 0.56, FRONT_Z + 0.02); hoodie.add(tip); });
  // (no front/kangaroo pocket — this preview intentionally shows a clean front)

  const hoodieOnly = hoodie.children.slice(1);
  // T-shirt parts: short sleeves + rib collar
  const teeOnly = [];
  [1, -1].forEach((sign) => {
    const a = new THREE.Vector3(sign * 0.58, 0.68, 0), b = new THREE.Vector3(sign * 0.92, 0.22, 0.01);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.2, a.distanceTo(b), 40, 1, true), fabricMat);
    arm.position.copy(a.clone().add(b).multiplyScalar(0.5)); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
    const sj = new THREE.Mesh(new THREE.SphereGeometry(0.225, 32, 24), fabricMat); sj.position.copy(a);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 10, 40), trimMat); hem.position.copy(b); hem.quaternion.copy(arm.quaternion); hem.rotateX(Math.PI / 2);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.195, 32), innerMat); hole.position.copy(b); hole.quaternion.copy(arm.quaternion); hole.rotateX(Math.PI / 2);
    teeOnly.push(arm, sj, hem, hole);
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 16, 48), trimMat); collar.position.set(0, 0.9, 0.04); collar.rotation.x = -1.25; collar.scale.set(1, 0.8, 1);
  const collarHole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), innerMat); collarHole.position.set(0, 0.905, 0.04); collarHole.rotation.x = -1.25 - Math.PI / 2 + Math.PI; collarHole.scale.set(1, 0.8, 1);
  teeOnly.push(collar, collarHole);
  const teeHem = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.58), trimMat); teeHem.position.set(0, -0.99, 0); teeOnly.push(teeHem);
  teeOnly.forEach((m) => hoodie.add(m));
  const torso = hoodie.children[0];
  function applyGarment() {
    const tee = st.garment === 'tshirt';
    // the real models replace the procedural garments; the procedural ones are only a fallback if a .glb can't load
    let M = null, proc = true;
    if (typeof MODELS !== 'undefined') {
      M = MODELS[st.garment] || MODELS.hoodie;
      proc = M.state === 'fail';
      Object.values(MODELS).forEach((X) => (X.group.visible = X === M && M.state === 'ok'));
      prints.forEach((p, i) => { const conf = M.state === 'ok' && M.conf ? M.conf[i] : null; p.m.geometry = conf || p.geo; p.m.position.copy(conf ? new THREE.Vector3() : p.pos); p.m.rotation.copy(conf ? new THREE.Euler() : p.rot); p.m.visible = M.state !== 'loading' && (!p.sleeve || !!conf); });
      const hb = $('[data-hood-toggle]'); if (hb) hb.style.display = M === MODELS.hoodie && M.state === 'ok' ? '' : 'none';
      applyHood();
    }
    torso.visible = proc;
    hoodieOnly.forEach((m) => (m.visible = proc && !tee)); teeOnly.forEach((m) => (m.visible = proc && tee));
    $$('[data-garment]').forEach((b) => b.classList.toggle('on', b.dataset.garment === st.garment));
  }

  // print decals
  const printMat = (side) => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false, opacity: 0, name: side });
  // The decals were first tuned for the old chest-sized print areas; fitDecal keeps that tuning (3D units per art unit and centre)
  // and resizes/moves each decal to the studio's current print area, so the 3D print matches the print file.
  const OLD_AREAS = { hoodie: { front: { x: 125, y: 112, w: 150, h: 182 }, back: { x: 112, y: 104, w: 176, h: 250 } }, tshirt: { front: { x: 128, y: 104, w: 144, h: 176 }, back: { x: 120, y: 96, w: 160, h: 236 } } };
  function fitDecal(garment, side, w, cx, cy) {
    const o = OLD_AREAS[garment][side], n = K.printAreas(garment)[side], k = w / o.w;
    return { w: k * n.w, h: k * n.h, cx: cx - k * ((n.x + n.w / 2) - (o.x + o.w / 2)), cy: cy - k * ((n.y + n.h / 2) - (o.y + o.h / 2)) };
  }
  const pf = fitDecal('hoodie', 'front', 0.62, 0, 0.2), pb = fitDecal('hoodie', 'back', 0.72, 0, 0.06);
  const frontPrint = new THREE.Mesh(new THREE.PlaneGeometry(pf.w, pf.h), printMat('front')); frontPrint.position.set(pf.cx, pf.cy, FRONT_Z + 0.004); hoodie.add(frontPrint);
  const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(pb.w, pb.h), printMat('back')); backPrint.position.set(pb.cx, pb.cy, -FRONT_Z - 0.004); backPrint.rotation.y = Math.PI; hoodie.add(backPrint);
  // sleeve prints (studio's left/right sleeve sides); they are fitted to the real models' sleeves once those load
  const leftPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), printMat('left')); leftPrint.visible = false; hoodie.add(leftPrint);
  const rightPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), printMat('right')); rightPrint.visible = false; hoodie.add(rightPrint);
  // small permanent brand mark at the wearer's left chest (viewer's right), independent of the customer's own print
  const chestLogoMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false });
  const chestLogo = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17 * 48 / 150), chestLogoMat); chestLogo.position.set(0.17, 0.42, FRONT_Z + 0.004); hoodie.add(chestLogo);
  function chestLogoTexture(hex) {
    const c = document.createElement('canvas'); c.width = 300; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = K.inkFor(hex); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 54px "Space Grotesk", "Arial Black", sans-serif';
    g.fillText('KYLZ', 150, 50);
    return c.toDataURL();
  }
  // ground shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d'); const grd = sg.createRadialGradient(64, 64, 4, 64, 64, 64); grd.addColorStop(0, 'rgba(0,0,0,.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.18; scene.add(shadow);
  hoodie.position.y = 0.05;

  // ---------- real hoodie model (hoodie.glb, exported from the KYLZ 3D files) ----------
  // The geometry is used exactly as modelled; only the fabric colour comes from the page.
  // Two hood variants live in the file: Hood_off (lying on the back) and Hood_on (up on the head).
  const modelMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.86, metalness: 0, side: THREE.DoubleSide });
  const labelMat = new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  const MODEL_S = 0.22, MODEL_BOTTOM = -1.04;
  // print layout per garment: [w, cx, cy] for front, back and the small chest logo
  const MODELS = {
    hoodie: { file: 'hoodie.glb', front: [0.5, 0, -0.2], back: [0.62, 0, -0.32], logo: [0.15, 0.2, 0.18] },
    tshirt: { file: 'tshirt.glb', front: [0.5, 0, -0.12], back: [0.6, 0, -0.2], logo: [0.15, 0.2, 0.2] }
  };
  Object.values(MODELS).forEach((M) => { M.group = new THREE.Group(); M.group.visible = false; M.parts = {}; M.state = 'loading'; M.conf = null; hoodie.add(M.group); });
  const parts = MODELS.hoodie.parts;
  async function loadGLB(src) {
    const res = await fetch(src); if (!res.ok) throw new Error('glb ' + res.status);
    const buf = await res.arrayBuffer(); const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('not a glb');
    const jl = dv.getUint32(12, true);
    const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    const bin = 20 + jl + 8;
    const acc = (i) => {
      const a = json.accessors[i], bv = json.bufferViews[a.bufferView];
      const C = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
      const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
      const off = bin + (bv.byteOffset || 0) + (a.byteOffset || 0);
      return { arr: new C(buf.slice(off, off + a.count * n * C.BYTES_PER_ELEMENT)), n };
    };
    const out = [];
    (json.nodes || []).forEach((node) => {
      if (node.mesh == null) return;
      json.meshes[node.mesh].primitives.forEach((pr) => {
        const g = new THREE.BufferGeometry();
        const pos = acc(pr.attributes.POSITION); g.setAttribute('position', new THREE.BufferAttribute(pos.arr, 3));
        if (pr.attributes.NORMAL != null) g.setAttribute('normal', new THREE.BufferAttribute(acc(pr.attributes.NORMAL).arr, 3));
        if (pr.attributes.TEXCOORD_0 != null) g.setAttribute('uv', new THREE.BufferAttribute(acc(pr.attributes.TEXCOORD_0).arr, 2));
        if (pr.indices != null) g.setIndex(new THREE.BufferAttribute(acc(pr.indices).arr, 1));
        if (!g.attributes.normal) g.computeVertexNormals();
        const m = new THREE.Mesh(g, modelMat); m.name = node.name || '';
        if (node.translation) m.position.fromArray(node.translation);
        if (node.rotation) m.quaternion.fromArray(node.rotation);
        if (node.scale) m.scale.fromArray(node.scale);
        out.push(m);
      });
    });
    return out;
  }
  // height map of the garment surface (front = max z, back = min z) so prints follow the real chest/back
  function surfaceMap(mesh, front, model) {
    const N = 160, X0 = -1.4, X1 = 1.4, Y0 = -1.2, Y1 = 1.6, cw = (X1 - X0) / N, ch = (Y1 - Y0) / N;
    const map = new Float32Array(N * N).fill(NaN);
    const p = mesh.geometry.attributes.position.array, idx = mesh.geometry.index ? mesh.geometry.index.array : null;
    const tri = idx ? idx.length / 3 : p.length / 9, v = [0, 0, 0].map(() => new THREE.Vector3());
    mesh.updateMatrix(); const mx = new THREE.Matrix4().multiplyMatrices(model.matrix, mesh.matrix);
    for (let t = 0; t < tri; t++) {
      for (let k = 0; k < 3; k++) { const i = idx ? idx[t * 3 + k] : t * 3 + k; v[k].set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(mx); }
      const [a, b, c] = v; const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y); if (Math.abs(d) < 1e-12) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - X0) / cw)), i1 = Math.min(N - 1, Math.ceil((Math.max(a.x, b.x, c.x) - X0) / cw));
      const j0 = Math.max(0, Math.floor((Math.min(a.y, b.y, c.y) - Y0) / ch)), j1 = Math.min(N - 1, Math.ceil((Math.max(a.y, b.y, c.y) - Y0) / ch));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = X0 + (i + 0.5) * cw, y = Y0 + (j + 0.5) * ch;
        const w1 = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / d, w2 = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / d, w3 = 1 - w1 - w2;
        if (w1 < -1e-4 || w2 < -1e-4 || w3 < -1e-4) continue;
        const z = w1 * a.z + w2 * b.z + w3 * c.z, o = j * N + i;
        if (isNaN(map[o]) || (front ? z > map[o] : z < map[o])) map[o] = z;
      }
    }
    // soften seams/drawstrings so the print lies smoothly on the fabric
    for (let pass = 0; pass < 3; pass++) { const src = map.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { let s = 0, n = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const z = src[(j + dj) * N + i + di]; if (!isNaN(z)) { s += z; n++; } } if (n && !isNaN(src[j * N + i])) map[j * N + i] = s / n; } }
    return (x, y) => { const i = Math.min(N - 1, Math.max(0, Math.floor((x - X0) / cw))), j = Math.min(N - 1, Math.max(0, Math.floor((y - Y0) / ch))); return map[j * N + i]; };
  }
  // a print plane bent onto the garment surface; back prints are mirrored so they read correctly from behind
  function conformGeo(w, h, cx, cy, sample, back) {
    const g = new THREE.PlaneGeometry(w, h, 24, 24), p = g.attributes.position;
    const zc = sample(cx, cy);
    for (let i = 0; i < p.count; i++) {
      const x = (back ? -p.getX(i) : p.getX(i)) + cx, y = p.getY(i) + cy;
      const z = sample(x, y); p.setXYZ(i, x, y, (isNaN(z) ? zc : z) + (back ? -0.008 : 0.008));
    }
    g.computeVertexNormals(); return g;
  }
  /* A sleeve print lies on the outer side of the sleeve, from the shoulder seam to the cuff, like the studio's sleeve view.
     The sleeve's direction comes from the model itself (the arm vertices' main axis), so it works for both garments.
     side: +1 = wearer's left sleeve (+x), -1 = wearer's right sleeve (-x). aspect = print width / height. */
  function sleeveGeo(base, model, side, aspect) {
    const p = base.geometry.attributes.position.array, n = p.length / 3;
    base.updateMatrix(); const mx = new THREE.Matrix4().multiplyMatrices(model.matrix, base.matrix);
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { y0 = Math.min(y0, p[i * 3 + 1]); y1 = Math.max(y1, p[i * 3 + 1]); }
    let xs = 0; for (let i = 0; i < n; i++) if (p[i * 3 + 1] < y0 + 0.1 * (y1 - y0)) xs = Math.max(xs, Math.abs(p[i * 3])); // half-width of the body at the hem
    const pts = []; const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) if (side * p[i * 3] > xs * 1.05 + 0.1) pts.push(v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(mx).clone());
    if (pts.length < 20) return null;
    const m = pts.reduce((a, q) => a.add(q), new THREE.Vector3()).divideScalar(pts.length);
    let sxx = 0, sxy = 0, syy = 0; pts.forEach((q) => { const dx = q.x - m.x, dy = q.y - m.y; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; });
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy); const ax = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0);
    if (side * ax.x < 0) ax.negate();                                                   // points from the shoulder to the cuff
    let t0 = Infinity, t1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    pts.forEach((q) => { const t = (q.x - m.x) * ax.x + (q.y - m.y) * ax.y; t0 = Math.min(t0, t); t1 = Math.max(t1, t); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); });
    const up = ax.clone().negate(), out = new THREE.Vector3(-ax.y, ax.x, 0); if (out.y < 0) out.negate(); // image top = shoulder, facing out of the arm
    const right = new THREE.Vector3().crossVectors(up, out);
    const o = m.clone().addScaledVector(ax, (t0 + t1) / 2); o.z = (z0 + z1) / 2;
    const F = new THREE.Matrix4().makeBasis(right, up, out).setPosition(o), toL = F.clone().invert();
    let H = (t1 - t0) * 0.94, W = H * aspect; const maxW = (z1 - z0) * 0.8; if (W > maxW) { H *= maxW / W; W = maxW; }
    // height of the sleeve surface over the print rectangle, measured outwards from the arm
    const NX = 40, NY = 120, map = new Float32Array(NX * NY).fill(NaN), cw = W / NX, ch = H / NY, X0 = -W / 2, Y0 = -H / 2;
    const idx = base.geometry.index ? base.geometry.index.array : null, tri = idx ? idx.length / 3 : n / 3, T = [0, 1, 2].map(() => new THREE.Vector3());
    const M2 = new THREE.Matrix4().multiplyMatrices(toL, mx);
    for (let t = 0; t < tri; t++) {
      for (let k = 0; k < 3; k++) { const i = idx ? idx[t * 3 + k] : t * 3 + k; T[k].set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(M2); }
      const [a, b, c] = T; const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y); if (Math.abs(d) < 1e-12) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - X0) / cw)), i1 = Math.min(NX - 1, Math.ceil((Math.max(a.x, b.x, c.x) - X0) / cw));
      const j0 = Math.max(0, Math.floor((Math.min(a.y, b.y, c.y) - Y0) / ch)), j1 = Math.min(NY - 1, Math.ceil((Math.max(a.y, b.y, c.y) - Y0) / ch));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = X0 + (i + 0.5) * cw, y = Y0 + (j + 0.5) * ch;
        const w1 = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / d, w2 = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / d, w3 = 1 - w1 - w2;
        if (w1 < -1e-4 || w2 < -1e-4 || w3 < -1e-4) continue;
        const z = w1 * a.z + w2 * b.z + w3 * c.z, q = j * NX + i; if (isNaN(map[q]) || z > map[q]) map[q] = z;
      }
    }
    for (let pass = 0; pass < 2; pass++) { const src = map.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { let s0 = 0, c0 = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const z = src[(j + dj) * NX + i + di]; if (!isNaN(z)) { s0 += z; c0++; } } if (c0 && !isNaN(src[j * NX + i])) map[j * NX + i] = s0 / c0; } }
    const g = new THREE.PlaneGeometry(W, H, 16, 48), pp = g.attributes.position, drop = (z1 - z0) * 0.3;
    const rowTop = (y) => { const j = Math.min(NY - 1, Math.max(0, Math.floor((y - Y0) / ch))); let mz = -Infinity; for (let i = 0; i < NX; i++) if (map[j * NX + i] > mz) mz = map[j * NX + i]; return mz; };
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i);
      const ii = Math.min(NX - 1, Math.max(0, Math.floor((x - X0) / cw))), jj = Math.min(NY - 1, Math.max(0, Math.floor((y - Y0) / ch)));
      const top = rowTop(y); let z = map[jj * NX + ii];
      if (!isFinite(top)) z = 0; else if (isNaN(z) || z < top - drop) z = top - drop;  // keep the print on the sleeve, never down on the body
      pp.setZ(i, z + 0.006);
    }
    g.applyMatrix4(F); g.computeVertexNormals(); return g;
  }
  window.KYLZ_SLEEVE_GEO = sleeveGeo; // used by the offline geometry check
  const prints = [frontPrint, backPrint, chestLogo, leftPrint, rightPrint].map((m, i) => ({ m, sleeve: i > 2, geo: m.geometry, pos: m.position.clone(), rot: m.rotation.clone() }));
  Object.entries(MODELS).forEach(([id, M]) => {
    loadGLB(M.file).then((meshes) => {
      const model = M.group;
      meshes.forEach((m) => { if (/patch|label/i.test(m.material.name || '') || meshes.length > 1 && m.geometry.attributes.position.count < 40) m.material = labelMat; M.parts[m.name] = m; model.add(m); });
      // the body is the biggest piece; it is what the model is placed by and what prints are fitted to
      const base = M.parts.Base || meshes.reduce((x, y) => (y.geometry.attributes.position.count > x.geometry.attributes.position.count ? y : x));
      base.geometry.computeBoundingBox();
      const box = base.geometry.boundingBox.clone(), c = box.getCenter(new THREE.Vector3());
      model.scale.setScalar(MODEL_S);
      model.position.set(-c.x * MODEL_S, MODEL_BOTTOM - box.min.y * MODEL_S, -c.z * MODEL_S);
      model.updateMatrix();
      const fz = surfaceMap(base, true, model), bz = surfaceMap(base, false, model);
      const df = fitDecal(id, 'front', M.front[0], M.front[1], M.front[2]), db = fitDecal(id, 'back', M.back[0], M.back[1], M.back[2]);
      M.conf = [conformGeo(df.w, df.h, df.cx, df.cy, fz, false),
        conformGeo(db.w, db.h, db.cx, db.cy, bz, true),
        conformGeo(M.logo[0], M.logo[0] * 48 / 150, M.logo[1], M.logo[2], fz, false)];
      const sa = K.printAreas(id).left;
      M.conf.push(sleeveGeo(base, model, 1, sa.w / sa.h), sleeveGeo(base, model, -1, sa.w / sa.h));
      M.state = 'ok'; applyGarment(); fitView();
    }).catch(() => { M.state = 'fail'; applyGarment(); });
  });
  function applyHood() {
    const up = st.hood === 'up';
    if (parts.Hood_on) parts.Hood_on.visible = up;
    if (parts.Hood_off) parts.Hood_off.visible = !up;
    const b = $('[data-hood-toggle]');
    if (b) { b.textContent = up ? L('Hood: up', 'الكابيشن: على الراس') : L('Hood: down', 'الكابيشن: نازل'); b.classList.toggle('on', up); }
  }

  // ---------- textures ----------
  const loader = new THREE.TextureLoader();
  function setPrint(mesh, src) {
    if (!src) { mesh.material.opacity = 0; mesh.material.map = null; mesh.material.needsUpdate = true; return; }
    loader.load(src, (t) => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; mesh.material.map = t; mesh.material.opacity = 1; mesh.material.needsUpdate = true; });
  }
  function textPrint(text, hex) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 728; const g = c.getContext('2d');
    const ink = K.inkFor(hex); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 170; g.font = `700 ${size}px "Space Grotesk", "Arial Black", sans-serif`;
    while (g.measureText(text).width > 540 && size > 40) { size -= 6; g.font = `700 ${size}px "Space Grotesk", "Arial Black", sans-serif`; }
    g.fillText(text, 300, 300);
    g.fillStyle = '#FF5A1F'; [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(250 + i * 50, 300 + size * 0.75, 10 - i * 2.5, 0, Math.PI * 2); g.fill(); });
    return c.toDataURL();
  }
  function productPrint(p, hex) {
    // rasterise only the product's chest print (hoodieSVG printOnly) and crop the print area
    const svg = K.hoodieSVG({ color: hex, print: p.print, printOnly: true, garment: st.garment }).replace('viewBox="0 0 400 440"', 'viewBox="0 0 400 440" width="1200" height="1320"');
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = 600; c.height = 728; c.getContext('2d').drawImage(img, 100 * 3, (st.garment === 'tshirt' ? 70 : 85) * 3, 200 * 3, 243 * 3, 0, 0, 600, 728); res(c.toDataURL()); };
      img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  let uploaded = null;
  async function applyDesign() {
    const hex = S.colorById(st.color).hex;
    setPrint(leftPrint, st.source === 'studio' && studio ? studio.left : null); setPrint(rightPrint, st.source === 'studio' && studio ? studio.right : null);
    if (st.source === 'studio' && studio) { setPrint(frontPrint, studio.front); setPrint(backPrint, studio.back); }
    else if (st.source === 'product' && product) { setPrint(frontPrint, await productPrint(product, hex)); setPrint(backPrint, null); }
    else if (st.source === 'text') { setPrint(frontPrint, textPrint(st.text || ' ', hex)); setPrint(backPrint, null); }
    else if (st.source === 'upload' && uploaded) { setPrint(frontPrint, uploaded); setPrint(backPrint, null); }
    else { setPrint(frontPrint, null); setPrint(backPrint, null); }
  }
  function applyColor() {
    // true pure black for the 3D preview specifically (the real catalogue swatch is a soft near-black
    // so printed fabric still shows some texture, but this viewer should read as deep #000 like the reference)
    const hex = st.color === 'black' ? '#000000' : S.colorById(st.color).hex;
    fabricMat.color.set(hex).convertSRGBToLinear(); modelMat.color.set(hex).convertSRGBToLinear(); sleeveMat.color.set(hex).convertSRGBToLinear(); trimMat.color.set(hex === '#000000' ? '#000000' : K.shade(hex, -0.18)).convertSRGBToLinear();
    setPrint(chestLogo, chestLogoTexture(hex));
    $$('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === st.color));
    const back = $('[data-back]'); if (back && back.href.includes('custom-studio')) back.href = url('custom-studio.html?color=' + encodeURIComponent(st.color) + '&type=' + st.garment);
  }
  function applyLight() {
    const L3 = { studio: [0.75, 1.55, 1.35, 0xdfe4ff, 1.1], day: [1.0, 1.7, 0.6, 0xffffff, 1.2], night: [0.3, 0.8, 1.5, 0x6a7dff, 0.95] }[st.light];
    hemi.intensity = L3[0]; key.intensity = L3[1]; rim.intensity = L3[2]; rim.color.set(L3[3]); renderer.toneMappingExposure = L3[4];
    $$('[data-light]').forEach((b) => b.classList.toggle('on', b.dataset.light === st.light));
  }

  // ---------- controls ----------
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function fitView() {
    if (!Object.values(MODELS).some((M) => M.group.visible)) return;
    const need = 1.45 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    if (st.tDist < need) st.tDist = Math.min(8, need);
  }
  window.addEventListener('resize', () => { resize(); fitView(); });
  let drag = null; const pointers = new Map(); let pinch0 = 0;
  const cnv = renderer.domElement;
  cnv.addEventListener('pointerdown', (e) => { cnv.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY }; setAuto(false); });
  cnv.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, e);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch0) st.tDist = clampDist(st.tDist * pinch0 / d); pinch0 = d; return; }
    if (!drag) return; st.tYaw += (e.clientX - drag.x) * 0.01; st.tPitch = Math.max(-0.5, Math.min(0.9, st.tPitch + (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY };
  });
  const up = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0; if (!pointers.size) drag = null; };
  cnv.addEventListener('pointerup', up); cnv.addEventListener('pointercancel', up);
  cnv.addEventListener('wheel', (e) => { e.preventDefault(); st.tDist = clampDist(st.tDist + e.deltaY * 0.004); }, { passive: false });
  const clampDist = (d) => Math.max(2.4, Math.min(9, d));
  function setAuto(on) { st.auto = on; const b = $('[data-auto]'); b.innerHTML = `${icon(on ? 'pause' : 'play')} <span>${L('Auto-rotate', 'تدوير تلقائي')}</span>`; b.classList.toggle('on', on); }
  const nearest = (target) => { const full = Math.PI * 2; let t = target; while (t - st.tYaw > Math.PI) t -= full; while (t - st.tYaw < -Math.PI) t += full; return t; };

  root.addEventListener('click', (e) => {
    const gm = e.target.closest('[data-garment]'); if (gm) { st.garment = gm.dataset.garment; applyGarment(); applyDesign(); const bk = $('[data-back]'); if (bk && bk.href.includes('custom-studio')) bk.href = url('custom-studio.html?color=' + encodeURIComponent(st.color) + '&type=' + st.garment); }
    const c = e.target.closest('[data-c]'); if (c) { st.color = c.dataset.c; applyColor(); if (st.source === 'text' || st.source === 'product') applyDesign(); }
    const cam = e.target.closest('[data-cam]'); if (cam) { setAuto(false); const v = cam.dataset.cam; const map = { front: [0, 0.05], back: [Math.PI, 0.05], left: [Math.PI / 2, 0.05], right: [-Math.PI / 2, 0.05], top: [st.tYaw, 0.85], reset: [0, 0.05] }; st.tYaw = v === 'top' ? st.tYaw : nearest(map[v][0]); st.tPitch = map[v][1]; if (v === 'reset') { st.tDist = 5.9; fitView(); } }
    if (e.target.closest('[data-auto]')) setAuto(!st.auto);
    if (e.target.closest('[data-hood-toggle]')) { st.hood = st.hood === 'up' ? 'down' : 'up'; applyHood(); }
    const z = e.target.closest('[data-zoom]'); if (z) st.tDist = clampDist(st.tDist + (z.dataset.zoom === 'in' ? -0.6 : 0.6));
    const l = e.target.closest('[data-light]'); if (l) { st.light = l.dataset.light; applyLight(); }
    if (e.target.closest('[data-shot]')) { renderer.render(scene, camera); const a = document.createElement('a'); a.href = renderer.domElement.toDataURL('image/png'); a.download = 'kylz-3d-preview.png'; a.click(); K.toast(L('Screenshot saved', 'تم حفظ اللقطة')); }
  });
  root.addEventListener('change', (e) => {
    if (e.target.name === 'src') { st.source = e.target.value; if (st.source === 'upload' && !uploaded) $('[data-file]').click(); applyDesign(); }
    if (e.target.matches('[data-file]') && e.target.files[0]) { const r = new FileReader(); r.onload = () => { uploaded = r.result; st.source = 'upload'; $('input[name="src"][value="upload"]').checked = true; applyDesign(); }; r.readAsDataURL(e.target.files[0]); }
  });
  root.addEventListener('input', (e) => {
    if (e.target.matches('[data-text]')) { st.text = e.target.value.toUpperCase(); st.source = 'text'; $('input[name="src"][value="text"]').checked = true; applyDesign(); }
    if (e.target.matches('[data-custom-color]')) { st.color = e.target.value; applyColor(); if (st.source === 'text' || st.source === 'product') applyDesign(); }
  });

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (st.auto) st.tYaw += dt * 0.5;
    st.yaw += (st.tYaw - st.yaw) * 0.12; st.pitch += (st.tPitch - st.pitch) * 0.12; st.dist += (st.tDist - st.dist) * 0.12;
    hoodie.rotation.y = st.yaw;
    camera.position.set(0, Math.sin(st.pitch) * st.dist, Math.cos(st.pitch) * st.dist); camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  resize(); applyGarment(); applyColor(); applyLight(); applyDesign(); setAuto(true);
  requestAnimationFrame(frame);
  window.KYLZ_3D = { scene, camera, renderer, st, render: () => renderer.render(scene, camera) };
})();
