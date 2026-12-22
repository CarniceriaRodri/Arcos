#!/usr/bin/env python3
"""Crea un índice de fotografías reutilizables de Arcos desde Wikimedia Commons."""
import json, time, urllib.parse, urllib.request, os, re

API = "https://commons.wikimedia.org/w/api.php"
CATEGORIES = [
    "Streets in Arcos de la Frontera",
    "Views of Arcos de la Frontera",
    "Houses in Arcos de la Frontera",
    "Conjunto histórico de Arcos de la Frontera",
]
HEADERS = {"User-Agent": "Arcos3D/1.0 (open cultural map; contact via GitHub)", "Accept": "application/json"}

def api(params):
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.loads(r.read().decode("utf-8"))

files = {}
for category in CATEGORIES:
    try:
        data = api({"action":"query","format":"json","list":"categorymembers",
                    "cmtitle":"Category:"+category,"cmtype":"file","cmlimit":"500"})
        for item in data.get("query",{}).get("categorymembers",[]):
            files[item["title"]] = category
        print(f"{category}: {len(data.get('query',{}).get('categorymembers',[]))} archivos")
    except Exception as exc:
        print("Categoría no disponible:", category, exc)

photos = []
titles = list(files)
for start in range(0, len(titles), 20):
    batch = titles[start:start+20]
    try:
        data = api({"action":"query","format":"json","prop":"imageinfo",
                    "iiprop":"url|extmetadata","iiurlwidth":"1200",
                    "titles":"|".join(batch)})
        for page in data.get("query",{}).get("pages",{}).values():
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata",{})
            def val(key):
                return re.sub(r"<[^>]+>", "", str(meta.get(key,{}).get("value",""))).strip()
            def coord(key):
                try: return float(val(key))
                except (ValueError,TypeError): return None
            lat, lon = coord("GPSLatitude"), coord("GPSLongitude")
            if not info.get("thumburl"):
                continue
            photos.append({
                "title": page.get("title","").replace("File:",""),
                "image": info.get("thumburl"),
                "page": info.get("descriptionurl",""),
                "author": val("Artist") or val("Credit"),
                "license": val("LicenseShortName"),
                "licenseUrl": val("LicenseUrl"),
                "lat": lat, "lon": lon,
                "category": files.get(page.get("title",""),"Arcos de la Frontera"),
            })
    except Exception as exc:
        print("Lote de fotografías no disponible:", exc)
    time.sleep(0.35)

photos.sort(key=lambda p: (p["lat"] is None, p["title"].lower()))
os.makedirs("data", exist_ok=True)
with open("data/photos.json","w",encoding="utf-8") as f:
    json.dump({"source":"Wikimedia Commons","count":len(photos),"photos":photos},
              f,ensure_ascii=False,separators=(",",":"))
print(f"Índice fotográfico: {len(photos)} imágenes; {sum(p['lat'] is not None and p['lon'] is not None for p in photos)} geolocalizadas")
