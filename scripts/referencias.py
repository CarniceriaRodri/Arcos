#!/usr/bin/env python3
"""Baja de Wikimedia Commons las fotos y vídeos de Arcos de la Frontera con licencia libre."""
import json, os, re, subprocess, time, urllib.parse, urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "Arcos3D/2.1 (https://github.com/CarniceriaRodri/Arcos)"}
LIBRE = re.compile(r"^(cc0|cc[ -]by(?![ -]?n[cd])|public domain|pd\b)", re.I)
# categorías con el mismo nombre pero de otro sitio
FUERA = re.compile(r"Jerez|Poble Espanyol|People|Coats of arms|Flags|Maps", re.I)

def abrir(url):
    for intento in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
        except Exception as e:
            print("reintento", e); time.sleep(8 * (intento + 1))
    return None

def api(**p):
    p.update(action="query", format="json")
    cont = {}
    while True:
        d = json.loads(abrir(API + "?" + urllib.parse.urlencode({**p, **cont})))
        yield d.get("query", {})
        if "continue" not in d: break
        cont = d["continue"]

titulos, vistas, cola = {}, set(), [("Category:Arcos de la Frontera", 0)]
while cola:
    cat, nivel = cola.pop(0)
    if cat in vistas or (nivel and FUERA.search(cat)): continue
    vistas.add(cat)
    for q in api(list="categorymembers", cmtitle=cat, cmtype="file|subcat", cmlimit="500"):
        for m in q.get("categorymembers", []):
            if m["ns"] == 14 and nivel < 4: cola.append((m["title"], nivel + 1))
            elif m["ns"] == 6: titulos.setdefault(m["title"], cat.split(":", 1)[1])
print(len(vistas), "categorías,", len(titulos), "archivos")

os.makedirs("ref", exist_ok=True)
indice, L, n = [], list(titulos), 0
for i in range(0, len(L), 25):
    for q in api(prop="imageinfo", iiprop="url|extmetadata|mime|size", iiurlwidth="1280", titles="|".join(L[i:i+25])):
        for pag in q.get("pages", {}).values():
            info = (pag.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            val = lambda k: re.sub(r"<[^>]+>", "", str(meta.get(k, {}).get("value", ""))).strip()
            lic, mime = val("LicenseShortName"), info.get("mime", "")
            if not LIBRE.match(lic): continue
            video = mime.startswith("video") or mime == "application/ogg"
            if not (video or mime.startswith("image/")) or (video and info.get("size", 0) > 4e8): continue
            datos = abrir(info.get("url") if video else info.get("thumburl") or info.get("url"))
            if not datos: continue
            n += 1; print(n, pag["title"])
            ficha = {"n": n, "titulo": pag["title"], "categoria": titulos.get(pag["title"]), "autor": val("Artist")[:120],
                     "licencia": lic, "pagina": info.get("descriptionurl"), "lat": val("GPSLatitude"), "lon": val("GPSLongitude"), "archivos": []}
            if video:
                open("/tmp/v", "wb").write(datos)
                subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "/tmp/v", "-vf", "fps=1/6,scale=1280:-2", "-frames:v", "60", f"ref/{n:04d}_v%03d.jpg"])
                ficha["archivos"] = sorted(f for f in os.listdir("ref") if f.startswith(f"{n:04d}_v"))
            else:
                open(f"ref/{n:04d}.jpg", "wb").write(datos); ficha["archivos"] = [f"{n:04d}.jpg"]
            indice.append(ficha)
            time.sleep(1)
json.dump(indice, open("indice.json", "w"), ensure_ascii=False, indent=1)
print(len(indice), "con licencia libre")
