#!/usr/bin/env python3
"""Sitúa los comercios del censo (data/comercios/censo.json) en su portal del Catastro y añade los de OpenStreetMap.
Salida: data/comercios.json. Nada se coloca a ojo: sin portal o punto fiable, queda POR CONFIRMAR y no se dibuja."""
import difflib, io, json, math, re, sys, time, unicodedata, urllib.parse, urllib.request, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from comun import overpass, responde
LAT0, LON0 = 36.753, -5.810
K = 111000 * math.cos(math.radians(LAT0))
UA = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}
OUT = Path("data")
VACIAS = {"calle", "cl", "c", "avenida", "av", "avda", "plaza", "pl", "pz", "pza", "de", "del", "la", "las", "los", "el", "paseo", "ps", "cuesta", "carretera", "cr", "ct", "don", "y"}

def xy(lat, lon):
    return round((lon - LON0) * K, 1), round(-(lat - LAT0) * 111000, 1)
def llano(s):
    return re.sub(r"[^a-z0-9 ]+", " ", unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode().lower())
def clave(s):
    return " ".join(p for p in llano(s).split() if p not in VACIAS)
def baja(url, t=180, data=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA, data=data), timeout=t).read()
fin = lambda e: e.tag.split("}")[-1]

def portales():
    """{clave de la vía: [(número, lat, lon)]} con las direcciones INSPIRE del Catastro (municipio 53006)."""
    cache = OUT / "cache" / "direcciones.zip"
    crudo = cache.read_bytes() if cache.exists() else b""
    base = "https://www.catastro.hacienda.gob.es/INSPIRE/Addresses/53/" + urllib.parse.quote("53006-ARCOS DE LA FRONTERA") + "/A.ES.SDGC.AD.53006.zip"
    for i in range(2 if crudo[:2] == b"PK" or responde("www.catastro.hacienda.gob.es") else 0):
        if crudo[:2] == b"PK":
            break
        try:
            crudo = baja(base, 75)
        except Exception as e:
            print("Direcciones del Catastro:", str(e)[:120]); time.sleep(10 * (i + 1))
    if crudo[:2] != b"PK":
        return {}
    cache.parent.mkdir(parents=True, exist_ok=True); cache.write_bytes(crudo)
    from pyproj import Transformer
    geo = Transformer.from_crs("EPSG:25830", "EPSG:4326", always_xy=True)
    z = zipfile.ZipFile(io.BytesIO(crudo)); vias, dirs = {}, []
    for n in z.namelist():
        if not n.lower().endswith(".gml"):
            continue
        r = ET.fromstring(z.read(n))
        for e in r.iter():
            idd = next((v for k, v in e.attrib.items() if k.endswith("}id")), "")
            if fin(e) == "ThoroughfareName":
                vias[idd] = next((y.text for y in e.iter() if fin(y) == "text" and y.text), "")
            elif fin(e) == "Address":
                p = next((y.text for y in e.iter() if fin(y) == "pos" and y.text), None)
                d = next((y.text for y in e.iter() if fin(y) == "designator" and y.text), "")
                h = [v.split("#")[-1] for y in e.iter() if fin(y) == "component" for k, v in y.attrib.items() if k.endswith("href")]
                if p:
                    dirs.append((d, p, h))
    sal = {}
    for d, p, h in dirs:
        v = next((vias[k] for k in h if k in vias), None)
        m = re.match(r"\s*0*(\d+)", d or "")
        if not v or not m:
            continue
        a, b = map(float, p.split()[:2]); lon, lat = geo.transform(a, b)
        sal.setdefault(clave(v), []).append((int(m.group(1)), lat, lon))
    print(f"Portales del Catastro: {sum(map(len, sal.values()))} en {len(sal)} vías")
    return sal

def cartociudad(via, numero):
    """Portal de CartoCiudad (IGN): devuelve (número hallado, lat, lon) o nada."""
    q = f"{via} {numero}, Arcos de la Frontera, Cádiz"
    if q in SITUADOS:
        return SITUADOS[q]
    if CAIDA[0] >= 3:                      # el servicio no responde: no se insiste
        return None
    try:
        r = baja("https://www.cartociudad.es/geocoder/api/geocoder/findJsonp?" + urllib.parse.urlencode({"q": q, "type": "portal"}), 15).decode("utf-8")
        d = json.loads(r[r.index("(") + 1:r.rindex(")")] if r.lstrip()[:1] not in "{[" else r)
        d = d[0] if isinstance(d, list) else d
        if d and "arcos de la frontera" in llano(d.get("muni", "")) and d.get("lat"):
            a, b = clave(d.get("address", "")), clave(via)
            if b and (set(b.split()) & set(a.split())) and difflib.SequenceMatcher(None, re.sub(r"\d+", "", a).strip(), b).ratio() > .6:
                SITUADOS[q] = (int(d.get("portalNumber") or 0), float(d["lat"]), float(d["lng"])); CAIDA[0] = 0
                return SITUADOS[q]
        FALLOS.append(f"{q}: {str(d)[:90]}")
    except Exception as e:
        FALLOS.append(f"{q}: {str(e)[:90]}")
        CAIDA[0] += "timed out" in str(e) or "urlopen" in str(e) or "HTTP Error 5" in str(e)
    return None
FALLOS, CAIDA, MEMORIA = [], [0], OUT / "cache" / "portales.json"   # lo ya situado no se vuelve a preguntar
SITUADOS = {k: tuple(v) for k, v in json.load(open(MEMORIA)).items()} if MEMORIA.exists() else {}

