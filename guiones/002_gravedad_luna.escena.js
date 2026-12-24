// ¿Y si Minecraft tuviera la gravedad de la Luna?
// Física del salto calculada tick a tick (v0=0.42, rozamiento 0.98, 20 ticks/s).
function salto(g) { const y = [0]; let v = .42, h = 0; do { h += v; y.push(Math.max(0, h)); v = (v - g) * .98; } while (h > 0); return y; }
const TIERRA = salto(.08), LUNA = salto(1.62 / 400);
const altura = (tabla, seg) => { const f = seg * 20, i = Math.floor(f); return i >= tabla.length - 1 ? 0 : tabla[i] + (tabla[i + 1] - tabla[i]) * (f - i); };
let yo, regla, cielo = {}, corazones = [], cerdos = [];
window.ESCENA = {
  crear({ THREE, scene, pixel, caja, bloques, muneco, rnd }) {
    const q = rnd(11), cesped = [], tierra = [], piedra = [], tronco = [], hojas = [];
    for (let x = -26; x <= 26; x++) for (let z = -34; z <= 12; z++) {
      const lejos = Math.max(0, Math.hypot(x, z) - 9), h = Math.round(lejos * .22 + Math.sin(x * .35) * Math.min(1.5, lejos * .2) + Math.cos(z * .3) * Math.min(1.5, lejos * .2));
      cesped.push([x, h - .5, z]); for (let y = h - 1; y > h - 4; y--) (h > 6 ? piedra : tierra).push([x, y - .5, z]);
    }
    for (const [x, z] of [[-6, -6], [7, -9], [-9, -13], [3, -15], [11, -4]]) {
      const l = Math.max(0, Math.hypot(x, z) - 9), b = Math.round(l * .22 + Math.sin(x * .35) * Math.min(1.5, l * .2) + Math.cos(z * .3) * Math.min(1.5, l * .2)), a = 4 + Math.floor(q() * 2);
      for (let y = 0; y < a; y++) tronco.push([x, b + y + .5, z]);
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let y = 0; y < 3; y++) if (Math.abs(i) + Math.abs(j) + y < 5 && q() > .06) hojas.push([x + i, b + a + y - .5, z + j]);
    }
    bloques(cesped, pixel(0x5fae3e, .16, 3)); bloques(tierra, pixel(0x7a5233, .14, 5)); bloques(piedra, pixel(0x808890, .1, 6)); bloques(tronco, pixel(0x5f4326, .16, 8)); bloques(hojas, pixel(0x3b8a34, .24, 9));
    yo = muneco(); yo.rotation.y = .35;
    regla = new THREE.Group(); scene.add(regla);
    for (let i = 0; i < 10; i++) caja(.5, .94, .5, pixel(i % 2 ? 0xfac83c : 0xf4f4f4, .05), -1.7, i + .5, 0, regla);
    const rojo = new THREE.MeshBasicMaterial({ color: 0xff3b4e, depthTest: false, transparent: true }), gris = new THREE.MeshBasicMaterial({ color: 0x33363f, depthTest: false, transparent: true });
    const forma = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    for (let i = 0; i < 10; i++) for (const lado of [0, 1]) { // medios corazones
      const g = new THREE.Group(); forma.forEach((f, y) => [...f].forEach((c, x) => { if (c === '1' && (lado ? x > 3 : x <= 3)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.033, .033), rojo); m.position.set((x - 3) * .032, -y * .032, 0); m.renderOrder = 9; g.add(m); } }));
      g.rojo = rojo; g.gris = gris; scene.add(g); corazones.push(g);
    }
    const rosa = pixel(0xf0a0a8, .07), osc = pixel(0xd07c88, .05);
    for (let i = 0; i < 5; i++) { const c = new THREE.Group(); caja(.8, .6, 1.2, rosa, 0, .65, 0, c); caja(.6, .6, .5, rosa, 0, .85, .8, c); caja(.3, .2, .1, osc, 0, .75, 1.08, c); for (const [a, b] of [[-.25, -.4], [.25, -.4], [-.25, .4], [.25, .4]]) caja(.22, .4, .22, rosa, a, .2, b, c); c.base = [-4.2 + i * 2.1, -3.2 - (i % 2) * 1.8]; c.rotation.y = i * 1.3; scene.add(c); cerdos.push(c); }
    cielo.dia = new THREE.Color(0x86bdf0); cielo.noche = new THREE.Color(0x0b0e1f); scene.background = cielo.dia.clone(); scene.fog = new THREE.Fog(0x86bdf0, 30, 70);
    const est = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 500; i++) { const a = q() * 6.28, b = q() * 1.4; v.push(150 * Math.cos(a) * Math.cos(b), 150 * Math.sin(b), 150 * Math.sin(a) * Math.cos(b)); }
    est.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); cielo.estrellas = new THREE.Points(est, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, fog: false, transparent: true })); scene.add(cielo.estrellas);
  },
  animar({ THREE, scene, cam, sol, amb }, { k, t, te, p, dur }) {
    const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const luna = k === 0 ? 1 : k === 1 ? 0 : k === 2 ? suave(te / 1.2) : 1;
    scene.background.lerpColors(cielo.dia, cielo.noche, luna); scene.fog.color.copy(scene.background); cielo.estrellas.material.opacity = luna; sol.intensity = 2.6 - luna * .5; amb.intensity = 1.5 - luna * .7;
    let y = 0, vida = 20; const cicloL = (LUNA.length - 1) / 20, cicloT = (TIERRA.length - 1) / 20;
    if (k === 0) y = altura(LUNA, te + .5);
    if (k === 1) y = altura(TIERRA, te % (cicloT + .35));
    if (k === 3) y = altura(LUNA, te * cicloL / 2 / dur);                    // sube hasta el punto más alto
    if (k === 4) y = altura(LUNA, cicloL / 2 + p * cicloL * .22);
    if (k === 5) { const c = altura(LUNA, cicloL * .72 + te * 2.2); y = c; if (cicloL * .72 + te * 2.2 >= cicloL) vida = 13; }
    if (k >= 6) { vida = 13; y = altura(LUNA, (te + (k === 7 ? .4 : 0)) % cicloL); }
    yo.position.set(0, y, 0); const aire = y > .02;
    const bal = aire ? .5 + Math.sin(t * 4) * .35 : 0; yo.brazoI.rotation.z = -bal * 1.6; yo.brazoD.rotation.z = bal * 1.6; yo.piernaI.rotation.x = bal * .8; yo.piernaD.rotation.x = -bal * .8;
    yo.rotation.y = .35 + (k === 0 || k >= 6 ? Math.sin(t * .7) * .5 : 0);
    regla.visible = k === 1 || k === 3 || k === 4; regla.children.forEach((b, i) => b.visible = k === 1 ? i < 1 : i < Math.ceil(y + .2));
    cerdos.forEach((c, i) => { const cl = cicloL * (.75 + i * .06), h = k >= 6 || k === 0 ? altura(LUNA, (t * 1.3 + i * 1.7) % cl) * .55 : 0; c.position.set(c.base[0], h, c.base[1]); c.rotation.x = h ? Math.sin(t * 1.5 + i) * .5 : 0; });
    // cámara: el sujeto queda en la mitad inferior; arriba van los textos
    const lejos = k === 1 ? 6.5 : k === 3 ? 7 + p * 9 : k === 4 ? 9 : k === 2 ? 8 : k === 5 ? 9 : 14, mira = k === 3 ? Math.max(2.1, y + .4) : k === 4 ? y + 1.7 : k === 5 ? Math.max(2.1, y + .9) : k === 1 || k === 2 ? 2.1 : Math.max(5, y + .3);
    const giro = .15 + Math.sin(t * .35) * .22; cam.position.set(Math.sin(giro) * lejos, mira + (k === 4 ? 2.5 : 1.2), Math.cos(giro) * lejos);
    if (k === 5 && vida === 13 && te < 2.4) cam.position.x += Math.sin(t * 70) * .06;
    cam.lookAt(0, mira, 0); cam.updateMatrixWorld();
    corazones.forEach((g, i) => { g.visible = k === 5; if (!g.visible) return; g.position.set((Math.floor(i / 2) - 4.5) * .245, -1.3, -5).applyMatrix4(cam.matrixWorld); g.quaternion.copy(cam.quaternion); g.children.forEach(m => m.material = i < vida ? g.rojo : g.gris); });
  }
};
