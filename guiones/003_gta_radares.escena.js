// Ciudad nocturna de neón propia. El coche está fijo en z=0 y la ciudad se desplaza (bucle de 120 m).
const L = 120, VEL = [100, 70, 100, 105, 0, 200, 200, 120];           // km/h por escena
const PUNTOS = [12, 12, 6, 0, 0, 0, 0, 0], EUROS = [0, 100, 600, 1200, 1200, 1200, 1200, 1200];
let calle = [], coche, ruedas = [], radares = [], flash, hud, hx, ht, prev = '', luces = [], poli;
window.ESCENA = {
  crear({ THREE, scene, cam, sol, amb, caja, rnd }) {
    const q = rnd(21), mat = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: e }), bas = c => new THREE.MeshBasicMaterial({ color: c });
    scene.background = new THREE.Color(0x2a1645); scene.fog = new THREE.Fog(0x5a2560, 35, 115); sol.intensity = 2.2; sol.color.set(0xff9ad0); amb.intensity = 3; amb.color.set(0x9ab4ff); amb.groundColor.set(0x5a2a55);
    const cielo = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshBasicMaterial({ color: 0xff7a5c, fog: false })); cielo.position.set(0, 13, -170); scene.add(cielo);
    caja(16, .1, 400, mat(0x2b2d38), 0, -.05, 0).castShadow = false; for (const s of [-1, 1]) { caja(7, .3, 400, mat(0x565a6b), s * 11.5, .1, 0).castShadow = false; }
    const mover = (o, z) => { o.z0 = z; scene.add(o); calle.push(o); };
    for (let z = 0; z < L; z += 6) { const m = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, 2.6), bas(0xf5e6a0)); m.position.y = .02; mover(m, z); }
    const neon = [0xff3fa4, 0x2de2e6, 0xffc83d, 0x9d5cff], ven = [bas(0xffd98a), bas(0x7fd8ff), bas(0x3a3560)];
    for (const s of [-1, 1]) for (let z = 0; z < L; z += 12) {
      const g = new THREE.Group(), h = 8 + q() * 18, w = 8, prof = 10; caja(w, h, prof, mat([0x3b3566, 0x51386e, 0x2f4470, 0x6a3a62][Math.floor(q() * 4)]), s * 19, h / 2, 0, g);
      const n = []; for (let y = 2.5; y < h - 1; y += 2) for (let k = -3; k <= 3; k += 2) n.push([y, k]);
      ven.forEach((m, vi) => { const l = n.filter(() => q() < .4); if (!l.length) return; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, 1, 1.1), m, l.length), M = new THREE.Matrix4(); l.forEach(([y, k], i) => im.setMatrixAt(i, M.makeTranslation(s * (19 - w / 2 - .03 - vi * .01), y, k))); im.frustumCulled = false; g.add(im); });
      const c = bas(neon[Math.floor(q() * 4)]), t = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, prof), c); t.position.set(s * 14.9, h, 0); g.add(t);
      if (q() > .4) { const k = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.4, 1.2), c); k.position.set(s * 14.6, 4.5, 3); g.add(k); }
      mover(g, z);
      const p = new THREE.Group(), tr = mat(0x6b4a34), ho = mat(0x2f9a62); caja(.35, 6, .35, tr, s * 9.3, 3, 0, p); for (let i = 0; i < 6; i++) { const f = caja(2.6, .14, .6, ho, 0, 0, 0, p); f.geometry = f.geometry.clone().translate(1.2, 0, 0); f.position.set(s * 9.3, 6, 0); f.rotation.set(0, i * 1.047, -.35, 'YXZ'); } mover(p, z + 6);
    }
    const hacer = (color, techo) => { const g = new THREE.Group(), p = mat(color, techo ? 0 : 0x300812), v = mat(0x10131f), n = mat(0x0c0c10);
      caja(2, .55, 4.5, p, 0, .62, 0, g); caja(1.7, .5, 2, v, 0, 1.12, .25, g); caja(1.6, .1, 1.7, p, 0, 1.4, .25, g); caja(1.9, .12, .4, p, 0, 1.12, 2.1, g);
      for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.45, .16, .05), bas(0xfff6cf)); f.position.set(s * .7, .68, -2.27); g.add(f); const r = new THREE.Mesh(new THREE.BoxGeometry(.55, .14, .05), bas(0xff2038)); r.position.set(s * .65, .72, 2.27); g.add(r);
        for (const z of [-1.4, 1.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .28, 14), n); w.rotation.z = Math.PI / 2; w.position.set(s * .95, .38, z); g.add(w); } }
      scene.add(g); return g; };
    coche = hacer(0xff3d6e); poli = [hacer(0x20283f, 1), hacer(0x20283f, 1)]; poli.forEach(p => { const a = new THREE.Mesh(new THREE.BoxGeometry(.6, .18, .3), bas(0x2a6bff)), b = new THREE.Mesh(new THREE.BoxGeometry(.6, .18, .3), bas(0xff2a3a)); a.position.set(-.35, 1.55, .25); b.position.set(.35, 1.55, .25); p.add(a, b); p.sir = [a, b]; });
    const r = new THREE.Group(); caja(.22, 3, .22, mat(0xb8bcc8), 6.6, 1.5, 0, r); caja(1, 1.3, .8, mat(0xe8eaf0), 6.6, 3.4, 0, r); const o = new THREE.Mesh(new THREE.BoxGeometry(.6, .4, .06), bas(0x111111)); o.position.set(6.6, 3.6, .43); r.add(o);
    const sg = new THREE.Mesh(new THREE.CircleGeometry(.95, 28), bas(0xe0202e)), sb = new THREE.Mesh(new THREE.CircleGeometry(.72, 28), bas(0xffffff)); const tc = document.createElement('canvas'); tc.width = tc.height = 128; const tx = tc.getContext('2d'); tx.fillStyle = '#fff'; tx.fillRect(0, 0, 128, 128); tx.fillStyle = '#111'; tx.font = 'bold 88px Arial'; tx.textAlign = 'center'; tx.textBaseline = 'middle'; tx.fillText('50', 64, 70); sb.material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tc) }); sg.position.set(6.6, 5.2, .1); sb.position.set(6.6, 5.2, .13); r.add(sg, sb); scene.add(r); radares.push(r);
    flash = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, fog: false })); flash.position.z = -1; flash.renderOrder = 8; cam.add(flash); scene.add(cam);
    const hc = document.createElement('canvas'); hc.width = 640; hc.height = 250; hx = hc.getContext('2d'); ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
    hud = new THREE.Mesh(new THREE.PlaneGeometry(.42, .164), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthTest: false, fog: false })); hud.position.set(0, .125, -1); hud.renderOrder = 9; cam.add(hud);
  },
  animar({ cam }, { k, t, te, p, dur }) {
    const v = k === 4 ? Math.max(0, 105 * (1 - te / 1.6)) : k === 5 ? 105 + 95 * Math.min(1, te / 1.4) : VEL[k];
    // distancia: aproximada e ininterrumpida, suficiente para el movimiento visual
    const d = (k === 4 ? 105 / 3.6 * (Math.min(te, 1.6) - Math.min(te, 1.6) ** 2 / 3.2) : te * v / 3.6) + k * 37;
    calle.forEach(o => { let z = (o.z0 + d) % L; if (z > 24) z -= L; o.position.z = z; });
    const golpe = k >= 1 && k <= 3 ? dur * .5 : k === 0 ? dur * .75 : -9, rz = (te - golpe) * v / 3.6 - 5;   // el radar pasa y salta el flash
    radares[0].visible = k <= 3; radares[0].position.z = rz; flash.material.opacity = te >= golpe && golpe > 0 ? Math.max(0, .9 - (te - golpe) * 4) : 0;
    coche.position.set(k === 5 || k === 7 ? Math.sin(te * 1.7) * 1.8 : 1.6, Math.sin(t * 31) * .012, 0); coche.rotation.y = k === 5 || k === 7 ? -Math.cos(te * 1.7) * .1 : 0;
    poli.forEach((c, i) => { c.visible = k >= 5; c.position.set(i ? 4.2 : -3.2, 0, (k === 6 ? 5.5 : 8.5) + Math.sin(t * 1.3 + i * 2) + (k === 5 ? Math.max(0, 14 - te * 6) : 0)); const on = Math.floor(t * 7 + i) % 2; c.sir[0].visible = !!on; c.sir[1].visible = !on; });
    const x = coche.position.x; const s = Math.sin(t * 38) * (v > 150 ? .035 : .01);
    const C = [[[x + 2 - p * 2, 3.6, 12 - p], [x, 2.7, -4]], [[-6.5 + p, 2.6, 10], [x + .5, 2.5, 0]], [[x + .5, 6.5, 11.5], [x, 2.4, -3]], [[-5.5 + p * 2, 1.7, -10.5], [x, 2.6, 0]], [[-6 + p * 3, 3, -10], [x, 2.6, 0]], [[x * .6, 3, 11 - p], [x, 2.9, -4]], [[-5 + p * 4, 3, -12], [x - .4, 3, 2]], [[x * .5 + Math.sin(te) * 2, 4.2, 12.5], [x, 2.9, -4]]][k];
    cam.position.set(C[0][0] + s, C[0][1] + s, C[0][2]); cam.lookAt(...C[1]); cam.fov = 50 + (v > 150 ? 12 : 0); cam.updateProjectionMatrix(); hud.scale.setScalar(Math.tan(cam.fov / 2 * Math.PI / 180) / Math.tan(25 * Math.PI / 180));
    const hecho = !(k <= 3) || te >= golpe, pts = k === 0 ? 12 : hecho ? PUNTOS[k] : PUNTOS[k - 1], eu = k === 0 ? 0 : hecho ? EUROS[k] : EUROS[k - 1], txt = [Math.round(v), pts, eu].join();
    if (txt !== prev) { prev = txt; hx.clearRect(0, 0, 640, 250); hx.fillStyle = 'rgba(12,13,24,.82)'; hx.beginPath(); hx.roundRect(4, 4, 632, 242, 28); hx.fill(); hx.textBaseline = 'middle';
      hx.fillStyle = v > 110 ? '#ff4a5e' : '#fff'; hx.font = '900 88px Inter, Arial'; hx.textAlign = 'left'; hx.fillText(Math.round(v), 34, 84); const w = hx.measureText(Math.round(v)).width; hx.font = '700 32px Inter, Arial'; hx.fillStyle = '#b9bfd6'; hx.fillText('km/h', 48 + w, 104); hx.textAlign = 'right'; hx.fillStyle = '#fac83c'; hx.font = '900 60px Inter, Arial'; hx.fillText(eu.toLocaleString('es-ES', { useGrouping: 'always' }) + ' €', 606, 84);
      for (let i = 0; i < 12; i++) { hx.fillStyle = i < pts ? '#3ddc84' : '#3a3d52'; hx.fillRect(34 + i * 48, 166, 40, 26); } hx.textAlign = 'left'; hx.font = '700 30px Inter, Arial'; hx.fillStyle = '#b9bfd6'; hx.fillText('PUNTOS DEL CARNET: ' + pts, 34, 218); ht.needsUpdate = true; }
  }
};
