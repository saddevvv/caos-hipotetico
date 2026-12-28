"""Une voz + escena 3D + textos. Uso: python kit/montar3d.py guiones/NNN_x.json videos/NNN_x.mp4 [--prueba]
El JSON lleva titulo, descripcion, etiquetas y escenas [{rotulo, voz, sub?}]; al lado, NNN_x.escena.js"""
import sys, os, json, glob, shutil, subprocess; sys.path.insert(0, os.path.dirname(__file__))
import motor as m
from motor import *
g, sal = sys.argv[1:3]; prueba = "--prueba" in sys.argv
E = json.load(open(g))["escenas"]; d = "/tmp/kit/"+os.path.basename(g)[:-5]; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
tm, T = m._voz(E, d+"/a.wav"); json.dump(dict(T=T, tm=tm), open(d+"/t.json","w"))
subprocess.check_call(["node", os.path.join(os.path.dirname(__file__),"motor3d.js"), g[:-5]+".escena.js", d+"/t.json", d+"/f"], env={**os.environ, "PASO":"15" if prueba else "1"})
def rot(D, xy, t, z, col):
    while D.textlength(t, font=fuente(z)) > 920: z -= 4
    D.text(xy, t, font=fuente(z), fill=col, anchor="mm", stroke_width=9, stroke_fill=(12,13,22))
def cap(f):
    i = int(os.path.basename(f)[:5]); t = i/FPS; k = max(j for j in range(len(tm)) if tm[j][0] <= t+1e-6); a, b = tm[k]; e = E[k]
    im = Image.open(f).resize((W,H), Image.LANCZOS); D = ImageDraw.Draw(im)
    if e.get("rotulo"): rot(D, (W/2,290), e["rotulo"], 118, AMARILLO)
    ch = m._trozos(e.get("sub") or e["voz"]); L = [len(c)+3 for c in ch]; q = min(.999,(t-a)/(b-a))*sum(L); j = 0
    while j < len(L)-1 and q >= L[j]: q -= L[j]; j += 1
    rot(D, (W/2,455), ch[j], 88, "white"); im.save(f, quality=93)
if __name__ == "__main__":
    fr = sorted(glob.glob(d+"/f/*.jpg"))
    with Pool() as p: p.map(cap, fr, 8)
    n = len(tm); hoja = Image.new("RGB", (270*n, 960))
    for q,(a,b) in enumerate(tm):
        for r,u in enumerate((.25,.85)):
            c = min(fr, key=lambda f: abs(int(os.path.basename(f)[:5])/FPS-(a+(b-a)*u))); hoja.paste(Image.open(c).resize((270,480)), (270*q,480*r))
    hoja.save("/tmp/kit/revision.png")
    if not prueba:
        subprocess.check_call(["ffmpeg","-y","-loglevel","error","-framerate","30","-i",d+"/f/%05d.jpg","-i",d+"/a.wav","-af","loudnorm=I=-14:TP=-2","-ar","48000","-c:v","libx264","-preset","medium","-crf","25","-maxrate","4M","-bufsize","8M","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",sal])
        if os.path.getsize(sal) > 9.4e6:  # Chrome no deja subir 10 MB o más
            b = str(int(9.3e6*8*.98/T-162000)); x = ["ffmpeg","-y","-loglevel","error","-i",sal,"-c:v","libx264","-preset","slow","-b:v",b,"-passlogfile",d+"/p","-pix_fmt","yuv420p"]
            subprocess.check_call(x+["-an","-pass","1","-f","null","-"]); subprocess.check_call(x+["-pass","2","-c:a","copy","-movflags","+faststart",d+"/l.mp4"]); shutil.move(d+"/l.mp4", sal)
    shutil.rmtree(d); print(f"{T:.1f}s revisa /tmp/kit/revision.png")
