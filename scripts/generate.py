#!/usr/bin/env python3
"""Genera el modelo geográfico de Arcos: Catastro INSPIRE, OSM, IGN MDT y PNOA."""
import json, math, os, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

S, W, N, E = 36.738, -5.830, 36.768, -5.790
LAT0, LON0 = 36.753, -5.810
HEADERS = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}
OUT = Path("data")
OUT.mkdir(exist_ok=True)

# En despliegues de prueba reproducibles, reutilizar la cartografía validada del
# repositorio. Evita depender de índices externos que pueden caducar (p. ej.
# Overture/servicios geográficos) y conserva exactamente el mismo conjunto de
# edificios, calles y cotas ya versionado. Para regenerar datos desde fuentes,
# se deja sin definir (o 0); las pruebas de Render ponen ARCOS_USE_BASE_DATA=1.
_base_map = OUT / "base" / "map.json"
if os.environ.get("ARCOS_USE_BASE_DATA", "0") != "0" and _base_map.exists():
    _payload = json.loads(_base_map.read_text(encoding="utf-8"))
    _n = len(_payload.get("buildings", []))
    if _n < 5000 or not _payload.get("roads"):
        raise SystemExit(f"Cartografía base incompleta: {_n} edificios; no se publica.")
    (OUT / "map.json").write_text(
        json.dumps(_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8"
    )
    _base_ortho = OUT / "base" / "ortho.jpg"
    if _base_ortho.exists():
        (OUT / "ortho.jpg").write_bytes(_base_ortho.read_bytes())
    print(f"Cartografía base validada reutilizada: {_n} edificios y "
          f"{len(_payload['roads'])} tramos de calle; sin descargas externas.")
    raise SystemExit(0)

def xy(lat, lon):
    return [(lon-LON0)*111000*math.cos(math.radians(LAT0)), -(lat-LAT0)*111000]

def get(url, timeout=180):
    url = urllib.parse.quote(url, safe=":/?&=%+,;@#")
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()

def catastro_buildings():
    """Descarga edificios INSPIRE siguiendo el ATOM jerárquico (gerencia -> municipio)."""
    try:
        from pyproj import Transformer
        import io, zipfile
    except ImportError:
        print("Dependencias geográficas no instaladas; se omite Catastro.")
        return []

    to_geo = Transformer.from_crs("EPSG:25830", "EPSG:4326", always_xy=True)
    atom_root = "https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/ES.SDGC.BU.atom.xml"
    municipality = "53006"  # código Catastro (oficina 53 Jerez); INE es 11006
    zip_links = []
    visited = set()
    queue = [atom_root]

    # El feed general no contiene necesariamente entradas municipales:
    # enlaza primero a feeds de gerencias provinciales.
    while queue and len(visited) < 80 and not zip_links:
        feed_url = queue.pop(0)
        if feed_url in visited:
            continue
        visited.add(feed_url)
        try:
            raw_feed = get(feed_url, 120)
            feed = ET.fromstring(raw_feed)
        except Exception as exc:
            print("ATOM Catastro feed no disponible:", str(exc)[:140])
            continue

        for entry in feed.iter():
            if entry.tag.split("}")[-1] != "entry":
                continue
            title = next((x.text or "" for x in entry if x.tag.split("}")[-1] == "title"), "")
            links = [x.attrib.get("href", "") for x in entry
                     if x.tag.split("}")[-1] == "link" and x.attrib.get("href")]
            for href in links:
                full = urllib.parse.urljoin(feed_url, href)
                if municipality in (title + " " + full) and full.lower().split("?")[0].endswith(".zip"):
                    zip_links.append(full)
                elif (full.lower().split("?")[0].endswith(".xml") and "atom" in full.lower()
                      and "/buildings/" in full.lower() and full not in visited):
                    # Seguir feeds intermedios; limitar la búsqueda al árbol oficial.
                    queue.append(full)

    if not zip_links:
        # Ruta oficial conocida del paquete municipal (Arcos de la Frontera = 11006).
        zip_links.append("https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/53/"
                         + urllib.parse.quote("53006-ARCOS DE LA FRONTERA") + "/A.ES.SDGC.BU.53006.zip")
        print("ATOM sin ZIP en los feeds; se prueba la ruta oficial directa.")
    if zip_links:
        try:
            zip_url = zip_links[0]
            blob = b""
            _cache = OUT / "cache" / "catastro.zip"
            if _cache.exists() and _cache.read_bytes()[:2] == b"PK":
                blob = _cache.read_bytes()
                print(f"ZIP de Catastro tomado de la caché ({len(blob)//1024} KB)")
            for cand in ([] if blob else zip_links):
                for attempt in range(6):
                    try:
                        t0 = time.time()
                        head = get(cand, 150)
                        print(f"ZIP descargado en {time.time()-t0:.0f} s: {len(head)//1024} KB")
                        break
                    except Exception as exc:
                        head = b""
                        print(f"ZIP intento {attempt+1} fallido:", str(exc)[:100])
                        time.sleep(15*(attempt+1))
                if head[:2] == b"PK":
                    zip_url, blob = cand, head
                    _cache.parent.mkdir(parents=True, exist_ok=True)
                    _cache.write_bytes(blob)
                    break
                print("Respuesta no ZIP:", head[:200])
                time.sleep(20)
                print("No es ZIP:", cand)
            print("Paquete ATOM Catastro localizado:", zip_url)
            if blob[:2] != b"PK":
                print("Respuesta no ZIP (", len(blob), "bytes):", blob[:300])
                raise ValueError("el servidor no devolvió un ZIP")
            archive = zipfile.ZipFile(io.BytesIO(blob))
            members = archive.namelist()
            # buildingpart aporta las huellas de cada volumen constructivo;
            # building queda como respaldo cuando no exista esa capa.
            part_files = [n for n in members if n.lower().endswith(".buildingpart.gml")]
            building_files = [n for n in members if n.lower().endswith(".building.gml")]
            gml_files = part_files or building_files
            results, seen = [], set()

            for gml_name in gml_files:
                root = ET.fromstring(archive.read(gml_name))
                for member in root.iter():
                    if member.tag.split("}")[-1] not in ("featureMember", "member"):
                        continue
                    feature = next((el for el in member.iter()
                                    if el.tag.split("}")[-1].lower() in ("building", "buildingpart")), None)
                    if feature is None:
                        continue
                    fid = next((v for k, v in feature.attrib.items() if k.endswith("}id")),
                               str(len(results)))
                    if fid in seen:
                        continue
                    rings = []
                    for pos in feature.iter():
                        if pos.tag.split("}")[-1] != "posList" or not pos.text:
                            continue
                        nums = [float(v) for v in pos.text.split()]
                        dim = int(pos.attrib.get("srsDimension", "2"))
                        coords = list(zip(nums[::dim], nums[1::dim]))
                        if len(coords) >= 4:
                            rings.append(coords)
                    if not rings:
                        continue
                    # La geometría exterior suele ser el anillo con más vértices.
                    points = []
                    for ux, uy in max(rings, key=len):
                        lon, lat = to_geo.transform(ux, uy)
                        points.append(xy(lat, lon))
                    if len(points) > 3 and math.dist(points[0], points[-1]) < 0.05:
                        points.pop()
                    if len(points) < 3:
                        continue
                    seen.add(fid)
                    props = {el.tag.split("}")[-1].lower(): (el.text or "").strip()
                             for el in feature.iter() if el.text and len(el) == 0}
                    floors = None
                    height = None
                    for key in ("numberoffloorsaboveground", "numberoffloors", "floorsaboveground"):
                        try:
                            floors = float(props[key])
                            break
                        except (KeyError, ValueError):
                            pass
                    for key in ("heightaboveground", "height"):
                        try:
                            height = float(props[key])
                            break
                        except (KeyError, ValueError):
                            pass
                    if not height and floors:
                        height = floors * 3.1
                    results.append({"id": fid, "points": points, "floors": floors,
                                    "height": height, "source": "Catastro INSPIRE"})
            if results:
                print(f"Catastro ATOM: {len(results)} geometrías de edificio ({'buildingpart' if part_files else 'building'})")
                return results
            print("ATOM municipal descargado, pero no se extrajeron geometrías GML.")
        except Exception as exc:
            print("Error procesando ATOM Catastro:", str(exc)[:180])
    else:
        print(f"ATOM Catastro: no se encontró ZIP municipal {municipality} tras revisar {len(visited)} feeds.")

    # Respaldo WFS; no se considera prueba de cobertura completa si el servicio falla.
    to_utm = Transformer.from_crs("EPSG:4326", "EPSG:25830", always_xy=True)
    a, b = to_utm.transform(W, S), to_utm.transform(E, N)
    xmin, xmax = sorted((a[0], b[0]))
    ymin, ymax = sorted((a[1], b[1]))
    tile = 1800.0
    results, seen = [], set()
    for x0 in [xmin + i * tile for i in range(math.ceil((xmax - xmin) / tile))]:
        for y0 in [ymin + i * tile for i in range(math.ceil((ymax - ymin) / tile))]:
            x1, y1 = min(x0 + tile, xmax), min(y0 + tile, ymax)
            params = {"service": "WFS", "version": "2.0.0", "request": "GetFeature",
                      "typenames": "BU.BUILDING", "srsname": "EPSG::25830",
                      "bbox": f"{x0},{y0},{x1},{y1},EPSG::25830"}
            try:
                url = "https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?" + urllib.parse.urlencode(params)
                root = ET.fromstring(get(url, 90))
                for member in root.iter():
                    if member.tag.split("}")[-1] not in ("featureMember", "member"):
                        continue
                    feature = next((el for el in member.iter()
                                    if el.tag.split("}")[-1].lower() == "building"), None)
                    if feature is None:
                        continue
                    fid = next((v for k, v in feature.attrib.items() if k.endswith("}id")),
                               str(len(results)))
                    if fid in seen:
                        continue
                    pos = next((el for el in feature.iter()
                                if el.tag.split("}")[-1] == "posList" and el.text), None)
                    if pos is None:
                        continue
                    nums = [float(v) for v in pos.text.split()]
                    dim = int(pos.attrib.get("srsDimension", "2"))
                    coords = list(zip(nums[::dim], nums[1::dim]))
                    if len(coords) < 4:
                        continue
                    points = []
                    for ux, uy in coords:
                        lon, lat = to_geo.transform(ux, uy)
                        points.append(xy(lat, lon))
                    if len(points) > 3 and math.dist(points[0], points[-1]) < 0.05:
                        points.pop()
                    if len(points) >= 3:
                        seen.add(fid)
                        results.append({"id": fid, "points": points, "floors": None,
                                        "height": None, "source": "Catastro INSPIRE"})
            except Exception as exc:
                print("Catastro WFS tesela:", str(exc)[:120])
                time.sleep(1)
    print(f"Catastro INSPIRE WFS: {len(results)} edificios")
    return results

PARQUES = []

def osm_data():
    query = f"""[out:json][timeout:180];(way["building"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E});way["leisure"~"^(park|garden)$"]({S},{W},{N},{E});way["landuse"~"^(recreation_ground|village_green)$"]({S},{W},{N},{E}););out body geom;"""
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
        print("OpenStreetMap no disponible: se usarán los datos guardados.")
        return [], []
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
            ow = tags.get("oneway")
            if ow == "-1":
                roads[-1]["oneway"] = -1
            elif ow in ("yes", "1", "true") or (tags.get("junction") == "roundabout" and ow != "no"):
                roads[-1]["oneway"] = 1
        elif (tags.get("leisure") or tags.get("landuse")) and len(pts) >= 4:
            PARQUES.append(pts[:-1] if pts[0] == pts[-1] else pts)
    return buildings, roads

def osm_pois():
    """Comercios, hostelería y servicios de OpenStreetMap (solo los que tienen nombre)."""
    q = (f"[out:json][timeout:120];(nwr[shop]({S},{W},{N},{E});"
         f'nwr[amenity~"^(restaurant|bar|cafe|fast_food|pharmacy|bank|fuel|marketplace|post_office|townhall|police|school|clinic|hospital)$"]({S},{W},{N},{E});'
         f'nwr[tourism~"^(hotel|guest_house|hostel|museum|information|viewpoint)$"]({S},{W},{N},{E}););out center tags;')
    for endpoint in ("https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter",
                     "https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"):
        try:
            req = urllib.request.Request(endpoint, data=urllib.parse.urlencode({"data": q}).encode(),
                headers={**HEADERS, "Content-Type": "application/x-www-form-urlencoded"}, method="POST")
            with urllib.request.urlopen(req, timeout=150) as response:
                raw = json.loads(response.read().decode("utf-8"))
            out = []
            for el in raw.get("elements", []):
                tags, c = el.get("tags", {}), el.get("center") or el
                if not tags.get("name") or "lat" not in c:
                    continue
                x, z = xy(c["lat"], c["lon"])
                out.append({"x": round(x, 1), "z": round(z, 1), "name": tags["name"],
                            "kind": tags.get("shop") or tags.get("amenity") or tags.get("tourism")})
            print(f"Comercios y servicios OSM: {len(out)}")
            return out
        except Exception as exc:
            print("Overpass (comercios):", str(exc)[:160])
            time.sleep(10)
    return []

def get_pnoa():
    """Descarga una ortofoto PNOA ligera para cubrir el área de trabajo."""
    url = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({
        "SERVICE":"WMS","VERSION":"1.1.1","REQUEST":"GetMap",
        "LAYERS":"OI.OrthoimageCoverage","STYLES":"","SRS":"EPSG:4326",
        "BBOX":f"{W},{S},{E},{N}","WIDTH":"4096","HEIGHT":"2390",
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
        print("Coberturas WCS IGN:", ", ".join(ids[:12]))
        coverage = next((x for x in ("Elevacion4258_5","Elevacion4258_25","Elevacion4258_200") if x in ids), ids[0])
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
                        band = ds.read(1, out_shape=(241,241))
                        nodata = ds.nodata
                        transform = ds.transform
                values = []
                for row in band.tolist():
                    values.append([None if ((nodata is not None and abs(v-nodata)<1e-6) or not (-20 < v < 2500) or v != v) else round(float(v),1) for v in row])
                _ok = [v for row in values for v in row if v is not None]
                if _ok:
                    print(f"MDT: {len(_ok)} de {241*241} celdas válidas, cota {min(_ok):.0f}–{max(_ok):.0f} m; nodata={nodata}; transform={transform}")
                if any(v is not None for row in values for v in row):
                    print(f"Relieve IGN descargado: {coverage}, malla 241x241")
                    return {"width":241,"height":241,"values":values,"source":f"IGN WCS {coverage}"}
            except Exception as exc:
                print("WCS MDT intento alternativo:", str(exc)[:150])
        raise ValueError("No se pudo interpretar la cobertura MDT")
    except Exception as exc:
        print("MDT IGN no disponible en esta ejecución:", str(exc)[:180])
        return None

osm_buildings, roads = osm_data()
import sys; sys.path.insert(0, str(Path(__file__).parent))
from comun import responde
# sin Catastro a mano se va directo a la copia guardada en data/base (misma fuente)
cat_buildings = catastro_buildings() if (OUT / "cache" / "catastro.zip").exists() or responde("www.catastro.hacienda.gob.es") else []
# Catastro prevalece: completa los volúmenes; OSM conserva edificios ausentes en el WFS.
buildings = cat_buildings if cat_buildings else osm_buildings
if cat_buildings:
    def center(poly):
        return (sum(p[0] for p in poly)/len(poly), sum(p[1] for p in poly)/len(poly))
    cat_centres = [center(b["points"]) for b in cat_buildings]
    osm_centres = [(center(b["points"]),b) for b in osm_buildings]
    for cb,(cx,cz) in zip(cat_buildings,cat_centres):
        nearest = min(osm_centres,key=lambda item:math.hypot(cx-item[0][0],cz-item[0][1]),default=None)
        if nearest and math.hypot(cx-nearest[0][0],cz-nearest[0][1])<=8:
            ob=nearest[1]
            if cb.get("floors") is None and ob.get("floors"): cb["floors"]=ob["floors"]
            if cb.get("floors") != 0 and not cb.get("height") and ob.get("height"): cb["height"]=ob["height"]
    for b in osm_buildings:
        cx,cz=center(b["points"])
        if all(math.hypot(cx-x,cz-z)>8 for x,z in cat_centres):
            buildings.append(b)
    print(f"OSM completa alturas y huellas ausentes; total {len(buildings)}")
# Solo el área de trabajo: el paquete de Catastro cubre todo el municipio.
_x0, _z1 = xy(S, W)
_x1, _z0 = xy(N, E)
def _inside(b):
    cx = sum(p[0] for p in b["points"]) / len(b["points"])
    cz = sum(p[1] for p in b["points"]) / len(b["points"])
    return _x0 <= cx <= _x1 and _z0 <= cz <= _z1
total_antes = len(buildings)
# sector de la Playita (al este del mapa): se guarda aparte y el visor lo carga solo al acercarse
_ax, _az = xy(36.7740, -5.7905); _bx, _bz = xy(36.7540, -5.7655)
json.dump([b for b in buildings if _x1 < sum(p[0] for p in b["points"])/len(b["points"]) <= _bx and _az <= sum(p[1] for p in b["points"])/len(b["points"]) <= _bz],
          open(OUT/"lago_edificios.json", "w", encoding="utf-8"), ensure_ascii=False)
buildings = [b for b in buildings if _inside(b)]
_base = OUT / "base" / "map.json"
if len(buildings) < 5000 and _base.exists():
    _prev = json.load(open(_base, encoding="utf-8"))
    buildings = _prev["buildings"]
    print(f"Catastro no disponible: se usan los {len(buildings)} edificios guardados en data/base (versión anterior).")
print(f"Recorte al área de trabajo: {len(buildings)} de {total_antes} edificios")
for b in buildings:
    if not b.get("height"):
        b["height"] = 3.1*b["floors"] if b.get("floors") else 8
    b["height"] = max(3.2,min(60,float(b["height"])))
    if not b.get("floors"):
        b["heightEstimated"] = True

# Respaldo: si una fuente falla, se conserva lo guardado en data/base.
_saved = json.load(open(_base, encoding="utf-8")) if _base.exists() else {}
if not roads:
    roads = _saved.get("roads") or []
    print(f"Calles tomadas de data/base: {len(roads)}")
if not roads:
    raise SystemExit("Sin calles de OpenStreetMap ni respaldo: no se publica.")
ortho_ok = get_pnoa()
_ortho_base = OUT / "base" / "ortho.jpg"
if not ortho_ok and _ortho_base.exists():
    (OUT/"ortho.jpg").write_bytes(_ortho_base.read_bytes())
    ortho_ok = True
    print("Ortofoto tomada de data/base")
terrain = get_terrain()
if not terrain and _saved.get("terrain"):
    terrain = _saved["terrain"]
    terrain.pop("ortho", None)
    print("Relieve tomado de data/base")
payload = {
    "source":{"buildings":"Dirección General del Catastro INSPIRE + OpenStreetMap",
              "roads":"© OpenStreetMap contributors","ortho":"PNOA IGN-CNIG","terrain":"IGN MDT (WCS inspire)"},
    "center":[LAT0,LON0],"bounds":[W,S,E,N],
    "buildings":buildings,"roads":roads,"pois":osm_pois(),"parques":PARQUES,
    "ortho":"./data/ortho.jpg" if ortho_ok else None,
    "terrain":terrain,
}
with open(OUT/"map.json","w",encoding="utf-8") as f:
    json.dump(payload,f,ensure_ascii=False,separators=(",",":"))
print(f"Modelo: {len(buildings)} edificios, {len(roads)} tramos de calle; ortofoto={'sí' if ortho_ok else 'no'}; MDT={'sí' if terrain else 'no'}")

_min = int(os.environ.get("MIN_BUILDINGS", "0"))
if len(buildings) < _min:
    raise SystemExit(f"Solo {len(buildings)} edificios (mínimo {_min}): no se publica una versión degradada.")
