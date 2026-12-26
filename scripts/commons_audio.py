#!/usr/bin/env python3
"""Busca grabaciones libres (motor y guitarra) en Wikimedia Commons y las baja con autor y licencia."""
import json, os, re, time, urllib.parse, urllib.request, urllib.error
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "Arcos3D/1.0 (https://github.com/CarniceriaRodri/Arcos; mapa cultural abierto)"}
OUT = "referencias/audio"
LIBRE = re.compile(r"^(cc0|public domain|pd|cc by(-sa)? [0-9.]+)", re.I)
BUSQUEDAS = {
    "motor": ["car engine idle", "car engine revving", "engine accelerating gear", "car driving interior engine", "car accelerate", "motor car sound"],
    "guitarra": ["flamenco guitar", "spanish guitar", "guitarra flamenca", "Tarrega guitar", "Recuerdos de la Alhambra", "Asturias Leyenda guitar", "Malaguena guitar", "classical guitar romance", "Granados guitar", "Albeniz guitar", "Spanish Romance guitarra", "Sevillanas", "guitar Tarrega Capricho arabe"],
}
def get(url):
    for i in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == 5: raise
            time.sleep(int(e.headers.get("retry-after") or 30) + 15 * i)
os.makedirs(OUT, exist_ok=True)
indice, vistos = [], set()
txt = lambda m, k: re.sub(r"<[^>]+>", "", str(m.get(k, {}).get("value", ""))).strip()
for tipo, qs in BUSQUEDAS.items():
    n = 0
    for q in qs:
        d = json.loads(get(API + "?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search",
            "gsrnamespace": 6, "gsrsearch": q + " filetype:audio", "gsrlimit": 8, "prop": "imageinfo",
            "iiprop": "url|size|extmetadata"})))
        time.sleep(2)
        for p in d.get("query", {}).get("pages", {}).values():
            ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
            lic = txt(m, "LicenseShortName")
            if p["title"] in vistos or not LIBRE.match(lic) or ii["size"] > 25_000_000 or (ii.get("duration") or 99) < 3: continue
            if re.search(r"\.midi?$", p["title"], re.I) or n >= 14: continue
            vistos.add(p["title"]); n += 1
            f = f"{tipo}_{n:02d}{os.path.splitext(ii["url"].split("?")[0])[1].lower()}"
            try: open(f"{OUT}/{f}", "wb").write(get(ii["url"]))
            except Exception as e: print(f, e); continue
            indice.append({"f": f, "titulo": p["title"], "licencia": lic, "autor": txt(m, "Artist")[:150], "dur": ii.get("duration"),
                           "desc": txt(m, "ImageDescription")[:200], "pagina": ii["descriptionurl"]})
            print(f, p["title"], lic, ii.get("duration"))
            time.sleep(3)
json.dump(indice, open(f"{OUT}/indice.json", "w"), ensure_ascii=False, indent=1)
