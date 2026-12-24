// Motor 3D de Caos Hipotético: escenas de estilo videojuego (bloques) renderizadas en Chromium.
// Uso: node kit/motor3d.js guiones/NNN.escena.js tiempos.json carpeta_salida
// tiempos.json = {T, tm:[[ini,fin],...]} (lo genera kit/montar3d.py)
// La escena exporta en window.ESCENA: { crear(ctx), animar(ctx, s) } con s={k,t,te,p,dur}
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const [,, escena, tiempos, out] = process.argv;
const { T, tm } = JSON.parse(fs.readFileSync(tiempos));
const FPS = 30, N = Math.floor(T * FPS), OBREROS = 4;
const html = `<body style="margin:0"><canvas id=c width=720 height=1280></canvas>
<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>
<script type="module">
import * as THREE from 'three';
const r = new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});
r.setSize(720,1280,false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50,720/1280,.1,400);
const sol = new THREE.DirectionalLight(0xffffff,2.6); sol.position.set(18,34,14); sol.castShadow = true;
sol.shadow.mapSize.set(2048,2048); Object.assign(sol.shadow.camera,{left:-26,right:26,top:26,bottom:-26,far:110}); scene.add(sol);
const amb = new THREE.HemisphereLight(0xcfe6ff,0x6b5a45,1.5); scene.add(amb);
// textura pixelada propia (16x16), generada con semilla: nada copiado de ningún juego
function rnd(s){return ()=>(s=Math.imul(s^s>>>15,1|s),s^=s+Math.imul(s^s>>>7,61|s),((s^s>>>14)>>>0)/4294967296)}
function pixel(hex,ruido=.13,semilla=7){const k=document.createElement('canvas');k.width=k.height=16;const x=k.getContext('2d'),q=rnd(semilla),col=new THREE.Color(hex);
 for(let i=0;i<256;i++){const f=1-ruido+q()*ruido*2;x.fillStyle='rgb('+[col.r,col.g,col.b].map(v=>Math.min(255,Math.round(Math.pow(v,1/2.2)*255*f))).join()+')';x.fillRect(i%16,i>>4,1,1)}
 const t=new THREE.CanvasTexture(k);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t})}
function caja(w,h,d,m,x=0,y=0,z=0,padre=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;padre.add(o);return o}
// lista=[[x,y,z],...] de bloques 1x1x1 centrados
function bloques(lista,m){const i=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),m,lista.length),M=new THREE.Matrix4();lista.forEach((p,n)=>i.setMatrixAt(n,M.makeTranslation(...p)));i.castShadow=i.receiveShadow=true;scene.add(i);return i}
// muñeco de bloques propio; origen en los pies, 1.8 de alto
function muneco(camisa=0xe84855,pantalon=0x2b2d52,piel=0xd9a27a,pelo=0x3a2618){const g=new THREE.Group(),a=pixel(camisa,.08),b=pixel(pantalon,.08),e=pixel(piel,.05),h=pixel(pelo,.1);
 const pivote=(x,y,w,l,m)=>{const q=new THREE.Group();q.position.set(x,y,0);caja(w,l,.25,m,0,-l/2,0,q);g.add(q);return q};
 g.piernaI=pivote(-.13,.7,.24,.7,b);g.piernaD=pivote(.13,.7,.24,.7,b);caja(.5,.65,.27,a,0,1.03,0,g);g.brazoI=pivote(-.37,1.35,.22,.65,e);g.brazoD=pivote(.37,1.35,.22,.65,e);
 g.cabeza=new THREE.Group();g.cabeza.position.y=1.36;g.add(g.cabeza);caja(.46,.46,.46,e,0,.23,0,g.cabeza);caja(.5,.14,.5,h,0,.44,0,g.cabeza);caja(.5,.3,.12,h,0,.33,-.2,g.cabeza);
 const o=new THREE.MeshBasicMaterial({color:0x15161f});caja(.07,.08,.02,o,-.11,.22,.235,g.cabeza);caja(.07,.08,.02,o,.11,.22,.235,g.cabeza);scene.add(g);return g}
const ctx={THREE,scene,cam,sol,amb,r,rnd,pixel,caja,bloques,muneco};
await import('/escena.js'); window.ESCENA.crear(ctx);
const tm=${JSON.stringify(tm)};
window.cuadro=i=>{const t=i/${FPS};let k=0;while(k<tm.length-1&&tm[k+1][0]<=t+1e-6)k++;const [a,b]=tm[k];
 window.ESCENA.animar(ctx,{k,t,te:t-a,p:Math.min(1,(t-a)/(b-a)),dur:b-a});r.render(scene,cam);return c.toDataURL('image/jpeg',.93)};
window.listo=true;
</script>`;
const mods = [process.env.THREE_DIR || '/tmp/kit3d/node_modules/three/build'];
const srv = http.createServer((q, s) => {
  const f = q.url === '/' ? null : q.url === '/escena.js' ? path.resolve(escena) : path.join(mods[0], path.basename(q.url));
  s.setHeader('content-type', f ? 'text/javascript' : 'text/html'); s.end(f ? fs.readFileSync(f) : html);
}).listen(0, async () => {
  fs.mkdirSync(out, { recursive: true });
  await Promise.all([...Array(OBREROS).keys()].map(async w => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const p = await b.newPage(); p.on('pageerror', e => { console.error('ERROR', e.message); process.exit(1); });
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.listo', null, { timeout: 30000 });
    const paso = +process.env.PASO || 1; // PASO=30 → solo 1 fotograma por segundo, para revisar rápido
    for (let i = w * paso; i < N; i += OBREROS * paso)
      fs.writeFileSync(`${out}/${String(i).padStart(5, '0')}.jpg`, Buffer.from((await p.evaluate(n => cuadro(n), i)).split(',')[1], 'base64'));
    await b.close();
  }));
  srv.close(); process.exit(0);
});
