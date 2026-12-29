// Motor 3D de Caos Hipotético: escenas de estilo videojuego (bloques) renderizadas en Chromium.
// Uso: node kit/motor3d.js guiones/NNN.escena.js tiempos.json carpeta_salida
// tiempos.json = {T, tm:[[ini,fin],...]} (lo genera kit/montar3d.py)
// La escena exporta en window.ESCENA: { crear(ctx), animar(ctx, s) } con s={k,t,te,p,dur}
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const [,, escena, tiempos, out] = process.argv;
const { T, tm, solo } = JSON.parse(fs.readFileSync(tiempos));
const FPS = 30, N = Math.floor(T * FPS), OBREROS = +process.env.OBREROS || 4, LISTA = solo || [...Array(N).keys()]; let sig = 0;
const TIERRA = fs.readFileSync(path.join(__dirname, 'tierra.json'), 'utf8'); // 60 filas x 120 columnas de 3 grados; 1 = tierra (Natural Earth, dominio público)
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
// color plano; n cajas iguales que se colocan con .pon(i,x,y,z,escala,giroY,escalaY,giroX,giroZ) y se pintan con .col(i,color)
const bas=(c,op=1)=>new THREE.MeshBasicMaterial({color:c,transparent:op<1,opacity:op}),_o=new THREE.Object3D(),_c=new THREE.Color();_o.rotation.order='YXZ';
function inst(n,w,h,d,m,sombra=true){const i=new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),m,n);i.frustumCulled=false;i.castShadow=i.receiveShadow=sombra;
 i.pon=(k,x,y,z,s=1,ry=0,sy=s,rx=0,rz=0)=>{_o.position.set(x,y,z);_o.rotation.set(rx,ry,rz);_o.scale.set(s,sy,s);_o.updateMatrix();i.setMatrixAt(k,_o.matrix);i.instanceMatrix.needsUpdate=true};
 i.col=(k,c)=>{i.setColorAt(k,_c.set(c));i.instanceColor.needsUpdate=true};for(let k=0;k<n;k++)i.pon(k,0,-999,0);scene.add(i);return i}
// panel de datos bajo los textos, pegado a la cámara: P.pinta(clave,(x,w,h)=>...) solo redibuja si cambia la clave
function panel(w=640,h=190,y=.15,ancho=.42){const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d'),t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(ancho,ancho*h/w),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,fog:false}));o.position.set(0,y,-1);o.renderOrder=9;cam.add(o);scene.add(cam);let u;
 return {o,pinta(c,f){if(c===u)return;u=c;x.clearRect(0,0,w,h);x.fillStyle='rgba(12,13,24,.84)';x.beginPath();x.roundRect(4,4,w-8,h-8,28);x.fill();x.textBaseline='middle';x.textAlign='center';f(x,w,h);t.needsUpdate=true},
  datos(tit,a,sub,col='#ffd23f'){this.pinta([tit,a,sub].join(),(x,w)=>{x.font='700 28px Inter, Arial';x.fillStyle='#b9bfd6';x.fillText(tit,w/2,34);let z=72;do x.font='900 '+(z-=2)+'px Inter, Arial';while(x.measureText(a).width>w-60);x.fillStyle=col;x.fillText(a,w/2,98);x.font='700 26px Inter, Arial';x.fillStyle='#fff';x.fillText(sub,w/2,156)})}}}
const miles=v=>Math.round(v).toLocaleString('es-ES',{useGrouping:'always'}),mez=(a,b,f)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,f)));
const anda=(g,t,f=9,a=.8)=>{const c=Math.sin(t*f)*a;g.piernaI.rotation.x=c;g.piernaD.rotation.x=-c;g.brazoI.rotation.x=-c;g.brazoD.rotation.x=c;g.brazoI.rotation.z=g.brazoD.rotation.z=0};
// n objetos hechos de cajas que se mueven juntas: partes=[[ancho,alto,fondo,x,y,z,color,luz?],...]; color 'a','b',... = propio de cada objeto con .col(i,{a:0xff0000})
function piezas(n,partes,sombra=true){const ms=partes.map(([w,h,d,x,y,z,c,luz])=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);const v=typeof c==='string',i=new THREE.InstancedMesh(g,luz?bas(v?0xffffff:c):new THREE.MeshLambertMaterial({color:v?0xffffff:c}),n);i.v=v&&c;i.frustumCulled=false;i.castShadow=i.receiveShadow=sombra&&!luz;scene.add(i);return i}),M=ms[0].instanceMatrix;ms.forEach(m=>m.instanceMatrix=M);
 const P={ms,pon(k,x,y,z,s=1,ry=0,sy=s,rx=0,rz=0){_o.position.set(x,y,z);_o.rotation.set(rx,ry,rz);_o.scale.set(s,sy,s);_o.updateMatrix();_o.matrix.toArray(M.array,k*16);M.needsUpdate=true},col(k,o){ms.forEach(m=>{if(m.v&&o[m.v]!==undefined){m.setColorAt(k,_c.set(o[m.v]));m.instanceColor.needsUpdate=true}})},ver(v){ms.forEach(m=>m.visible=v)}};
 for(let k=0;k<n;k++)P.pon(k,0,-999,0);return P}
