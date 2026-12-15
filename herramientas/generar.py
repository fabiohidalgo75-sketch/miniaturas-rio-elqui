"""Genera el proyecto «Miniaturas individuales»: un HTML por miniatura + índice.

Uso (desde esta carpeta):  python herramientas/generar.py
Si junto a esta carpeta está el sistema 3D (../Miniaturas_Metodologia_Elqui_3D), toma de ahí datos.js, img/ y video/
y los copia dentro (sin modificar el original). Si no está, usa las copias que ya tiene el proyecto.
"""
import json, re, shutil, sys, html
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).resolve().parent.parent
FUENTE = AQUI.parent / "Miniaturas_Metodologia_Elqui_3D"
EXTERNA = (FUENTE / "datos.js").exists()
if EXTERNA:
    shutil.copy2(FUENTE / "datos.js", AQUI / "herramientas" / "datos.js")
else:
    FUENTE = AQUI
sys.path.insert(0, str(Path(__file__).resolve().parent))
from disenos import D, VISTAS, TERRENO

src = (AQUI / "herramientas" / "datos.js").read_text(encoding="utf-8")
etapas = {m.group(1): dict(num=m.group(1), tag=m.group(2), nombre=m.group(3), color=m.group(4))
          for m in re.finditer(r'\{ num: "(\d\d)", tag: "([^"]+)", nombre: "([^"]+)", color: "(#[0-9a-f]{6})"', src)}
items = [dict(e=m.group(1), c=int(m.group(2)), t=m.group(3), tipo=m.group(4))
         for m in re.finditer(r'\{ e: "(\d\d)", c: (\d+), t: "([^"]+)",.*?tipo: "(\w+)"', src)]
assert len(items) == 44 and len(etapas) == 7, (len(items), len(etapas))
leyendas = {}
for m in re.finditer(r'\{ e: "(\d\d)", c: (\d+),[^\n]*ley: (\[\[.*?\]\])', src):
    leyendas[(m.group(1), int(m.group(2)))] = json.loads(m.group(3))

imgs = sorted((FUENTE / "img").glob("*.jpg"))
assert len(imgs) == 44

# duración de cada capítulo (s) en las animaciones
dur = {}
for e in etapas:
    h = (FUENTE / "video" / f"{e}.html").read_text(encoding="utf-8")
    dur[e] = [float(x) for x in re.findall(r"\bd: ?([0-9.]+)", h)]

# --- copia de recursos (el proyecto queda autónomo) ---
for sub in ("img", "video") if EXTERNA else ():
    shutil.copytree(FUENTE / sub, AQUI / sub, dirs_exist_ok=True)  # sobrescribe (OneDrive puede bloquear borrar carpetas)
# animación en modo «limpio» (sin barra de controles) y sin errores al abrir con doble clic (file://)
sj = AQUI / "video" / "solo.js"
s = sj.read_text(encoding="utf-8")
s = s.replace('const send = (m) => { if (window.parent !== window) window.parent.postMessage(Object.assign({ elquiVideo: true }, m), location.origin); };',
              'const send = (m) => { if (window.parent === window) return; try { window.parent.postMessage(Object.assign({ elquiVideo: true }, m), location.origin === "null" ? "*" : location.origin); } catch (e) {} };')
s = s.replace('document.body.classList.add("modo-" + modo);',
              'document.body.classList.add("modo-" + modo); if (q.get("limpio")) document.body.classList.add("limpio");')
assert 'limpio' in s and 'try {' in s
sj.write_text(s, encoding="utf-8")
sc = AQUI / "video" / "solo.css"
css = sc.read_text(encoding="utf-8")
if "body.limpio" not in css: sc.write_text(css + "\n/* Miniaturas individuales: lienzo limpio, sin barra de controles */\nbody.limpio .solo-frame .player-controls { display: none !important; }\n", encoding="utf-8")

# --- paleta dominante de cada imagen (sin el fondo) ---
def paleta(p):
    """Fondo dominante y hasta 6 colores del dibujo (píxeles que se separan del fondo), con su % del dibujo."""
    im = Image.open(p).convert("RGB").resize((480, 270))
    px = list(im.getdata())
    from collections import Counter
    fondo_rgb = Counter(px).most_common(1)[0][0]
    fr, fg, fb = fondo_rgb
    dib = [c for c in px if abs(c[0] - fr) + abs(c[1] - fg) + abs(c[2] - fb) > 60]
    fondo = ["#%02x%02x%02x" % fondo_rgb, round(100 * (1 - len(dib) / len(px)))]
    if not dib: return fondo, []
    tmp = Image.new("RGB", (len(dib), 1)); tmp.putdata(dib)
    q = tmp.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    cont = sorted(q.getcolors(), reverse=True)
    return fondo, [["#%02x%02x%02x" % tuple(pal[3 * i:3 * i + 3]), round(100 * n / len(dib), 1)] for n, i in cont]

fichas = []
for i, (it, img) in enumerate(zip(items, imgs)):
    n = i + 1
    assert img.name.startswith(f"{n:02d}_E{it['e']}-C{it['c']:02d}")
    d = D[n]
    fondo, cols = paleta(img)
    et = etapas[it["e"]]
    fichas.append(dict(
        n=n, id=img.stem, archivo=img.stem + ".html", img="img/" + img.name,
        etapa=it["e"], etapaNombre=et["nombre"], etapaTag=et["tag"], color=et["color"],
        cap=it["c"], caps=len(dur[it["e"]]), titulo=it["t"], tipo=it["tipo"],
        vista=d["vista"], vistaNombre=VISTAS[d["vista"]], idea=d["idea"], foco=d["foco"],
        elementos=d["elementos"], mov=d["mov"], dur=dur[it["e"]][it["c"] - 1],
        fondo=fondo, paleta=cols, leyenda=leyendas.get((it["e"], it["c"]), []),
        terreno=TERRENO[d["vista"]],
        video=f"video/{it['e']}.html?c={it['c']}&modo=panel",
    ))

(AQUI / "assets" / "fichas.js").write_text(
    "/* Generado por herramientas/generar.py: datos de diseño de las 44 miniaturas. */\nwindow.FICHAS = "
    + json.dumps(fichas, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

FUENTES = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap" rel="stylesheet">')

PAG = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{n:02d} · {titulo} · Miniaturas Elqui</title>
<meta name="description" content="Miniatura {n:02d} de 44: {titulo}. Diseño, paleta, elementos y comportamiento en pantalla.">
{fuentes}
<link rel="stylesheet" href="assets/ficha.css">
</head>
<body class="ficha" data-n="{n}" style="--c:{color}">
<script id="ficha" type="application/json">{json}</script>
<div id="app"></div>
<noscript><img src="{img}" alt="{titulo}" style="width:100%"></noscript>
<script src="assets/fichas.js"></script>
<script src="assets/ficha.js"></script>
</body>
</html>
"""
for f in fichas:
    (AQUI / f["archivo"]).write_text(PAG.format(n=f["n"], titulo=html.escape(f["titulo"]), fuentes=FUENTES, color=f["color"],
                                                json=json.dumps(f, ensure_ascii=False).replace("</", "<\\/"), img=f["img"]), encoding="utf-8")

(AQUI / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Miniaturas · Río Elqui · 44 piezas</title>
{FUENTES}
<link rel="stylesheet" href="assets/ficha.css">
</head>
<body class="indice">
<div id="app"></div>
<script src="assets/fichas.js"></script>
<script src="assets/indice.js"></script>
</body>
</html>
""", encoding="utf-8")
print("ok:", len(fichas), "fichas")
