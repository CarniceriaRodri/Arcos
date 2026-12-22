#!/usr/bin/env python3
"""Genera el modelo geográfico de Arcos: Catastro INSPIRE, OSM, IGN MDT y PNOA."""
import json, math, os, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

S, W, N, E = 36.735, -5.835, 36.805, -5.715
LAT0, LON0 = 36.76, -5.80
HEADERS = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}
OUT = Path("data")
OUT.mkdir(exist_ok=True)

def xy(lat, lon):
    return [(lon-LON0)*111000*math.cos(math.radians(LAT0)), -(lat-LAT0)*111000]

def get(url, timeout=180):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()

def catastro_buildings():
    """Consulta WFS INSPIRE BU. Si el WFS no responde, se conserva OSM."""
    base = "https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx"
    attempts = [
        {"service":"WFS","version":"2.0.0","request":"GetFeature","typeNames":"BU.Building",
         "outputFormat":"application/json","srsName":"EPSG:4258","count":"10000",
         "bbox":f"{W},{S},{E},{N},urn:ogc:def:crs:EPSG::4258"},
        {"service":"WFS","version":"1.1.0","request":"GetFeature","typeName":"BU.Building",
         "outputFormat":"application/json","srsName":"EPSG:4258","maxFeatures":"10000",
         "bbox":f"{W},{S},{E},{N},EPSG:4258"},
        {"service":"WFS","version":"2.0.0","request":"GetFeature","typeNames":"BU:Building",
         "outputFormat":"application/json","srsName":"EPSG:4258","count":"10000",
         "bbox":f"{W},{S},{E},{N},urn:ogc:def:crs:EPSG::4258"},
    ]
    for params in attempts:
        try:
            url = base + "?" + urllib.parse.urlencode(params)
            raw = get(url, 120)
            data = json.loads(raw.decode("utf-8-sig"))
            features = data.get("features", [])
            if not features:
                continue
            result = []
            for feature in features:
                geom = feature.get("geometry") or {}
                props = feature.get("properties") or {}
                kind = geom.get("type")
                coords = geom.get("coordinates") or []
                polys = coords if kind == "MultiPolygon" else [coords] if kind == "Polygon" else []
                floors = None
                for key, value in props.items():
                    if "floor" in key.lower() and value not in (None, ""):
                        try:
                            floors = float(str(value).replace(",", "."))
                            break
                        except ValueError:
                            pass
                for poly in polys:
                    if not poly or not poly[0]:
                        continue
                    ring = poly[0]
                    points = [xy(p[1], p[0]) for p in ring if len(p) >= 2]
                    if len(points) >= 3:
                        result.append({
                            "id": str(feature.get("id", "catastro")),
                            "points": points[:-1] if points[0] == points[-1] else points,
                            "floors": floors,
                            "height": max(3.2, min(60, floors*3.1)) if floors else None,
                            "source": "Catastro INSPIRE",
                        })
            if result:
                print(f"Catastro INSPIRE: {len(result)} volúmenes de edificio")
                return result
        except Exception as exc:
            print("WFS Catastro no disponible en este intento:", str(exc)[:180])
            time.sleep(2)
    print("Aviso: Catastro WFS no devolvió geometrías; se usará la huella OSM.")
    return []

def osm_data():
    query = f"""[out:json][timeout:180];(way["building"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E}););out body geom;"""
    endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass.private.coffee/api/interpreter",
    ]
    raw = None
    for attempt in range(3):
        for endpoint in endpoints:
            try:
                req = urllib.request.Request(endpoint, data=urllib.parse.urlencode({"data":query}).encode(),
                    headers={**HEADERS, "Content-Type":"application/x-www-form-urlencoded"}, method="POST")
                with urllib.request.urlopen(req, timeout=210) as response:
                    candidate = json.loads(response.read().decode("utf-8"))
                if "elements" in candidate:
                    raw = candidate
                    print("OSM descargado desde", endpoint)
                    break
            except Exception as exc:
                print("Overpass:", str(exc)[:160])
                time.sleep(2)
        if raw is not None:
            break
        time.sleep(5*(attempt+1))
    if raw is None:
        raise SystemExit("No se pudo descargar OpenStreetMap.")
    buildings, roads = [], []
    for el in raw.get("elements", []):
        geom = el.get("geometry") or []
        tags = el.get("tags", {})
        if len(geom) < 2:
            continue
        pts = [xy(p["lat"], p["lon"]) for p in geom]
        if "building" in tags and len(pts) >= 4:
            levels = tags.get("building:levels")
            try:
                floors = float(levels) if levels else None
                height = float(tags.get("height", floors*3.1 if floors else 8))
            except (ValueError, TypeError):
                floors, height = None, 8
            buildings.append({"id":str(el["id"]), "points":pts[:-1] if pts[0]==pts[-1] else pts,
                "floors":floors, "height":max(3.2,min(60,height)), "source":"OpenStreetMap"})
        elif "highway" in tags:
            roads.append({"kind":tags.get("highway","residential"),"name":tags.get("name",""),
                          "points":pts})
    return buildings, roads

