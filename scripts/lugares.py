#!/usr/bin/env python3
"""Sitios con forma propia (gasolineras, cementerio, pistas, piscinas, parques infantiles, fuentes, monumentos, paradas…) de OpenStreetMap (ODbL).
Salida: data/lugares.json con su contorno en metros y las etiquetas que sirven para construirlos."""
import json, math, sys, time, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from lago import anillos, xy
UA = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}
B = "(36.7380,-5.8300,36.7740,-5.7770)"
UTILES = ("name", "brand", "operator", "sport", "surface", "religion", "building", "building:levels", "height", "material", "roof:shape", "historic", "memorial", "artwork_type",
          "amenity", "leisure", "landuse", "man_made", "tourism", "highway", "barrier", "power", "covered", "lit", "opening_hours", "shop", "natural", "water", "playground", "shelter_type", "attraction")

def baja():
    q = (f'[out:json][timeout:170];(nwr[amenity~"^(fuel|grave_yard|fountain|parking|bus_station|school|hospital|clinic|place_of_worship|townhall|theatre|marketplace|shelter|police|fire_station|community_centre|kindergarten|library|recycling|car_wash)$"]{B};'
         f'nwr[landuse~"^(cemetery|recreation_ground|allotments|greenhouse_horticulture)$"]{B};nwr[leisure]{B};nwr[historic]{B};nwr[man_made]{B};nwr[tourism~"^(artwork|viewpoint|museum|attraction|camp_site)$"]{B};'
         f'nwr[building~"^(roof|church|chapel|stadium|greenhouse|canopy|grandstand|castle|hospital|school|industrial|service)$"]{B};nwr[barrier~"^(city_wall|wall|retaining_wall)$"]{B};nwr[highway=bus_stop]{B};nwr[natural~"^(water|cliff)$"]{B};nwr[waterway]{B};nwr[power~"^(tower|substation)$"]{B};);out body geom;')
    for ep in ("https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter") * 2:
        try:
            r = urllib.request.urlopen(urllib.request.Request(ep, headers=UA, data=urllib.parse.urlencode({"data": q}).encode()), timeout=190).read()
            e = json.loads(r)["elements"]
            if e:
                return e
        except Exception as x:
            print("Overpass:", str(x)[:120]); time.sleep(8)
    return []

def main():
    L = []
    for e in baja():
        t = {k: v for k, v in e.get("tags", {}).items() if k in UTILES}
        if not t:
            continue
        if e["type"] == "node":
            P = [xy(e["lat"], e["lon"])]
        else:
            A = [a for a in anillos(e) if len(a) > 1]
            if not A:
                continue
            P = max(A, key=len)
        n = P[:-1] if len(P) > 2 and P[0] == P[-1] else P
        L.append({"id": f"{e['type'][0]}{e['id']}", "t": t, "c": [round(sum(p[0] for p in n) / len(n), 1), round(sum(p[1] for p in n) / len(n), 1)], "p": n if len(n) > 1 else [], "cerrado": len(P) > 2 and P[0] == P[-1]})
    json.dump(L, open("data/lugares.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    def caja(q):
        if not q["p"]:
            return ""
        return "x".join(str(round(max(p[k] for p in q["p"]) - min(p[k] for p in q["p"]))) for k in (0, 1)) + f"/{len(q['p'])}"
    grupos = {}
    for q in L:
        k = next((f"{a}={q['t'][a]}" for a in ("amenity", "leisure", "historic", "landuse", "tourism", "man_made", "building", "barrier", "highway", "natural", "power") if a in q["t"]), "otro")
        grupos.setdefault(k, []).append(q)
    txt = []
    for k, v in sorted(grupos.items(), key=lambda g: -len(g[1])):
        largo = k in ("highway=bus_stop", "amenity=parking", "barrier=wall", "power=tower", "leisure=swimming_pool", "building=industrial", "natural=cliff")
        txt.append(f"{k} ({len(v)})" + ("" if largo else ": " + ", ".join(f"{q['t'].get('name') or q['t'].get('sport') or ''}@{q['c'][0]:.0f},{q['c'][1]:.0f} {caja(q)}".strip() for q in v[:26])))
    txt = " | ".join(txt)
    for i in range(0, min(len(txt), 27000), 3400):          # la lista, troceada, para revisarla a simple vista
        print(f"::notice title=Lugares {i // 3400 + 1}::{txt[i:i + 3400]}")
if __name__ == "__main__":
    main()