// multitud: gente de cajas (camisa a, piel b, pelo c, pantalón d) y, si se pide, espada de luz (e)
const CAMISAS=[0xe8475f,0xffb01f,0x2fbf9f,0x3f7be0,0x9b5de5,0xf5f1e6,0xff7a3d,0x23b5d3],PIELES=[0xd9a27a,0xb87a50,0x8a5636,0xf0c39c],PELOS=[0x2c1c14,0x4a2f1c,0x15110f,0x8a5a2b];
function gente(n,semilla=4,espada=false){const q=rnd(semilla),P=piezas(n,[[.46,.72,.25,0,.36,0,'d'],[.5,.65,.27,0,1.03,0,'a'],[.92,.6,.2,0,1.04,0,'b'],[.44,.44,.44,0,1.58,0,'b'],[.48,.16,.48,0,1.8,0,'c'],...(espada?[[.09,1.25,.09,.4,1.5,.5,'e',1]]:[])]);
 for(let k=0;k<n;k++)P.col(k,{a:CAMISAS[Math.floor(q()*8)],b:PIELES[Math.floor(q()*4)],c:PELOS[Math.floor(q()*4)],d:[0x2b2d52,0x3b3f58,0x57412f][Math.floor(q()*3)],e:k%2?0xff4fa0:0x35e0ff});return P}
// torres con fachada de ventanas propia; lista=[[x,z,ancho,alto,fondo,color],...]
function torres(lista,{vidrio='#8fd0ee',luz='#ffe09a',p=.2,celda=2.2,semilla=5,padre=scene}={}){const M={},q=rnd(semilla);
 for(const [x,z,w,h,d,c] of lista){if(!M[c]){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),C=new THREE.Color(c),css=f=>'rgb('+[C.r,C.g,C.b].map(v=>Math.min(255,Math.round(Math.pow(v,1/2.2)*255*f))).join()+')';
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=css(.93+q()*.12);g.fillRect(i*16,j*16,16,16);g.fillStyle=css(.7);g.fillRect(i*16+3,j*16+3,10,11);g.fillStyle=q()<p?luz:vidrio;g.fillRect(i*16+4,j*16+4,8,8)}
   const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;const a=new THREE.MeshLambertMaterial({map:t}),b=new THREE.MeshLambertMaterial({color:C.clone().multiplyScalar(.8)});M[c]=[a,a,b,b,a,a]}
  const G=new THREE.BoxGeometry(w,h,d),u=G.attributes.uv;for(let i=0;i<24;i++){const f=i>>2;if(f!==2&&f!==3)u.setXY(i,u.getX(i)*Math.max(1,Math.round((f<2?d:w)/celda))/4,u.getY(i)*Math.max(1,Math.round(h/celda))/4)}
  const o=new THREE.Mesh(G,M[c]);o.position.set(x,h/2,z);o.castShadow=o.receiveShadow=true;padre.add(o)}}
// suelo con baldosa propia repetida: dibuja(x,s) pinta una baldosa de s píxeles que mide 'celda' metros
function piso(w,d,celda,dibuja,y=0,s=64,padre=scene){const k=document.createElement('canvas');k.width=k.height=s;dibuja(k.getContext('2d'),s);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/celda,d/celda);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t}));o.rotation.x=-Math.PI/2;o.position.y=y;o.receiveShadow=true;padre.add(o);return o}
// cartel plano con texto; fondo=null lo deja transparente con borde oscuro
function letrero(t,w,h,{fondo='#fff',color='#14151f',padre=scene}={}){const k=document.createElement('canvas');k.height=128;k.width=Math.round(128*w/h);const x=k.getContext('2d');if(fondo){x.fillStyle=fondo;x.fillRect(0,0,k.width,128)}let z=110;do x.font='900 '+(z-=2)+'px Inter, Arial';while(x.measureText(t).width>k.width*.9);
 x.textAlign='center';x.textBaseline='middle';if(!fondo){x.lineWidth=14;x.lineJoin='round';x.strokeStyle='#0c0d16';x.strokeText(t,k.width/2,69)}x.fillStyle=color;x.fillText(t,k.width/2,69);const m=new THREE.CanvasTexture(k);m.colorSpace=THREE.SRGBColorSpace;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:m,transparent:!fondo,side:THREE.DoubleSide}));padre.add(o);return o}
