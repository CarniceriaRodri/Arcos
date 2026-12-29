#!/usr/bin/env python3
"""Catálogo de fotografías libres de Arcos: junta lo leído de Wikimedia Commons (rastreo.json) con lo revisado a mano (data/fotografias/revisadas.json)
y escribe data/fotografias/catalogo.json. No guarda ninguna foto: solo su ficha, su autor, su licencia y dónde se hizo.
Uso: python scripts/catalogo.py rastreo.json data/map.json"""
import collections, hashlib, html, json, math, os, re, sys

K = 111000 * math.cos(math.radians(36.753))
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "fotografias")
# zona: primero por lo que dice la ficha y, si no dice nada claro, por el sitio
POR_TEXTO = [
    ("Históricas", r"\b(18[4-9]\d|19[0-7]\d)\b|laurent|postal|antigua foto|grabado"),
    ("Castillo de los Duques", r"castillo|alc[aá]zar"),
    ("Santa María", r"santa mar[ií]a|bas[ií]lica|as[su]nci[oó]n|parroquia de santa"),
    ("San Pedro", r"san ?pedro"),
    ("Palacios, conventos e iglesias", r"palacio|convento|capilla|ermita|hospital|iglesia|asilo|mercado de abastos|abastos"),
    ("Murallas y puertas", r"matrera|muralla|torre albarrana|torre[oó]n"),
    ("Santiscal y embalse", r"embalse|pantano|santiscal|lago|playita|hurones|guadalcac"),
    ("Guadalete, molinos y puentes", r"guadalete|molino|puente|sif[oó]n|canal|acueducto|huertas|tajos"),
    ("Barriadas", r"barriada|milagrosa|san marcos|perdiz|abiertas|misericordia, arcos|vi[ñn]a la vicaria|jundilla|jed[uú]la"),
    ("Miradores y peña", r"mirador|pe[ñn]a (nueva|vieja)|abades|balc[oó]n|guadalete valley|view"),
    ("Campo y pedanías", r"campi[ñn]a|cortijo|sierra|venta |pozo|romeral|dehesa|carretera|autov[ií]a|senderos?|orientaci"),
    ("Fiestas y gente", r"feria|semana sant|proces|sim?pecado|virgen|amargura|concurso|presentaci"),
]
POR_SITIO = [("Plaza del Cabildo", 312, 556, 34), ("Castillo de los Duques", 245, 535, 38), ("Santa María", 330, 512, 26), ("San Pedro", 515, 672, 34), ("Miradores y peña", 588, 768, 26),
             ("Corredera y Cuesta de Belén", 120, 420, 150), ("Callejas del casco", 440, 590, 230), ("Barrio de Matrera", 860, 880, 200), ("Resto del pueblo", 0, 0, 1700), ("Campo y pedanías", 0, 0, 99999)]
ELEMENTOS = [("fachadas", r"fachada|facade|casa|palacio|portada|building"), ("puertas", r"puerta|portada|door|gate"), ("ventanas", r"ventana|window|cierro"), ("rejas", r"\breja"), ("balcones", r"balc[oó]n"),
             ("tejados", r"tejado|roof|azotea"), ("calles", r"calle|callej|street|stra[sß]"), ("plazas", r"plaza|square"), ("comercios", r"taberna|bar |mercado|tienda|abastos"), ("arcos", r"\barco |arch"),
             ("torres", r"torre|tower|campanario"), ("paisaje", r"mirador|vista|view|valle|paisaje|panor|embalse|pantano|guadalete"), ("puentes", r"puente|bridge"), ("campo", r"senderos?|campi[ñn]a|cortijo|sierra|venta"),
             ("interiores", r"retablo|altar|coro|interior|[oó]rgano|b[oó]veda|chor"), ("detalles", r"escudo|detalle|detail|azulejo|placa|columna")]
AJENAS = r"poble espanyol|recordings|evoluci[oó]n demogr|hierro del|\.svg$|\.pdf$|\.og[gv]$|\.wav$|\.webm$|\.tiff?$|mochuelo|campeonato|coat of arms|escudo de arcos|flag|bandera"

def limpia(t, n):
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t or ""))).strip()
    return t[:n]

