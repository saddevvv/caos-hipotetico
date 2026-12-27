// Pista flotante sobre un mar de nubes. El corredor está fijo y la pista se desplaza hacia +z. Velocidad visual reducida.
const L = 80; let pista = [], yo, tren, ondas = [], looping, pesa, estelas = [], chispas = [], hx, ht, hud, prev = '';
window.ESCENA = {
  crear({ THREE, scene, cam, sol, amb, pixel, caja, muneco, rnd }) {
    const q = rnd(31), lam = c => new THREE.MeshLambertMaterial({ color: c }), bas = c => new THREE.MeshBasicMaterial({ color: c });
    scene.background = new THREE.Color(0x35c3dd); scene.fog = new THREE.Fog(0x8fe3ea, 45, 120); sol.intensity = 2.7; amb.intensity = 1.7;
    const mover = (o, z) => { o.z0 = z; scene.add(o); pista.push(o); };
    const bl = pixel(0xf6f7fb, .04, 3), na = pixel(0xff8a3c, .07, 4), mo = lam(0x5a4fcf), nube = lam(0xffffff);
    for (let z = 0; z < L; z += 4) { const g = new THREE.Group(); caja(7, .6, 4, (z / 4) % 2 ? bl : na, 0, -.3, 0, g); for (const s of [-1, 1]) caja(.5, .7, 4, mo, s * 3.7, 0, 0, g); mover(g, z); }
    for (let z = 0; z < L; z += 16) { const g = new THREE.Group(); caja(1, 26, 1, bl, 0, -13.6, 0, g); mover(g, z);
      const a = new THREE.Group(); for (const s of [-1, 1]) caja(.5, 7, .5, mo, s * 4.4, 3, 0, a); caja(9.3, .7, .6, na, 0, 6.6, 0, a); if (z % 32 === 0) mover(a, z + 8); }
    for (let i = 0; i < 30; i++) { const g = new THREE.Group(), n = 3; for (let j = 0; j < n; j++) { const c = caja(4 + q() * 6, 1.5 + q() * 2, 4 + q() * 5, nube, j * 3 - 3, q(), q() * 3, g); c.castShadow = false; } g.position.set((q() > .5 ? 1 : -1) * (10 + q() * 34), -9 + q() * 6, 0); mover(g, q() * L); }
    for (let i = 0; i < 8; i++) { const g = new THREE.Group(), s = i % 2 ? 1 : -1, r = 3 + q() * 2; caja(r * 2, 2, r * 2, pixel(0x62c04a, .13, 6), 0, 0, 0, g); caja(r * 1.5, 2, r * 1.5, pixel(0x8a5b3a, .12, 7), 0, -2, 0, g); caja(r * .8, 2, r * .8, pixel(0x8a5b3a, .12, 7), 0, -4, 0, g); caja(.7, 3, .7, pixel(0x6b472c, .1), 0, 2.5, 0, g); caja(3, 2.4, 3, pixel(0xff6fa8, .16, 8), 0, 5, 0, g); g.position.set(s * (13 + q() * 9), 1 + q() * 5, 0); mover(g, i * 10); }
    yo = muneco(0x1f6bff, 0x1b2a55); caja(.52, .12, .52, lam(0xffd23c), 0, .3, 0, yo.cabeza); for (const p of [yo.piernaI, yo.piernaD]) caja(.3, .2, .42, lam(0xff3348), 0, -.62, .06, p);
    tren = new THREE.Group(); for (let i = 0; i < 4; i++) { caja(2.3, 2.5, 9.4, lam(0xf4f4f8), 0, 1.7, i * 9.8, tren); caja(2.34, .6, 9.4, lam(0x23263a), 0, 2.2, i * 9.8, tren); caja(2.34, .22, 9.4, lam(0xb0286b), 0, 1.2, i * 9.8, tren); } caja(2, 1.5, 2, lam(0xf4f4f8), 0, 1.2, -5.4, tren); caja(1.5, .8, 1.4, lam(0xf4f4f8), 0, .9, -6.8, tren); scene.add(tren);
    for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(o); ondas.push(o); }
    for (let i = 0; i < 26; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 5 + q() * 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); o.position.set((q() - .5) * 12, .4 + q() * 7, 0); if (Math.abs(o.position.x) < 1.3) o.position.x += 3; o.f = q(); scene.add(o); estelas.push(o); }
    looping = new THREE.Group(); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.2832, b = caja(3, .3, .8, i % 2 ? bl : na, 0, 5 - Math.cos(a) * 5.15, Math.sin(a) * 5.15, looping); b.rotation.x = -a; b.position.x = (i / 44 - .5) * 1.6; } caja(9, .5, 60, bl, 0, -.45, 0, looping); scene.add(looping);
    pesa = new THREE.Group(); const hi = pixel(0x3b3f4c, .1, 5); caja(3, 2.6, 3, hi, 0, 1.3, 0, pesa); caja(2.2, .8, 2.2, hi, 0, 3, 0, pesa); const k = document.createElement('canvas'); k.width = 256; k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#fac83c'; x.font = '900 92px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('168 t', 128, 66); const tx = new THREE.CanvasTexture(k); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.35), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); pl.position.set(0, 1.35, 1.52); pesa.add(pl); scene.add(pesa);
    for (let i = 0; i < 24; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), bas(i % 2 ? 0xffc83d : 0xff7a2c)); o.a = q(); o.b = q() - .5; o.c = q(); scene.add(o); chispas.push(o); }
    const hc = document.createElement('canvas'); hc.width = 640; hc.height = 150; hx = hc.getContext('2d'); ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
    hud = new THREE.Mesh(new THREE.PlaneGeometry(.42, .0984), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthTest: false, fog: false })); hud.position.set(0, .16, -1); hud.renderOrder = 9; cam.add(hud); scene.add(cam);
  },
  animar({ cam }, { k, t, te, p, dur }) {
    const lp = k === 4, ps = k === 5, fr = k === 6 ? Math.max(0, 1 - p / .85) : 1, vis = lp || ps ? 0 : 46;   // m/s visuales
    const d = k === 6 ? vis * (te - Math.min(te, dur * .85) ** 2 / (2 * dur * .85)) - (te > dur * .85 ? vis * (te - dur * .85) : 0) : vis * te + k * 23;
    pista.forEach(o => { o.visible = !lp && !ps; let z = (o.z0 + d) % L; if (z > 16) z -= L; o.position.z = z; });
    const kmh = k === 0 ? Math.round(1235 * Math.min(1, te / 1.6)) : k === 6 ? Math.round(1235 * fr) : 1235;
    const corre = k !== 5 && !(k === 6), f = 26, c = corre ? Math.sin(t * f) * 1.15 : 0;
    yo.visible = true; yo.scale.set(1, 1, 1); yo.rotation.set(0, Math.PI, 0); yo.position.set(0, corre ? Math.abs(Math.sin(t * f)) * .08 : 0, 0); yo.piernaI.rotation.x = c; yo.piernaD.rotation.x = -c; yo.brazoI.rotation.x = corre ? .9 - c * .4 : 0; yo.brazoD.rotation.x = corre ? .9 + c * .4 : 0; yo.brazoI.rotation.z = yo.brazoD.rotation.z = 0;
    looping.visible = lp || ps; pesa.visible = ps; tren.visible = k === 2; tren.position.set(2.1, 0, -4 + te * 9);
    if (k === 2) yo.position.x = -1.7;
    if (lp) { const a = te * 3.1, r = 4.95; yo.rotation.order = 'YXZ'; yo.position.set((((a / 6.2832) % 1) - .5) * 1.6, 5 - Math.cos(a) * r, Math.sin(a) * r); yo.rotation.set(-a, 0, 0); }
    if (ps) { const h = Math.max(0, 9 - 4.9 * 2 * Math.max(0, te - .5) ** 2), y = h + .22, ap = Math.min(1, Math.max(.12, (y) / 1.9)); pesa.position.set(0, Math.max(.24, y), 0); yo.scale.set(1 + (1 - ap) * .9, ap, 1 + (1 - ap) * .9); pesa.rotation.y = 1.35; yo.rotation.y = 1.35; yo.brazoI.rotation.x = yo.brazoD.rotation.x = -2.7; if (ap < .2) { yo.brazoI.rotation.x = yo.brazoD.rotation.x = 0; yo.brazoI.rotation.z = -1.5; yo.brazoD.rotation.z = 1.5; } }
    if (k === 6) { const v = fr > .02; yo.rotation.set(v ? .38 : 0, Math.PI, 0); yo.piernaI.rotation.x = v ? -.5 : 0; yo.piernaD.rotation.x = v ? -.2 : 0; yo.brazoI.rotation.z = v ? -1.4 : 0; yo.brazoD.rotation.z = v ? 1.4 : 0; }
    if (k === 7) { yo.rotation.y = Math.PI; }
    chispas.forEach(o => { o.visible = k === 6 && fr > .05; const s = (t * 2.4 + o.a) % 1; o.position.set(o.b * .8 + o.b * s * 3, .1 + s * (1 - s) * 3 * o.c, .2 + s * 5 * fr); });
    ondas.forEach((o, i) => { o.visible = k === 3 || k === 1; const s = ((te * 1.1 + i / 7) % 1); o.scale.setScalar(.5 + s * 5); o.position.set(yo.position.x, 1, s * 5.2 * (k === 3 ? 1 : .7)); o.material.opacity = (1 - s) * .9; });
    estelas.forEach(o => { o.visible = !lp && !ps && fr > .15; o.position.z = ((o.f * 60 + t * 90 * fr) % 60) - 45; o.material.opacity = .5 * fr; });
    const s = Math.sin(t * 47) * .025 * fr * (vis ? 1 : 0), gol = ps && te > 1.45 && te < 1.9 ? Math.sin(t * 90) * .12 : 0;
    const C = [[[1.8 - p * 2, 2.8, 6.8], [0, 2, -5]], [[-3.4 + p, 2.4, -6.6], [0, 1.9, 0]], [[-.4, 4.6, 11], [.2, 2.5, -5]], [[3.4 - p * 1.5, 3, -7.4], [0, 2.1, 1.5]], [[27, 8, 6 - p * 6], [0, 8.4, 0]], [[14, 3, 5 - p * 3], [0, 3.4, 0]], [[-3.3, 2, -7 + p], [0, 1.9, 0]], [[Math.sin(te) * 1.5, 3.4, 8.2], [0, 2.3, -5]]][k];
    cam.position.set(C[0][0] + s, C[0][1] + s + gol, C[0][2]); cam.lookAt(...C[1]);
    const m = Math.round(1200 * Math.min(1, 1 - fr * fr)), a = k === 2 ? 'MADRID → BARCELONA' : k === 4 ? 'FUERZA: 2.400 g' : k === 5 ? 'PESO: 70 kg × 2.400' : k === 6 ? 'FRENADA: ' + m.toLocaleString('es-ES', { useGrouping: 'always' }) + ' m' : 'VELOCIDAD DEL SONIDO', b = k === 2 ? Math.round(25 * p) + ' min' : kmh.toLocaleString('es-ES', { useGrouping: 'always' }) + ' km/h', u = a + b; hud.visible = !ps || true;
    if (u !== prev) { prev = u; hx.clearRect(0, 0, 640, 150); hx.fillStyle = 'rgba(12,13,24,.82)'; hx.beginPath(); hx.roundRect(4, 4, 632, 142, 28); hx.fill(); hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillStyle = '#fff'; hx.font = '900 68px Inter, Arial'; hx.fillText(k === 5 ? '168.000 kg' : b, 320, 58); hx.font = '700 30px Inter, Arial'; hx.fillStyle = '#7fe3ff'; hx.fillText(a, 320, 116); ht.needsUpdate = true; }
  }
};
