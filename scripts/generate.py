#!/usr/bin/env python3
"""Descarga geometrías OSM y genera un mapa local ligero para Arcos."""
import json, math, os, time, urllib.parse, urllib.request
# Ventana inicial centrada en el casco urbano y su entorno inmediato.
S,W,N,E=36.735,-5.835,36.805,-5.715
QUERY=f"""[out:json][timeout:180];(way["building"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E}););out body geom;"""
endpoints=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"]
raw=None
for endpoint in endpoints:
    try:
        req=urllib.request.Request(endpoint,data=urllib.parse.urlencode({"data":QUERY}).encode(),headers={"User-Agent":"Arcos3D/1.0 (public-data educational viewer)"})
        with urllib.request.urlopen(req,timeout=210) as response: raw=json.loads(response.read().decode("utf-8"))
        break
    except Exception as exc: print("Overpass falló:",endpoint,exc);time.sleep(2)
if raw is None: raise SystemExit("No se pudieron descargar datos de OpenStreetMap")
lat0,lon0=36.76,-5.80
def xy(lat,lon): return [(lon-lon0)*111000*math.cos(math.radians(lat0)), -(lat-lat0)*111000]
buildings=[]; roads=[]
for el in raw.get("elements",[]):
    geom=el.get("geometry") or []
    if len(geom)<2: continue
    pts=[xy(p["lat"],p["lon"]) for p in geom]
    tags=el.get("tags",{})
    if "building" in tags and len(pts)>=4:
        levels=tags.get("building:levels")
        try: height=float(tags.get("height",float(levels)*3 if levels else 8))
        except (ValueError,TypeError): height=8
        buildings.append({"id":int(el["id"])%1000000,"points":pts[:-1] if pts[0]==pts[-1] else pts,"height":max(4,min(45,height))})
    elif "highway" in tags:
        roads.append({"kind":tags.get("highway","residential"),"points":pts})
os.makedirs("data",exist_ok=True)
out={"source":"© OpenStreetMap contributors","center":[lat0,lon0],"buildings":buildings,"roads":roads}
with open("data/map.json","w",encoding="utf-8") as f: json.dump(out,f,separators=(",",":"),ensure_ascii=False)
print(f"Generados {len(buildings)} edificios y {len(roads)} tramos de calle")
if not buildings: raise SystemExit("La descarga no contiene edificios; no se publica un mapa vacío")