// planeta de cubos con los continentes reales. .pon(k,separación,giro) coloca un cubo; .L[k]={d,la,lo,tie,q}
const TIERRA=${TIERRA};
function tierra(R=4,paso=4.5,padre=scene){const L=[],q=rnd(3),A=Math.PI/180;for(let la=-90+paso/2;la<90;la+=paso){const n=Math.max(1,Math.round(360/paso*Math.cos(la*A)));for(let i=0;i<n;i++){const lo=-180+(i+.5)*360/n;L.push({la,lo,q:q(),tie:TIERRA[Math.min(59,Math.floor((90-la)/3))][Math.min(119,Math.floor((lo+180)/3))]==='1',d:new THREE.Vector3(Math.cos(la*A)*Math.sin(lo*A),Math.sin(la*A),Math.cos(la*A)*Math.cos(lo*A))})}}
 const c=R*paso*A*1.05,g=new THREE.Group(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(c,c,c),new THREE.MeshLambertMaterial(),L.length),Z=new THREE.Vector3(0,0,1);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 L.forEach((e,k)=>{e.g=new THREE.Quaternion().setFromUnitVectors(Z,e.d);const a=Math.abs(e.la),des=(a>14&&a<33&&(e.lo>-18&&e.lo<60||e.lo>112&&e.lo<148));_c.set(a>76||e.la<-62?0xf4f8ff:!e.tie?0x2a78d8:des?0xe3c06c:a<14?0x2f9b45:a>52?0x5d9a5a:0x55b04c).multiplyScalar(.86+e.q*.28);m.setColorAt(k,_c)});
 const n=new THREE.Mesh(new THREE.SphereGeometry(R*.94,28,18),bas(0xff7a1f));g.add(m,n);padre.add(g);
 Object.assign(g,{L,nucleo:n,cubos:m,pon(k,s=0,giro=0){const e=L[k];_o.position.copy(e.d).multiplyScalar(R*(e.tie?1.03:1)-c*.3+s);_o.quaternion.copy(e.g);if(giro){_o.rotateX(giro);_o.rotateY(giro*.7)}_o.scale.setScalar(1);_o.updateMatrix();m.setMatrixAt(k,_o.matrix);m.instanceMatrix.needsUpdate=true}});L.forEach((e,k)=>g.pon(k));return g}
// cielo según la hora: f=0 amanece, .25 mediodía, .5 atardece, .75 medianoche. Mueve el sol de verdad y devuelve cuánta luz hay (0..1)
function hora(f,{astro,luna,ancho=22,alto=15,base=5,z=-90,niebla=[40,130]}={}){const a=f*Math.PI*2,e=Math.sin(a),l=Math.max(0,Math.min(1,(e+.14)/.4)),o=Math.exp(-((e/.2)**2))*.75,C=mez(0x141d52,0x7cc6ff,l).lerp(new THREE.Color(0xff8b4d),o);scene.background=C;scene.fog=new THREE.Fog(C,...niebla);
 sol.position.set(-Math.cos(a)*30,Math.max(6,Math.abs(e)*34),12);sol.color.copy(mez(0xffa060,0xffffff,e*2.2));if(e<0)sol.color.set(0x8fa6ff);sol.intensity=e>0?1+1.8*l:1.5;amb.intensity=1.5+l*.2;amb.color.copy(mez(0x8798ff,0xcfe6ff,l));amb.groundColor.copy(mez(0x2a3060,0x6b5a45,l));
 if(astro)astro.position.set(-Math.cos(a)*ancho,base+e*alto,z);if(luna)luna.position.set(Math.cos(a)*ancho,base-e*alto,z);return l}
const ctx={THREE,scene,cam,sol,amb,r,rnd,pixel,caja,bloques,muneco,bas,inst,panel,miles,mez,anda,piezas,gente,torres,piso,letrero,tierra,hora,CAMISAS};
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
    for (let j; (j = sig++) < LISTA.length;) { const i = LISTA[j];
      fs.writeFileSync(`${out}/${String(i).padStart(5, '0')}.jpg`, Buffer.from((await p.evaluate(n => cuadro(n), i)).split(',')[1], 'base64')); }
    await b.close();
  }));
  srv.close(); process.exit(0);
});
