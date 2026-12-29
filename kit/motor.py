"""Motor de Shorts de Caos Hipotético: voz, subtítulos y montaje.
Cada guion define ESCENAS y su propia función dibujar(D, im, s). Ver guiones/001_*.py."""
import os, glob, wave, shutil, hashlib, subprocess, warnings, re
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont
warnings.filterwarnings("ignore")
W, H, FPS = 1080, 1920, 30
FONDO, AMARILLO, ROJO = (17,19,33), (250,200,60), (232,72,85)
PALETA = [ROJO,(250,163,7),(46,196,182),(92,107,240),(236,239,244),(160,90,220)]
def fuente(z, peso="ExtraBold"): return ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{peso}.otf", z)
def texto(D, xy, t, z, color="white", ancho=940):
    while D.textlength(t, font=fuente(z)) > ancho: z -= 4
    D.text(xy, t, font=fuente(z), fill=color, anchor="mm")
def _lufs(wav, filtro):
    x = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",wav,"-af",filtro+"ebur128=framelog=quiet","-f","null","-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", x)[-1])

def volumen(wav, meta=-14.5):
    """Filtro de ffmpeg que deja la voz al nivel de YouTube sin aplastarla: dos compresores suaves y un limitador que casi no actúa."""
    pre = "acompressor=threshold=-24dB:ratio=2:attack=10:release=250:knee=6,acompressor=threshold=-26dB:ratio=3:attack=1:release=60:knee=6"
    f = lambda g: f"{pre},volume={g:.2f}dB,alimiter=limit=0.79:attack=3:release=80:level=disabled"; g = 12
    for _ in range(4): g += meta - _lufs(wav, f(g)+",")
    return f(g)

def _voz(escenas, salida, ritmo=1.05):
    """Voz elegida por el dueño: Supertonic 3, estilo M1, español. Cada frase se guarda en /tmp/kit/voz para no repetirla."""
    os.makedirs("/tmp/kit/voz", exist_ok=True); v = None; a, tm, p = [], [], 0
    for e in escenas:
        f = "/tmp/kit/voz/"+hashlib.sha1(f"M1|es|12|{ritmo}|{e['voz']}".encode()).hexdigest()+".npz"
        if not os.path.exists(f):
            if v is None:
                os.environ["HF_HUB_DISABLE_XET"] = "1"
                from supertonic import TTS
                v = TTS(auto_download=True); est = v.get_voice_style(voice_name="M1")
            np.savez(f, y=np.asarray(v.synthesize(e["voz"], voice_style=est, lang="es", total_steps=12, speed=ritmo)[0]).squeeze(), sr=v.sample_rate)
        z = np.load(f); y, sr = z["y"], int(z["sr"])
        on = np.where(np.abs(y) > .012)[0]; y = y[max(0,on[0]-int(.04*sr)):on[-1]+int(.1*sr)]   # recorta silencios
        tm.append((p/sr, (p+len(y))/sr)); y = np.concatenate([y, np.zeros(int(.2*sr))]); a.append(y); p += len(y)
    a = np.concatenate(a+[np.zeros(sr//2)])
    with wave.open(salida, "wb") as w:
        w.setparams((1,2,sr,0,"NONE","")); w.writeframes((a*32000).clip(-32767,32767).astype("<i2").tobytes())
    return tm, len(a)/sr
def _trozos(t):
    r, c = [], []
    for w in t.split():
        c.append(w)
        if w[-1] in ".,:;?!": r.append(c); c = []
    f = []
    for c in r + ([c] if c else []):   # cada frase, en trozos de 2 o 3 palabras
        n = -(-len(c)//3); f += [" ".join(c[len(c)*i//n:len(c)*(i+1)//n]) for i in range(n)]
    return f
def _frame(a):
    i, tm = a; t = i/FPS; k = max(j for j in range(len(tm)) if tm[j][0] <= t+1e-6)
    ini, fin = tm[k]; e = _E[k]; im = Image.new("RGB", (W,H), FONDO); D = ImageDraw.Draw(im)
    # s: k=índice de escena, t=segundos totales, te=segundos en la escena, p=progreso 0..1, dur, e=escena
    _dib(D, im, dict(k=k, t=t, te=t-ini, p=min(1,(t-ini)/(fin-ini)), dur=fin-ini, e=e))
    if e.get("rotulo"): texto(D, (W/2,300), e["rotulo"], 120, AMARILLO)
    ch = _trozos(e.get("sub") or e["voz"]); L = [len(c)+3 for c in ch]; q = min(.999,(t-ini)/(fin-ini))*sum(L); j = 0
    while j < len(L)-1 and q >= L[j]: q -= L[j]; j += 1
    texto(D, (W/2,470), ch[j], 86)
    im.save(f"{_dir}/{i:05}.jpg", quality=93)
def montar(escenas, dibujar, salida, ritmo=1.05):
    """Zona libre para dibujar: y de 560 a 1500 (abajo tapa la interfaz de Shorts), x de 60 a 960."""
    global _E, _dib, _dir
    _E, _dib = escenas, dibujar; _dir = "/tmp/kit/fr_"+os.path.basename(salida); shutil.rmtree(_dir, ignore_errors=True); os.makedirs(_dir)
    wav = _dir+".wav"; tm, T = _voz(escenas, wav, ritmo)
    with Pool() as p: p.map(_frame, [(i,tm) for i in range(int(T*FPS))], 20)
    subprocess.check_call(["ffmpeg","-y","-loglevel","error","-framerate","30","-i",_dir+"/%05d.jpg","-i",wav,"-af",volumen(wav),"-ar","48000","-c:v","libx264","-crf","19","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",salida])
    n = len(tm); hoja = Image.new("RGB", (270*n,480))
    for q,(a,b) in enumerate(tm): hoja.paste(Image.open(f"{_dir}/{int((a+b)/2*FPS):05}.jpg").resize((270,480)), (270*q,0))
    hoja.save("/tmp/kit/revision.png"); shutil.rmtree(_dir)
    print(f"{salida} {T:.1f}s  revisa /tmp/kit/revision.png")
