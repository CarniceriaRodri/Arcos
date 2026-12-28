"""Consulta a OpenStreetMap con memoria: si hoy no responde ningún servidor, sirve la última respuesta buena."""
import json, time, urllib.parse, urllib.request
from pathlib import Path
SERVIDORES = ("https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter")
UA = {"User-Agent": "Arcos3D/2.0 (public geographic data viewer)", "Accept": "*/*"}

def overpass(q, nombre, tope=300):
    memoria = Path("data/cache") / f"osm_{nombre}.json"
    fin = time.time() + tope
    for ep in SERVIDORES * 3:
        queda = fin - time.time()
        if queda < 15:
            break
        try:
            r = json.loads(urllib.request.urlopen(urllib.request.Request(ep, headers=UA, data=urllib.parse.urlencode({"data": q}).encode()), timeout=min(110, queda)).read())["elements"]
            if r:
                memoria.parent.mkdir(parents=True, exist_ok=True)
                memoria.write_text(json.dumps(r), encoding="utf-8")
                return r
        except Exception as e:
            print("Overpass:", str(e)[:120])
            time.sleep(5)
    if memoria.exists():
        print(f"::warning title=OpenStreetMap::sin respuesta para {nombre}; se usan los datos guardados")
        return json.loads(memoria.read_text(encoding="utf-8"))
    print(f"::warning title=OpenStreetMap::sin respuesta para {nombre} y sin datos guardados")
    return []

def responde(servidor, puerto=443, t=8):
    """¿Contesta el servidor? El del Catastro suele cerrar la puerta a las máquinas de GitHub, y esperar costaba veinte minutos."""
    import socket
    for _ in range(2):
        try:
            socket.create_connection((servidor, puerto), t).close()
            return True
        except OSError:
            time.sleep(1)
    print(f"::notice title=Sin respuesta::{servidor}; se usan los datos guardados")
    return False
