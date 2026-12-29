"""Une voz + escena 3D + textos. Uso: python kit/montar3d.py guiones/NNN_x.json videos/NNN_x.mp4 [--prueba]
El JSON lleva titulo, descripcion, etiquetas y escenas [{rotulo, voz, sub?}]; al lado, NNN_x.escena.js
Deja /tmp/kit/NNN_x.png (3 fotogramas por escena, para revisar) y /tmp/kit/NNN_x.wav (para comprobar la voz).
--prueba solo renderiza esos fotogramas: unos 5 s. OBREROS=2 usa la mitad del procesador."""
import sys, os, json, shutil, subprocess; sys.path.insert(0, os.path.dirname(__file__))
import motor as m
from motor import *
g, sal = sys.argv[1:3]; prueba = "--prueba" in sys.argv; n = os.path.basename(g)[:-5]
E = json.load(open(g))["escenas"]; d = "/tmp/kit/"+n; shutil.rmtree(d, ignore_errors=True); os.makedirs(d+"/c")
tm, T = m._voz(E, d+"/a.wav"); shutil.copy(d+"/a.wav", d+".wav"); N = int(T*FPS)
ver = [[min(N-1, round((a+(b-a)*u)*FPS)) for u in (.1,.5,.92)] for a,b in tm]
json.dump(dict(T=T, tm=tm, solo=sorted(sum(ver, [])) if prueba else None), open(d+"/t.json","w"))
subprocess.check_call(["node", os.path.join(os.path.dirname(__file__),"motor3d.js"), g[:-5]+".escena.js", d+"/t.json", d+"/f"])
TR = [m._trozos(e.get("sub") or e["voz"]) for e in E]; Y0, ALTO = 180, 360
def trozo(i):  # escena y trozo de frase que tocan en el fotograma i
    t = i/FPS; k = max(j for j in range(len(tm)) if tm[j][0] <= t+1e-6); a, b = tm[k]; L = [len(c)+3 for c in TR[k]]; q = min(.999,(t-a)/(b-a))*sum(L); j = 0
    while j < len(L)-1 and q >= L[j]: q -= L[j]; j += 1
    return k, j
def rot(D, y, t, z, col):
    while D.textlength(t, font=fuente(z)) > 920: z -= 4
    D.text((W/2, y-Y0), t, font=fuente(z), fill=col, anchor="mm", stroke_width=9, stroke_fill=(12,13,22))
TX = {}
for k,c in enumerate(TR):
    for j,t in enumerate(c):
        im = TX[k,j] = Image.new("RGBA", (W,ALTO), (12,13,22,0)); D = ImageDraw.Draw(im)
        if E[k].get("rotulo"): rot(D, 290, E[k]["rotulo"], 118, AMARILLO)
        rot(D, 455, t, 88, "white"); im.save(f"{d}/c/{k}_{j}.png")
hoja = Image.new("RGB", (270*len(tm), 1440))
for k,f in enumerate(ver):
    for r,i in enumerate(f):
        x = TX[trozo(i)].resize((270,90)); hoja.paste(Image.open(f"{d}/f/{i:05}.jpg").resize((270,480)), (270*k,480*r)); hoja.paste(x, (270*k,480*r+45), x)
hoja.save(d+".png")
if not prueba:
    for i in range(N): os.symlink("%d_%d.png" % trozo(i), f"{d}/c/{i:05}.png")
    F = "[0:v]scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[c];[v][c]overlay=0:%d[o]" % Y0
    mx = min(4000, int(9.2e6*8/T/1000-165))  # así nunca pasa de 9,4 MB: Chrome no deja subir 10 o más
    subprocess.check_call(["ffmpeg","-y","-loglevel","error","-framerate","30","-i",d+"/f/%05d.jpg","-framerate","30","-i",d+"/c/%05d.png","-i",d+"/a.wav","-filter_complex",F,"-map","[o]","-map","2:a","-af",m.volumen(d+"/a.wav"),"-ar","48000",
        "-c:v","libx264","-preset","medium","-crf","25","-maxrate",f"{mx}k","-bufsize",f"{2*mx}k","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",sal])
    if os.path.getsize(sal) > 9.4e6:  # por si acaso
        b = str(int(9.3e6*8*.98/T-162000)); x = ["ffmpeg","-y","-loglevel","error","-i",sal,"-c:v","libx264","-preset","slow","-b:v",b,"-passlogfile",d+"/p","-pix_fmt","yuv420p"]
        subprocess.check_call(x+["-an","-pass","1","-f","null","-"]); subprocess.check_call(x+["-pass","2","-c:a","copy","-movflags","+faststart",d+"/l.mp4"]); shutil.move(d+"/l.mp4", sal)
shutil.rmtree(d); print(f"{T:.1f}s revisa {d}.png")
