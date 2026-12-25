// Tablero de 10x20 m con cubos de hormigón de 1 m. Caídas con gravedad real (9,81 m/s²).
const G = 9.81, F = { I: [[0,0],[1,0],[2,0],[3,0]], O: [[0,0],[1,0],[0,1],[1,1]], T: [[0,0],[1,0],[2,0],[1,1]], L: [[0,0],[1,0],[2,0],[2,1]], S: [[0,0],[1,0],[1,1],[2,1]], J: [[0,0],[0,1],[1,0],[2,0]] };
const COL = { I: 0x35c9d8, O: 0xf2c230, T: 0xa45be0, L: 0xf08a2c, S: 0x55c04f, J: 0x4668e0 };
let mats = {}, piezas = [], fondo, relleno = [], linea = [], yo, polvo = [], coches = [], cubo, S0;
window.ESCENA = {
  crear({ THREE, scene, sol, amb, pixel, caja, muneco, rnd }) {
    const q = rnd(5); scene.background = new THREE.Color(0xf3b27a); scene.fog = new THREE.Fog(0xf3b27a, 50, 130); sol.color.set(0xffe0b0); sol.position.set(-16, 30, 22); amb.intensity = 1.35;
    const suelo = caja(200, 1, 200, pixel(0xb98d62, .07, 4), 0, -.5, 0); suelo.material.map.wrapS = suelo.material.map.wrapT = THREE.RepeatWrapping; suelo.material.map.repeat.set(40, 40); suelo.castShadow = false; caja(14, .3, 6, pixel(0x8b8f98, .06), 0, .02, 0).castShadow = false;
    for (let i = 0; i < 16; i++) { const h = 8 + q() * 22; caja(6 + q() * 5, h, 6, pixel([0xc98a68, 0xb87a6c, 0xd6a27a][i % 3], .05, i + 2), -60 + i * 8, h / 2, -45 - q() * 15); }
    const acero = pixel(0x4a4f5c, .08); for (const s of [-1, 1]) caja(.5, 21, .8, acero, s * 5.35, 10.5, 0); caja(11.2, .4, .8, acero, 0, .2, -.9);
    for (const n in COL) mats[n] = pixel(COL[n], .16, 9);
    const bloque = (m, padre, x, y) => { const g = caja(.96, .96, .96, m, x, y, 0, padre); return g; };
    const pieza = n => { const g = new THREE.Group(); F[n].forEach(([x, y]) => bloque(mats[n], g, x + .5, y + .5)); scene.add(g); return g; };
    S0 = [['O', -4, 0], ['T', -1, 0], ['I', 1, 2], ['L', 2, 0], ['S', -3, 2], ['J', 0, 4]].map(([n, x, y], i) => { const g = pieza(n); g.x = x; g.y = y; g.t0 = i * .55; return g; });
    cubo = new THREE.Group(); bloque(pixel(0xa8a8a4, .14, 12), cubo, 0, .5); scene.add(cubo);
    piezas = ['T', 'I', 'J'].map(pieza);
    const nom = Object.keys(COL); for (let y = 0; y < 20; y++) for (let x = 0; x < 10; x++) { const b = bloque(mats[nom[Math.floor(((x + Math.floor(y / 2) * 3) % 10) / 2 + (y % 4 > 1 ? 2 : 0)) % 6]], scene, x - 4.5, y + .5); b.fx = x; b.fy = y; relleno.push(b); }
    yo = muneco(0x2f6bff); yo.casco = caja(.56, .2, .56, pixel(0xffd23c, .04), 0, .5, 0, yo.cabeza);
    for (let i = 0; i < 6; i++) { const c = new THREE.Group(), m = pixel([0xe84855, 0x3a86ff, 0xf4f4f4, 0x2ec4b6, 0xffbe0b, 0x8338ec][i], .04); caja(1.8, .6, 4.1, m, 0, .65, 0, c); caja(1.6, .55, 2.1, pixel(0x20242e, .05), 0, 1.2, -.1, c); for (const a of [-1, 1]) for (const z of [-1.3, 1.3]) caja(.25, .6, .6, pixel(0x101014, .05), a * .85, .3, z, c); scene.add(c); c.rotation.y = Math.PI / 2; coches.push(c); }
    for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .5), new THREE.MeshLambertMaterial({ color: 0xd9bd98, transparent: true })); m.a = q() * 6.28; m.v = 2 + q() * 5; m.u = 1 + q() * 3; scene.add(m); polvo.push(m); }
  },
  animar({ cam }, { k, t, te, p, dur }) {
    const cae = (h, s) => Math.max(0, h - .5 * G * Math.max(0, s) ** 2), dura = h => Math.sqrt(2 * h / G); let golpe = -1, gx = 0, gy = 0;
    const impacto = (s, x, y) => { if (s >= 0 && (golpe < 0 || s < golpe)) { golpe = s; gx = x; gy = y; } };
    S0.forEach(g => { g.visible = k === 0 || k === 7; if (!g.visible) return; const s = te + (k === 0 ? 1.9 : 9) - g.t0, h = 20 - g.y; g.position.set(g.x, g.y + cae(h, s), 0); if (k === 0) impacto(s - dura(h), g.x + 1.5, g.y); });
    cubo.visible = k === 1; cubo.position.set(0, cae(7, te - .2), 0); if (k === 1) impacto(te - .2 - dura(7), 0, 0);
    piezas.forEach((g, i) => { g.visible = (k === 2 && i === 0) || (k === 3 && i === 1) || (k === 7 && i === 2); g.rotation.set(0, 0, 0); });
    if (k === 2) { piezas[0].position.set(-4.6, cae(9, te), 0); impacto(te - dura(9), -3, 0); }
    if (k === 3) { const s = te % (dur / 2 + .01), l = Math.min(s * .5, 1.02); piezas[1].position.set(-2, cae(20, s - .5), 0); impacto(s - .5 - dura(20), 0, 0); }
    if (k === 7) { piezas[2].position.set(-1.5 , 11.5 + Math.sin(te * 2) * .5, 0); }
    coches.forEach((c, i) => { c.visible = k === 2 && te > dur * .5 + i * .2; c.position.set(2.2, i * 1.5 + cae(3, te - dur * .5 - i * .2), 0); });
    relleno.forEach(b => { let y = b.fy + .5, v = false, x = b.fx - 4.5, r = 0, z = 0;
      if (k === 4) { v = b.fy < 5 && !(b.fy > 0 && (b.fx * 7 + b.fy * 5) % 9 === 0); const c = dur * .55; if (b.fy === 0 && te > c) v = false; else if (te > c + .25) y -= Math.min(1, .5 * G * (te - c - .25) ** 2); if (b.fy === 0 && te > c - .5 && Math.floor(te * 12) % 2) v = false; if (te > c + .25 + dura(1)) impacto(te - c - .25 - dura(1), 0, 0); }
      if (k === 5) { const s = te * 1.25 - b.fy * .11, h = 24; v = s > 0; y += cae(h, s); }
      if (k === 6) { v = true; const s = Math.max(0, te - .7 - (19 - b.fy) * .025), a = Math.min(1.5708, .5 * .9 * s * s); y = (b.fy + .5) * Math.cos(a) + .2 * Math.sin(a); z = (b.fy + .5) * Math.sin(a); y = Math.max(.5, y); r = a; if (a >= 1.57) impacto(te - 2.6, 0, 0); }
      b.visible = v; b.position.set(x, y, z); b.rotation.x = r; });
    yo.visible = true; let px = 3.6, pz = 3.4, py = 0; if (k === 1) { px = 1.7; pz = .6; } if (k === 2) { px = -1; pz = 3; } if (k === 3) { px = 3.6; pz = 2.4; } if (k === 6) { px = .6; pz = Math.min(22.8, 11 + Math.max(0, te - .3) * 5.4); } if (k === 7) { px = 0; pz = 3; } if (k === 5) { px = 3; pz = 5; } if (k === 0) { px = 0; pz = 4; }
    const corre = k === 6 && te > .5, salto = golpe >= 0 && golpe < .35 ? Math.sin(golpe / .35 * 3.14) * .35 : 0; yo.position.set(px, py + salto, pz); yo.rotation.y = corre ? 0 : k === 6 || k === 7 || k === 0 ? Math.PI : -.5; const c = corre ? Math.sin(t * 16) : Math.sin(t * 3) * .1; yo.piernaI.rotation.x = c; yo.piernaD.rotation.x = -c; yo.brazoI.rotation.x = k === 6 ? -2.8 + c * .3 : -c; yo.brazoD.rotation.x = k === 6 ? -2.8 - c * .3 : c;
    polvo.forEach(m => { const s = golpe; m.visible = s >= 0 && s < 1.1; if (!m.visible) return; m.position.set(gx + Math.cos(m.a) * (1 + m.v * s), gy + .2 + m.u * s * (1 - s * .6), Math.sin(m.a) * (1 + m.v * s)); m.scale.setScalar((.5 + s * 1.4) * (k === 1 ? .35 : 1)); m.rotation.set(s * 3, m.a, 0); m.material.opacity = Math.max(0, .85 - s * .8); });
    const sa = golpe >= 0 && golpe < .5 ? (0.5 - golpe) * .5 * Math.sin(t * 90) : 0;
    const C = [[[3 - p * 2, 5, 23], [0, 7.5, 0]], [[-2.2 + p, 1.7, 7], [.5, 1.9, 0]], [[-3 + p * 3, 5, 23], [-.2, 5.6, 0]], [[6 - p * 2, 2.2, 21], [0, 8.8, 0]], [[-3 + p * 5, 5.5, 22], [0, 5, 0]], [[-10 + p * 14, 9, 35 + p * 3], [0, 13, 0]], [[2, 10, 46], [0, 6, 4]], [[Math.sin(te) * 2, 2.2, 21], [0, 8.6, 0]]][k];
    cam.position.set(C[0][0], C[0][1] + sa, C[0][2]); cam.lookAt(C[1][0], C[1][1] + sa, C[1][2]);
  }
};
