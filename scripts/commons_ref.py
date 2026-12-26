#!/usr/bin/env python3
"""Descarga miniaturas de las fotos libres de Arcos en Wikimedia Commons, con autor y licencia, como referencia para modelar."""
import json, os, re, time, urllib.parse, urllib.request, urllib.error

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "Arcos3D/1.0 (https://github.com/CarniceriaRodri/Arcos; mapa cultural abierto)"}
OUT = "referencias"

def get(url):
    for intento in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or intento == 4:
                raise
            time.sleep(int(e.headers.get("retry-after") or 30) + 15 * intento)

def api(**p):
    p.update(action="query", format="json", maxlag="5")
    out = {}
    while True:
        d = json.loads(get(API + "?" + urllib.parse.urlencode(p)))
        for k, v in d.get("query", {}).items():
            if isinstance(v, list): out.setdefault(k, []).extend(v)
            else: out.setdefault(k, {}).update(v)
        time.sleep(1)
        if "continue" not in d: return out
        p.update(d["continue"])

cola, vistas, fotos = [("Category:Arcos de la Frontera", 0)], set(), {}
while cola:
    cat, nivel = cola.pop(0)
    if cat in vistas: continue
    vistas.add(cat)
    for m in api(list="categorymembers", cmtitle=cat, cmtype="file|subcat", cmlimit="500").get("categorymembers", []):
        t = m["title"]
        if m["ns"] == 14 and nivel < 3: cola.append((t, nivel + 1))
        elif m["ns"] == 6 and re.search(r"\.(jpe?g|png)$", t, re.I): fotos.setdefault(t, cat.split(":", 1)[1])
print(len(vistas), "categorías,", len(fotos), "fotos")

# primero calles, casas e iglesias
peso = lambda t: 0 if re.search(r"street|calle|house|casa|church|iglesia|santa|san |pla(z|c)a|arch|arco|portal|fachada|door|puerta", t + fotos[t], re.I) else 1
titulos = sorted(fotos, key=lambda t: (peso(t), t))[:450]
os.makedirs(OUT, exist_ok=True)
lista = []
for i in range(0, len(titulos), 40):
    d = api(prop="imageinfo", iiprop="url|extmetadata", iiurlwidth="960", titles="|".join(titulos[i:i+40]))
    for pag in d.get("pages", {}).values():
        info = (pag.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        val = lambda k: re.sub(r"<[^>]+>", "", str(meta.get(k, {}).get("value", ""))).strip()
        url = info.get("thumburl")
        if not url: continue
        nombre = "%03d.jpg" % len(lista)
        try:
            open(os.path.join(OUT, nombre), "wb").write(get(url))
        except Exception as e:
            print("sin descargar", pag["title"], e); continue
        lista.append({"file": nombre, "title": pag["title"], "category": fotos.get(pag["title"], ""), "author": val("Artist"),
                      "license": val("LicenseShortName"), "page": info.get("descriptionurl", ""),
                      "lat": val("GPSLatitude"), "lon": val("GPSLongitude")})
        time.sleep(1.2)
    json.dump(lista, open(os.path.join(OUT, "indice.json"), "w"), ensure_ascii=False, indent=1)
print("descargadas", len(lista))
