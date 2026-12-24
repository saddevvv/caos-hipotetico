import sys, os, random; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "kit"))
from motor import *
TITULO = "¿Y si los juegos dejaran de venderse en disco?"
ESCENAS = [dict(rotulo=r, quita=q, voz=v) for r,q,v in [
 ("¿Y SI...?",0,"¿Qué pasaría si mañana desaparecieran todos los juegos en disco?"),
 ("DÍA 1",0,"El primer día no notas nada. Tus juegos siguen en la estantería."),
 ("MES 1",4,"Al mes, la tienda de segunda mano de tu barrio ya no recibe nada nuevo."),
 ("AÑO 1",8,"Al año, no puedes prestarle un juego a un amigo. Ni revenderlo."),
 ("AÑO 3",12,"Ahora solo queda una tienda: la de tu consola. Y el precio lo pone ella."),
 ("AÑO 10",17,"Y a los diez años, cierran los servidores. El juego que pagaste ya no se puede descargar."),
 ("AÑO 10",17,"Tu estantería era lo único que nadie podía apagar."),
 ("¿Y TÚ?",17,"¿Pagarías más por tenerlo en disco?")]]
random.seed(4); JUEGOS = [(PALETA[random.randrange(6)], random.randint(250,310)) for _ in range(18)]
ORDEN = list(range(18)); random.shuffle(ORDEN)
def dibujar(D, im, s):
    antes = ESCENAS[s["k"]-1]["quita"] if s["k"] else 0
    for r in range(3):
        y = 890+r*320; D.rounded_rectangle((70,y,950,y+22), 8, fill=(96,72,58))
        for c in range(6):
            n = r*6+c; o = ORDEN.index(n); col, h = JUEGOS[n]
            if o < antes: continue
            u = min(1, max(0, (s["te"]-.15*(o-antes))/.6)) if o < s["e"]["quita"] else 0
            if u >= 1: continue
            cc = tuple(int(m*(1-u)+b*u) for m,b in zip(col,FONDO)); osc = tuple(m//2 for m in cc); X = 112+c*135; Y = y-u*u*160
            D.rounded_rectangle((X,Y-h,X+108,Y), 10, fill=cc); D.rectangle((X+16,Y-h+34,X+92,Y-h+54), fill=osc)
            D.ellipse((X+34,Y-74,X+74,Y-34), outline=osc, width=8)
if __name__ == "__main__": montar(ESCENAS, dibujar, sys.argv[1])