def main(rastreo, mapa):
    S = json.load(open(rastreo, encoding="utf-8"))
    vias = [(r["name"], r["points"]) for r in json.load(open(mapa, encoding="utf-8"))["roads"] if r.get("name")]
    rev = json.load(open(os.path.join(RAIZ, "revisadas.json"), encoding="utf-8"))
    cats = collections.defaultdict(list)
    for c, (_, fs) in S["cats"].items():
        for f in fs:
            cats[f].append(c[9:])
    sitios = collections.Counter((v["lat"], v["lon"]) for v in S["files"].values() if "lat" in v)
    vistas, L, dup = {}, [], 0
    def via(x, z):
        m, b = None, 14.0
        for n, P in vias:
            for (a, c), (d, e) in zip(P, P[1:]):
                l = (d - a) ** 2 + (e - c) ** 2 or 1
                t = max(0, min(1, ((x - a) * (d - a) + (z - c) * (e - c)) / l))
                q = math.hypot(a + t * (d - a) - x, c + t * (e - c) - z)
                if q < b:
                    b, m = q, n
        return m
    for t, v in sorted(S["files"].items()):
        n = t[5:]
        if not v.get("w"):
            continue
        if v["sha1"] in vistas or re.search(r"\(cropped\)|-cropped", n):
            dup += 1
            continue
        vistas[v["sha1"]] = 1
        m, r = v.get("meta", {}), rev["fotos"].get(n, {})
        desc = limpia(m.get("ImageDescription"), 160)
        txt = " ".join([n, desc, " ".join(cats[t])]).lower()
        o = {"id": "c" + hashlib.md5(n.replace(" ", "_").encode()).hexdigest()[:9], "t": n, "h": hashlib.md5(n.replace(" ", "_").encode()).hexdigest()[:2], "w": v["w"], "h2": v["h"],
             "a": limpia(m.get("Artist"), 48) or "autor en la ficha", "l": m.get("LicenseShortName", "?")}
        f = re.search(r"((?:18|19|20)\d\d)(-\d\d)?(-\d\d)?", m.get("DateTimeOriginal", ""))
        if f:
            o["f"] = f.group(0)
        if re.search(AJENAS, txt) or not re.search(r"\.(jpe?g|png)$", n.lower()):
            o["fuera"] = 1
        if "lat" in v:
            o["x"], o["z"] = round((v["lon"] + 5.81) * K, 1), round(-(v["lat"] - 36.753) * 111000, 1)
            # varias fotos distintas en el mismo punto exacto: es el sitio del monumento o del pueblo, no el de la cámara
            if sitios[(v["lat"], v["lon"])] > 2:
                o["aprox"] = 1
            elif math.hypot(o["x"] - 300, o["z"] - 550) < 2200:
                q = via(o["x"], o["z"])
                if q:
                    o["calle"] = q
        z = next((k for k, e in POR_TEXTO if re.search(e, txt)), None)
        if "x" in o and "aprox" not in o and (z is None or z == "Miradores y peña"):
            z = next(k for k, x, y, d in POR_SITIO if math.hypot(o["x"] - x, o["z"] - y) < d)
        o["zona"] = z or "Sin situar"
        e = [k for k, p in ELEMENTOS if re.search(p, txt)]
        if e:
            o["el"] = e
        o["cal"] = 1 + (v["w"] * v["h"] > 1.5e6) + (v["w"] * v["h"] > 7e6) + ("x" in o and "aprox" not in o) + (bool(f))
        o.update(r)
        L.append(o)
    for p in rev["propias"]:
        L.append(p)
    zonas = [z for z, _ in collections.Counter(o["zona"] for o in L if not o.get("fuera")).most_common()]
    C = {"version": 1, "nota": "Fichas de fotografías; las imágenes siguen en su sitio de origen. x, z: metros en el mapa del juego. aprox: el punto es el del monumento, no el de la cámara. cam: cámara encajada sobre el modelo.",
         "zonas": zonas, "fuentes": rev["fuentes"], "fotos": L}
    json.dump(C, open(os.path.join(RAIZ, "catalogo.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    u = [o for o in L if not o.get("fuera")]
    print(len(L), "fichas;", len(u), "de Arcos;", dup, "duplicadas;", sum("x" in o and "aprox" not in o for o in u), "con el punto de la cámara;", sum("cam" in o for o in u), "encajadas")
    for z in zonas:
        q = [o for o in u if o["zona"] == z]
        print(f"| {z} | {len(q)} | {sum('x' in o and 'aprox' not in o for o in q)} |")
    con = collections.Counter(o["calle"] for o in u if "calle" in o)
    casco = {n for n, P in vias}
    print("calles con foto situada:", len(con), "de", len(casco), con.most_common(40))

if __name__ == "__main__":
    main(*sys.argv[1:3])
