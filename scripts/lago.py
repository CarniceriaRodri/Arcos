#!/usr/bin/env python3
"""Sector de la Playita (Lago de Arcos, El Santiscal): relieve, orilla, arena, instalaciones y foto aérea, en ficheros propios.
Fuentes: IGN MDT05 y PNOA (CC BY 4.0), OpenStreetMap (ODbL), Catastro. Salida: data/lago.json, data/lago.jpg y data/playita.jpg."""
import json, math, sys, time, urllib.parse, urllib.request
from pathlib import Path
LAT0, LON0 = 36.753, -5.810
K = 111000 * math.cos(math.radians(LAT0))
W, S, E, N = -5.7905, 36.7540, -5.7770, 36.7740
PLAYA = (36.7659, -5.78427)                      # punto de la Playita en los directorios de playas
UA = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}
OUT = Path("data")
xy = lambda lat, lon: [round((lon - LON0) * K, 1), round(-(lat - LAT0) * 111000, 1)]
def baja(url, t=180, data=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA, data=data), timeout=t).read()

def foto(b, w, h, f):
    u = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({"SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap", "LAYERS": "OI.OrthoimageCoverage",
        "STYLES": "", "SRS": "EPSG:4326", "BBOX": ",".join(map(str, b)), "WIDTH": w, "HEIGHT": h, "FORMAT": "image/jpeg"})
    for i in range(3):
        try:
            r = baja(u)
            if r[:2] == b"\xff\xd8":
                (OUT / f).write_bytes(r); return len(r)
        except Exception as e:
            print("PNOA:", str(e)[:100])
        time.sleep(5)
    return 0

def relieve():
    from rasterio.io import MemoryFile
    import numpy as np
    u = ("https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&coverageId=Elevacion4258_5&format=image/tiff"
         + "".join("&subset=" + urllib.parse.quote(v) for v in (f"Long({W},{E})", f"Lat({S},{N})")))
    with MemoryFile(baja(u, 240)) as m, m.open() as d:
        a = d.read(1, out_shape=(223, 121)).astype(float)
    ok = np.isfinite(a) & (a > 0) & (a < 1000)
    med = float(np.median(a[ok])); a[~ok] = med
    # la lámina de agua es la cota que más se repite
    q, n = np.unique(np.round(a[ok], 1), return_counts=True); nivel = float(q[n.argmax()])
    return {"width": 121, "height": 223, "values": [[round(float(v), 2) for v in f] for f in a]}, nivel, float(n.max() / n.sum())

def osm():
    B = f"({S},{W},{N},{E})"
    q = (f'[out:json][timeout:150];(nwr[natural~"^(water|beach|sand|tree|wood|scrub|wetland|reef|shoreline)$"]{B};nwr[leisure]{B};nwr[sport]{B};nwr[man_made]{B};'
         f'nwr[amenity]{B};nwr[tourism]{B};nwr[shop]{B};nwr[highway]{B};nwr[building]{B};nwr[landuse]{B};nwr[emergency]{B};);out body geom;')
    for ep in ("https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter") * 2:
        try:
            r = json.loads(baja(ep, 170, urllib.parse.urlencode({"data": q}).encode()))["elements"]
            if r:
                return r
        except Exception as e:
            print("Overpass:", str(e)[:120]); time.sleep(6)
    return []

def lee(f):
    p = OUT / f
    return json.load(open(p, encoding="utf-8")) if p.exists() else []

def anillos(e):
    """Recinto exterior de una vía o relación, unido y en metros."""
    if e["type"] == "way":
        return [[xy(p["lat"], p["lon"]) for p in e.get("geometry", [])]]
    T = [[xy(p["lat"], p["lon"]) for p in m["geometry"] if p] for m in e.get("members", []) if m.get("geometry") and m.get("role") != "inner"]
    T = [t for t in T if len(t) > 1]; sal = []
    while T:
        a = T.pop(0); sigue = True
        while sigue and a[0] != a[-1]:
            sigue = False
            for i, t in enumerate(T):
                if t[0] == a[-1]: a += T.pop(i)[1:]
                elif t[-1] == a[-1]: a += T.pop(i)[::-1][1:]
                elif t[-1] == a[0]: a = T.pop(i)[:-1] + a
                elif t[0] == a[0]: a = T.pop(i)[::-1][:-1] + a
                else: continue
                sigue = True; break
        sal.append(a)
    return sal

