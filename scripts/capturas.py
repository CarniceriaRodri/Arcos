"""Incorpora al visor un Zip exportado por captura.html: python scripts/capturas.py archivo.zip
Solo publica las fachadas enderezadas; las fotos originales no se copian al repositorio."""
import json, re, sys, zipfile
from pathlib import Path
DEST = Path(__file__).resolve().parent.parent / "data" / "capturas"
indice = {f["clave"]: f for f in json.loads((DEST / "index.json").read_text())}
with zipfile.ZipFile(sys.argv[1]) as z:
    for p in json.loads(z.read("capturas.json"))["paredes"]:
        nombre = re.sub(r"[^A-Za-z0-9_-]", "_", p["clave"]) + ".jpg"
        (DEST / nombre).write_bytes(z.read(p["archivo"]))
        indice[p["clave"]] = {"clave": p["clave"], "a": p["a"], "b": p["b"], "alto": p["alto"], "img": nombre}
(DEST / "index.json").write_text(json.dumps(list(indice.values()), indent=1))
print(len(indice), "fachadas")