def osm():
    B = "(area.a)"
    q = (f'[out:json][timeout:150];area["name"="Arcos de la Frontera"]["admin_level"="8"]->.a;(nwr[shop][name]{B};nwr[craft][name]{B};nwr[office][name]{B};nwr[healthcare][name]{B};'
         f'nwr[amenity~"^(restaurant|bar|cafe|fast_food|pub|nightclub|ice_cream|pharmacy|bank|fuel|car_wash|dentist|clinic|veterinary|driving_school|cinema|marketplace)$"][name]{B};'
         f'nwr[tourism~"^(hotel|guest_house|hostel|apartment|camp_site)$"][name]{B};nwr[leisure~"^(sports_centre|fitness_centre)$"][name]{B};);out center tags;')
    return overpass(q, "comercios")

def main():
    censo = json.load(open(OUT / "comercios" / "censo.json", encoding="utf-8"))
    P, E = portales(), osm()
    fuera = {clave(n) for n in censo["retirados"]}
    puntos = []
    for e in E:
        t, c = e.get("tags", {}), e.get("center") or e
        if "lat" in c:
            puntos.append((clave(t["name"]), t, c["lat"], c["lon"], f"{e['type']}/{e['id']}"))
    lista, usados = [], set()
    for c in censo["comercios"]:
        c = dict(c); k = clave(c["nombre"])
        if k in fuera:
            continue
        o = next((p for p in puntos if p[0] == k), None) or next((p for p in puntos if difflib.SequenceMatcher(None, p[0], k).ratio() > .86), None)
        v = clave(c["via"]); hall = P.get(v) or next((P[q] for q in P if v and (set(v.split()) == set(q.split()) or difflib.SequenceMatcher(None, q, v).ratio() > .9)), None)
        if hall and c["numero"]:
            n = int(re.match(r"\d+", c["numero"]).group()); m = min(hall, key=lambda h: (abs(h[0] - n) + (50 if (h[0] - n) % 2 else 0)))
            c["x"], c["z"] = xy(m[1], m[2]); c["estado"] = "CONFIRMADO" if m[0] == n else ("UBICACIÓN PROBABLE" if abs(m[0] - n) <= 4 else "POR CONFIRMAR"); c["situado"] = f"Catastro, portal {m[0]}"
        if "lat" in c:                          # coordenadas publicadas por el propio local o un directorio
            c["x"], c["z"] = xy(c.pop("lat"), c.pop("lon")); c["estado"] = "UBICACIÓN PROBABLE"; c["situado"] = "coordenadas públicas"
        if "x" not in c and c["via"] and c["numero"] and not re.search(r"\bkm\b", c["via"]):
            n = int(re.match(r"\d+", c["numero"]).group()); g = None
            for k in (n, n + 2, n - 2, n + 4, n - 4):       # si ese portal no consta, el vecino de la misma acera
                if k > 0 and not g:
                    g = cartociudad(c["via"], str(k))
            if g:
                c["x"], c["z"] = xy(g[1], g[2]); c["estado"] = "CONFIRMADO" if g[0] == n else ("UBICACIÓN PROBABLE" if abs(g[0] - n) <= 4 else "POR CONFIRMAR"); c["situado"] = f"CartoCiudad, portal {g[0]}"
        if o:
            usados.add(o[4]); x, z = xy(o[2], o[3])
            if "x" not in c or c["estado"] != "CONFIRMADO":
                c["x"], c["z"] = x, z; c["estado"] = "CONFIRMADO" if c["via"] else "UBICACIÓN PROBABLE"; c["situado"] = "OpenStreetMap " + o[4]
        if c.pop("verificar", False) and not o and c.get("x") is not None:
            c["estado"] = "POR CONFIRMAR"  # solo consta en directorios: se sabe dónde, no si sigue abierto
        lista.append(c)
    for k, t, la, lo, i in puntos:
        if i in usados or k in fuera or any(clave(c["nombre"]) == k for c in lista):
            continue
        x, z = xy(la, lo); act = next((t[q] for q in ("shop", "craft", "healthcare", "amenity", "tourism", "leisure", "office") if t.get(q)), "")
        if act in ("pharmacy", "chemist") and any("x" in c and c["actividad"] == "farmacia" and math.hypot(c["x"] - x, c["z"] - z) < 45 for c in lista):
            continue  # la misma farmacia, con otro nombre en el mapa
        cerrado = any(q.startswith(("disused", "abandoned", "was:")) for q in t)
        lista.append(dict(id="osm-" + i.replace("/", "-"), nombre=t["name"], actividad=act, via=t.get("addr:street", ""), numero=t.get("addr:housenumber", ""), zona="", fuente="OpenStreetMap",
                          fuente_direccion="OpenStreetMap", estado="POSIBLEMENTE CERRADO" if cerrado else "UBICACIÓN PROBABLE", situado="OpenStreetMap " + i, x=x, z=z, horario=t.get("opening_hours", "")))
    MEMORIA.parent.mkdir(parents=True, exist_ok=True); json.dump(SITUADOS, open(MEMORIA, "w"), ensure_ascii=False)
    cuenta = {}
    for c in lista:
        cuenta[c["estado"]] = cuenta.get(c["estado"], 0) + 1
    json.dump({"cuenta": cuenta, "comercios": lista}, open(OUT / "comercios.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    if FALLOS:
        print(f"::warning title=Portales sin situar::{len(FALLOS)}: " + " | ".join(FALLOS[:12]))
    print("::notice title=Comercios situados::" + "; ".join(f"{c['nombre']} [{c['estado'][:5]}] {c['x']:.0f},{c['z']:.0f}" for c in lista if "x" in c and not c["id"].startswith("osm"))[:3500])
    print("::notice title=Comercios de OSM::" + "; ".join(f"{c['nombre']}/{c['actividad']}" for c in lista if c["id"].startswith("osm"))[:3500])
    print(f"::notice title=Comercios::{len(lista)} en total: {cuenta}")
if __name__ == "__main__":
    main()