def main():
    d = {"bounds": [W, S, E, N], "playa_centro": xy(*PLAYA), "info": {}}
    try:
        d["terrain"], d["nivel"], d["info"]["parte_llana"] = relieve()
    except Exception as e:
        print("MDT del lago:", str(e)[:200])
    d["agua"], d["arena"], d["vias"], d["sitios"], d["verde"] = [], [], [], [], []
    casas_osm = []
    for e in osm():
        if "building" in e.get("tags", {}) and e["type"] == "way" and len(e.get("geometry", [])) > 3:
            q = e["tags"]; niv = float(q["building:levels"]) if q.get("building:levels", "").isdigit() else 1
            casas_osm.append({"id": "osm" + str(e["id"]), "points": anillos(e)[0][:-1], "floors": niv, "height": niv * 3.1 + .4, "tipo": q["building"], "name": q.get("name", "")})
        t = e.get("tags", {}); c = e.get("bounds")
        pto = xy(e["lat"], e["lon"]) if "lat" in e else (xy((c["minlat"] + c["maxlat"]) / 2, (c["minlon"] + c["maxlon"]) / 2) if c else None)
        if t.get("natural") == "water" or t.get("water"):
            d["agua"] += anillos(e)
        elif t.get("natural") in ("beach", "sand") or t.get("leisure") == "beach_resort":
            d["arena"] += [{"nombre": t.get("name", ""), "tipo": t.get("natural") or t.get("leisure"), "p": a} for a in anillos(e)] if e["type"] != "node" else [{"nombre": t.get("name", ""), "tipo": "punto", "p": [pto]}]
        elif "highway" in t and e["type"] == "way":
            d["vias"].append({"kind": t["highway"], "name": t.get("name", ""), "points": anillos(e)[0]})
        elif t.get("natural") in ("wood", "scrub", "tree") or t.get("landuse") in ("forest", "grass", "orchard"):
            d["verde"].append({"tipo": t.get("natural") or t.get("landuse"), "p": anillos(e)[0] if e["type"] == "way" else [pto]})
        elif any(k in t for k in ("leisure", "sport", "amenity", "tourism", "man_made", "shop", "emergency")) and pto:
            d["sitios"].append({"tipo": next(t[k] for k in ("leisure", "amenity", "tourism", "man_made", "shop", "emergency", "sport") if k in t), "deporte": t.get("sport", ""), "nombre": t.get("name", ""), "c": pto,
                                "p": anillos(e)[0] if e["type"] == "way" else []})
    d["edificios"], d["arboles"] = lee("lago_edificios.json"), lee("lago_arboles.json")
    centro = lambda b: (sum(p[0] for p in b["points"]) / len(b["points"]), sum(p[1] for p in b["points"]) / len(b["points"]))
    ya = [centro(b) for b in d["edificios"]]
    d["edificios"] += [b for b in casas_osm if all(math.dist(centro(b), q) > 8 for q in ya)]
    d["info"]["foto"] = foto((W, S, E, N), 1400, 2590, "lago.jpg")
    la, lo = PLAYA
    d["foto_playa"] = [lo - 350 / K, la - 300 / 111000, lo + 350 / K, la + 300 / 111000]
    d["info"]["foto_playa"] = foto(d["foto_playa"], 2100, 1800, "playita.jpg")
    json.dump(d, open(OUT / "lago.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    r = {k: len(v) for k, v in d.items() if isinstance(v, list)}
    # ficha corta para comprobar a simple vista que el sector ha salido bien
    json.dump({"nivel": d.get("nivel"), "info": d["info"], "cuenta": r, "arena": d["arena"], "sitios": [{k: s[k] for k in ("tipo", "deporte", "nombre", "c")} for s in d["sitios"]]},
              open(OUT / "lago_ficha.json", "w", encoding="utf-8"), ensure_ascii=False)
    caja = lambda P: [round(min(p[0] for p in P)), round(min(p[1] for p in P)), round(max(p[0] for p in P)), round(max(p[1] for p in P)), len(P)]
    print("::notice title=Orilla::" + json.dumps({"agua": [caja(a) for a in d["agua"]], "arena": [[a["nombre"], a["tipo"], caja(a["p"])] for a in d["arena"]]}, ensure_ascii=False))
    print("::notice title=Instalaciones::" + "; ".join(f"{s['tipo']} {s['deporte']} {s['nombre']} {s['c'][0]:.0f},{s['c'][1]:.0f}" for s in d["sitios"]))
    print(f"::notice title=Playita::nivel {d.get('nivel')}, {r}, {d['info']}")
if __name__ == "__main__":
    main()
