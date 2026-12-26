// Viaje lateral: el muñeco avanza hacia +x y el mundo cambia de bioma en cada escena. Contador de kilómetros.
const KM = [[0, 40], [40, 9000], [9000, 19000], [19000, 31000], [31000, 42000], [42000, 59990], [59990, 60000], [60000, 60000]];
const BIOMA = [0, 1, 0, 2, 3, 4, 2, 2];   // pradera, desierto, pradera, nieve, bosque oscuro, sabana, nieve
const CIELO = [0x86bdf0, 0xf5cf8e, 0x0a0f22, 0xbfdcf2, 0x0b0e1f, 0xf29a5c, 0x9fc8ea, 0x9fc8ea];
let yo, mundos = [], monstruos = [], pared, hx, ht, hud, prev = '', planetas = [], globo, estrellas, sudor = [], S = 28;
window.ESCENA = {
  crear({ THREE, scene, cam, pixel, bloques, caja, muneco, rnd }) {
    const def = [[0x5fae3e, 0x7a5233, 0x5f4326, 0x3b8a34], [0xe6cf8d, 0xcdb06c, 0x3f8a3a, 0x3f8a3a], [0xf2f7fb, 0x8b929c, 0x4b3524, 0x2f6b52], [0x35612f, 0x5b4028, 0x33241a, 0x1f4a24], [0xb3a144, 0x8a6236, 0x7a5a48, 0x7f9a33]];
    def.forEach((c, b) => { const q = rnd(40 + b), g = new THREE.Group(), a = [], d = [], tr = [], ho = [];
      for (let x = 0; x < S; x++) for (let z = -20; z <= 6; z++) { const f = Math.max(0, -z - 4), h = Math.round((Math.sin(x / S * 6.283 + b) + 1) * f * .12 + f * .22); a.push([x, h - .5, z]); d.push([x, h - 1.5, z]); d.push([x, h - 2.5, z]); if (z === 6) for (let y = 4; y < 12; y++) d.push([x, -y + .5, z]); }
      for (let i = 0; i < (b === 3 ? 13 : 7); i++) { const x = Math.floor(i * S / (b === 3 ? 13 : 7) + q() * 2) % S, z = -4 - Math.floor(q() * 9), f = Math.max(0, -z - 4), h = Math.round((Math.sin(x / S * 6.283 + b) + 1) * f * .12 + f * .22);
        if (b === 1) { const n = 2 + Math.floor(q() * 3); for (let y = 0; y < n; y++) tr.push([x, h + y + .5, z]); if (n > 2) { tr.push([x + 1, h + 1.5, z]); tr.push([x + 1, h + 2.5, z]); } continue; }
        const n = b === 2 ? 3 : 4 + Math.floor(q() * 2); for (let y = 0; y < n; y++) tr.push([x, h + y + .5, z]);
        const capas = b === 2 ? [2, 2, 1, 1, 0] : b === 4 ? [2, 2] : [2, 2, 1]; capas.forEach((r, y) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) < 2 * r || r === 0 || q() > .6) ho.push([x + i, h + n + y - .5, z + j]); }); }
      const m = [a, d, tr, ho].map((l, i) => l.length ? bloques(l, pixel(c[i], [.14, .13, .15, .22][i], 3 + i)) : null).filter(Boolean);
      [0, 1, 2].forEach(k => { const s = new THREE.Group(); m.forEach(o => { const n = k ? o.clone() : o; n.frustumCulled = false; s.add(n); }); s.k = k; g.add(s); }); scene.add(g); mundos.push(g); });
    yo = muneco(0xf28c28, 0x39424e); const mo = caja(.42, .5, .2, pixel(0x9a5a2c, .1), 0, 1.05, -.24, yo);
    [0x4f9a4a, 0x4f9a4a, 0x3f7f86].forEach((c, i) => { const z = muneco(i === 2 ? 0x46505a : 0x6b4a3a, 0x3a3f36, c, c); z.d = 2.6 + i * 1.5; monstruos.push(z); });
    pared = new THREE.Group(); const pm = new THREE.MeshBasicMaterial({ color: 0x35b6ff, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), pm); pl.rotation.y = Math.PI / 2; pared.add(pl);
    pared.rayas = []; for (let i = 0; i < 34; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.05, .16, 60), new THREE.MeshBasicMaterial({ color: 0xa6e6ff, transparent: true, opacity: .6 })); pared.add(r); pared.rayas.push(r); } scene.add(pared);
    // planetas de bloques para comparar superficies
    globo = new THREE.Group(); const az = pixel(0x2f74d0, .1, 5), ve = pixel(0x4fae4a, .14, 6), bl = pixel(0xf4f8fb, .05, 7), R = 4, li = [[], [], []];
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) { const l = Math.hypot(x, y, z); if (l > R + .3 || l < R - 1) continue; const n = Math.sin(x * 1.1 + 1) + Math.cos(y * .9) + Math.sin(z * 1.2 + y * .5); li[Math.abs(y) >= R - .5 ? 2 : n > .55 ? 1 : 0].push([x, y, z]); }
    const base = li.map((l, i) => bloques(l, [az, ve, bl][i])); for (let i = 0; i < 7; i++) { const g = new THREE.Group(); base.forEach(o => g.add(i ? o.clone() : o)); g.scale.setScalar(.2); globo.add(g); planetas.push(g); } scene.add(globo);
    const q = rnd(9), v = []; for (let i = 0; i < 400; i++) v.push((q() - .5) * 160, q() * 90 - 15, -70); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); estrellas = new THREE.Points(e, new THREE.PointsMaterial({ color: 0xffffff, size: .5, fog: false })); scene.add(estrellas);
    scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0xffffff, 26, 60);
    const hc = document.createElement('canvas'); hc.width = 640; hc.height = 190; hx = hc.getContext('2d'); ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
    hud = new THREE.Mesh(new THREE.PlaneGeometry(.42, .1247), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthTest: false, fog: false })); hud.position.set(0, .15, -1); hud.renderOrder = 9; cam.add(hud); scene.add(cam);
  },
  animar({ scene, cam, sol, amb }, { k, t, te, p, dur }) {
    const noche = k === 4 || k === 2, vel = [4.3, 4.3, 0, 4.3, 4.6, 6.6, 0, 0][k];
    let av = vel * te; if (k === 6) av = Math.min(te, dur * .45) * 4.3;
    scene.background.set(CIELO[k]); scene.fog.color.copy(scene.background); estrellas.visible = noche; sol.intensity = noche ? 1.5 : 2.5; sol.color.set(noche ? 0x9db8ff : 0xffffff); amb.intensity = noche ? 2.3 : 1.5;
    if (k === 2) { sol.intensity = 2.4; amb.intensity = 1.6; sol.color.set(0xffffff); }
    mundos.forEach((g, i) => { g.visible = i === BIOMA[k] && k !== 2; const d = ((av % S) + S) % S; g.children.forEach(s => s.position.x = (s.k - 1) * S - S / 2 - d); });
    const anda = vel > 0 || (k === 6 && te < dur * .45), f = vel > 5 ? 13 : 8.5, c = anda ? Math.sin(t * f) * (vel > 5 ? 1 : .7) : 0;
    yo.visible = k !== 2; yo.rotation.y = k === 7 ? Math.PI / 2 + Math.min(1, te * 1.4) * -1.45 : Math.PI / 2; yo.rotation.z = vel > 5 ? -.12 : 0; yo.position.set(0, anda ? Math.abs(Math.sin(t * f)) * .06 : 0, 1.5);
    yo.piernaI.rotation.x = c; yo.piernaD.rotation.x = -c; yo.brazoI.rotation.x = -c; yo.brazoD.rotation.x = c; yo.brazoI.rotation.z = yo.brazoD.rotation.z = 0;
    if (k === 6 && te > dur * .45) { yo.brazoI.rotation.x = -1.5 + Math.sin(t * 14) * .22; yo.brazoD.rotation.x = -1.5 - Math.sin(t * 14) * .22; } if (k === 7) yo.brazoD.rotation.z = 2.5 + Math.sin(t * 9) * .3;
    monstruos.forEach((m, i) => { m.visible = k === 4; m.position.set(-m.d - 1.6 + te * .35, 0, 1.2 + i * .7 - .6); m.rotation.y = Math.PI / 2; const a = Math.sin(t * 6 + i); m.piernaI.rotation.x = a * .6; m.piernaD.rotation.x = -a * .6; m.brazoI.rotation.x = m.brazoD.rotation.x = -1.5 + a * .1; });
    pared.visible = k >= 6; pared.position.set(k === 6 ? 1.05 + Math.max(0, dur * .45 - te) * 4.3 : 1.05, 0, 0); pared.rayas.forEach((r, i) => r.position.set(0, ((i * 1.2 + t * 1.6) % 40) - 12, 0));
    globo.visible = k === 2; if (globo.visible) { const pos = [[0, 0], [-1.7, 0], [1.7, 0], [-.85, 1.6], [.85, 1.6], [-.85, -1.6], [.85, -1.6]]; planetas.forEach((g, i) => { const a = Math.min(1, Math.max(0, (te - (i ? dur * .42 + i * .16 : 0)) * 4)); g.visible = a > 0; g.scale.setScalar((i ? .17 : .17 + .22 * (1 - Math.min(1, Math.max(0, te - dur * .3) * 2.5))) * a); g.position.set(pos[i][0], 1.1 + pos[i][1], 0); g.rotation.set(.25, t * .8 + i, 0); }); }
    const C = [[[1.5 - p, 3, 11.5], [.4, 2.5, 0]], [[3 - p * 2, 3.4, 13], [0, 3, 0]], [[0, 2, 11], [0, 2, 0]], [[-1 + p * 2, 2.6, 10], [.2, 2.3, 0]], [[-.5, 2.8, 12.5], [-1.2, 2.6, 0]], [[1.6, 2.2, 9.5], [.2, 2.1, 0]], [[-3.6, 2.7, 11], [.4, 2.6, 0]], [[-1.4 + p * .6, 2.3, 9], [.1, 2.1, 0]]][k];
    cam.position.set(...C[0]); cam.lookAt(...C[1]);
    const km = Math.round(KM[k][0] + (KM[k][1] - KM[k][0]) * (k === 6 ? Math.min(1, p / .45) : p)); hud.visible = k !== 2;
    if (km !== prev) { prev = km; hx.clearRect(0, 0, 640, 190); hx.fillStyle = 'rgba(12,13,24,.82)'; hx.beginPath(); hx.roundRect(4, 4, 632, 182, 28); hx.fill(); hx.textBaseline = 'middle'; hx.fillStyle = '#fff'; hx.font = '900 76px Inter, Arial'; hx.textAlign = 'left'; hx.fillText(km.toLocaleString('es-ES', { useGrouping: 'always' }) + ' km', 34, 70);
      hx.fillStyle = '#3a3d52'; hx.fillRect(34, 132, 572, 24); hx.fillStyle = '#3ddc84'; hx.fillRect(34, 132, 572 * km / 60000, 24); ht.needsUpdate = true; }
  }
};