def get_pnoa():
    """Descarga una ortofoto PNOA ligera para cubrir el área de trabajo."""
    url = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({
        "SERVICE":"WMS","VERSION":"1.1.1","REQUEST":"GetMap",
        "LAYERS":"OI.OrthoimageCoverage","STYLES":"","SRS":"EPSG:4326",
        "BBOX":f"{W},{S},{E},{N}","WIDTH":"2048","HEIGHT":"1195",
        "FORMAT":"image/jpeg"
    })
    try:
        raw = get(url, 120)
        if raw[:2] != b"\xff\xd8":
            raise ValueError("El servicio no devolvió JPEG")
        (OUT/"ortho.jpg").write_bytes(raw)
        print(f"Ortofoto PNOA descargada ({len(raw)//1024} KB)")
        return True
    except Exception as exc:
        print("Ortofoto PNOA no disponible:", str(exc)[:180])
        return False

def get_terrain():
    """Intenta obtener el MDT05 oficial vía WCS; guarda una malla reducida."""
    try:
        import rasterio
        from rasterio.io import MemoryFile
    except Exception:
        print("Rasterio no instalado; se omite MDT.")
        return None
    base = "https://servicios.idee.es/wcs-inspire/mdt"
    try:
        caps = get(base+"?service=WCS&request=GetCapabilities&version=2.0.1", 90)
        root = ET.fromstring(caps)
        ids = [e.text for e in root.iter() if e.tag.split("}")[-1] == "CoverageId" and e.text]
        if not ids:
            raise ValueError("WCS no anuncia identificadores de cobertura")
        coverage = next((x for x in ids if "05" in x or "mdt" in x.lower()), ids[0])
        base_params = {"service":"WCS","version":"2.0.1","request":"GetCoverage",
                       "coverageId":coverage,"format":"image/tiff"}
        subsets = [
            ("Long", f"{W},{E}"), ("Lat", f"{S},{N}")
        ]
        for axis in (subsets, [("E",f"{W},{E}"),("N",f"{S},{N}")]):
            params = dict(base_params)
            for name, value in axis:
                params.setdefault("subset", [])
                params["subset"].append(f"{name}({value})")
            query = "&".join(urllib.parse.quote(k)+"="+urllib.parse.quote(v) for k,v in base_params.items())
            query += "".join("&subset="+urllib.parse.quote(v) for v in params["subset"])
            try:
                raw = get(base+"?"+query, 180)
                with MemoryFile(raw) as mem:
                    with mem.open() as ds:
                        band = ds.read(1, out_shape=(65,65))
                        nodata = ds.nodata
                        transform = ds.transform
                values = []
                for row in band.tolist():
                    values.append([None if (nodata is not None and abs(v-nodata)<1e-6) else round(float(v),1) for v in row])
                if any(v is not None for row in values for v in row):
                    print(f"Relieve IGN descargado: {coverage}, malla 65x65")
                    return {"width":65,"height":65,"values":values,"source":"IGN MDT05"}
            except Exception as exc:
                print("WCS MDT intento alternativo:", str(exc)[:150])
        raise ValueError("No se pudo interpretar la cobertura MDT")
    except Exception as exc:
        print("MDT IGN no disponible en esta ejecución:", str(exc)[:180])
        return None

osm_buildings, roads = osm_data()
cat_buildings = catastro_buildings()
# Catastro prevalece: completa los volúmenes; OSM conserva edificios ausentes en el WFS.
buildings = cat_buildings if cat_buildings else osm_buildings
if cat_buildings:
    def center(poly):
        return (sum(p[0] for p in poly)/len(poly), sum(p[1] for p in poly)/len(poly))
    cat_centres = [center(b["points"]) for b in cat_buildings]
    for b in osm_buildings:
        cx, cz = center(b["points"])
        if all(math.hypot(cx-x,cz-z)>5 for x,z in cat_centres):
            buildings.append(b)
    print(f"OSM añade huellas no presentes en Catastro: total {len(buildings)}")
for b in buildings:
    if not b.get("height"):
        b["height"] = 3.1*b["floors"] if b.get("floors") else 8
    b["height"] = max(3.2,min(60,float(b["height"])))
    if not b.get("floors"):
        b["heightEstimated"] = True

ortho_ok = get_pnoa()
terrain = get_terrain()
payload = {
    "source":{"buildings":"Dirección General del Catastro INSPIRE + OpenStreetMap",
              "roads":"© OpenStreetMap contributors","ortho":"PNOA IGN-CNIG","terrain":"IGN MDT05"},
    "center":[LAT0,LON0],"bounds":[W,S,E,N],
    "buildings":buildings,"roads":roads,
    "ortho":"./data/ortho.jpg" if ortho_ok else None,
    "terrain":terrain,
}
with open(OUT/"map.json","w",encoding="utf-8") as f:
    json.dump(payload,f,ensure_ascii=False,separators=(",",":"))
print(f"Modelo: {len(buildings)} edificios, {len(roads)} tramos de calle; ortofoto={'sí' if ortho_ok else 'no'}; MDT={'sí' if terrain else 'no'}")
