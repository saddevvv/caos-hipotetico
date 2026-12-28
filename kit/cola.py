"""Pone vídeos en la cola que sube el ordenador del dueño (ver ORDENADOR.md).
Uso: python3 kit/cola.py NNN_x=AAAA-MM-DDTHH:MM ...   (hora de España; sin argumentos, vacía la cola)"""
import sys, os, json, subprocess
from datetime import datetime
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
P = dict(a.split("=") for a in sys.argv[1:]); Q = []
for n, h in P.items():
    datetime.strptime(h, "%Y-%m-%dT%H:%M")
    assert os.path.getsize(f"videos/{n}.mp4") < 9.6e6, f"{n}: Chrome no sube archivos de 10 MB o más"
if P:
    U = {u.rsplit("/", 1)[1][:-4]: u for u in subprocess.check_output(["bash", "kit/publicar_enlace.sh"], text=True).split() if u.startswith("https://")}
    for n, h in sorted(P.items(), key=lambda x: x[1]):
        j = json.load(open(f"guiones/{n}.json")); assert len(j["titulo"]) <= 100
        Q.append(dict(id=n[:3], publicar=h, titulo=j["titulo"], url=U[n], descripcion=j["descripcion"], etiquetas=j["etiquetas"]))
json.dump(dict(zona_horaria="Europe/Madrid", videos=Q), open("cola.json", "w"), ensure_ascii=False, indent=1); print(len(Q), "en cola")
