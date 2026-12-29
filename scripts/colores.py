#!/usr/bin/env python3
"""Color real de cada tejado y árbol, leído de la ortofoto PNOA (© IGN / CNIG, CC BY 4.0)."""
import io, json, math, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw

LAT0, LON0 = 36.753, -5.810
K = 111000 * math.cos(math.radians(LAT0))
# Paleta corta (pocas mallas en el móvil), con los tonos que se ven desde el aire en Arcos
TEJADOS = ["#a5503f", "#b9684c", "#8a4a3b", "#c08a6a", "#9c7a62", "#7d6a5a", "#b7a48e", "#d8cfbf",
           # medidos en las fotos de dron del casco: almagra de las azoteas y teja vieja
           "#8a443e", "#807163", "#6f6459",
           "#efece4", "#a9a9a6", "#85888a", "#63666a", "#6f8592", "#5f7a68", "#4a4a4c"]
COPAS = ["#2f4a26", "#3f6030", "#52743a", "#687f45", "#7d8a58", "#4f5a34"]

def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def mas_parecido(c, paleta):
    # pesa más el tono que la luz, para no confundir rojo en sombra con gris
    def d(p):
        q = rgb(p)
        l = sum(c) / 3 - sum(q) / 3
        return 0.6 * l * l + sum((c[i] - sum(c) / 3 - q[i] + sum(q) / 3) ** 2 for i in range(3)) * 3
    return min(paleta, key=d)

def mediana(pixeles):
    return tuple(sorted(p[i] for p in pixeles)[len(pixeles) // 2] for i in range(3))

def colorear(mapa, imagen):
    """imagen cubre exactamente mapa['bounds']."""
    w, s, e, n = mapa["bounds"]
    ancho, alto = imagen.size
    def px(x, z):
        return ((LON0 + x / K - w) / (e - w) * ancho, (n - (LAT0 - z / 111000)) / (n - s) * alto)
    tejados = copas = 0
    for b in mapa["buildings"]:
        P = [px(*p) for p in b["points"]]
        x0, y0 = int(min(p[0] for p in P)), int(min(p[1] for p in P))
        x1, y1 = int(max(p[0] for p in P)) + 1, int(max(p[1] for p in P)) + 1
        if x0 < 0 or y0 < 0 or x1 > ancho or y1 > alto:
            continue
        mascara = Image.new("1", (x1 - x0, y1 - y0))
        ImageDraw.Draw(mascara).polygon([(a - x0, c - y0) for a, c in P], fill=1)
        dentro = [p for p, m in zip(imagen.crop((x0, y0, x1, y1)).getdata(), mascara.getdata()) if m]
        if len(dentro) >= 6:
            b["roof"] = mas_parecido(mediana(dentro), TEJADOS)
            tejados += 1
    for t in mapa.get("trees", []):
        x, y = (int(v) for v in px(t[0], t[1]))
        if 2 <= x < ancho - 2 and 2 <= y < alto - 2:
            del t[3:]
            t.append(mas_parecido(mediana(list(imagen.crop((x - 2, y - 2, x + 3, y + 3)).getdata())), COPAS))
            copas += 1
    return tejados, copas

def ortofoto(bounds, lado=1800, n_teselas=4):
    w, s, e, n = bounds
    total = Image.new("RGB", (lado * n_teselas, lado * n_teselas))
    for i in range(n_teselas):
        for j in range(n_teselas):
            caja = (w + (e - w) * i / n_teselas, n - (n - s) * (j + 1) / n_teselas,
                    w + (e - w) * (i + 1) / n_teselas, n - (n - s) * j / n_teselas)
            url = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({
                "SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap", "LAYERS": "OI.OrthoimageCoverage",
                "STYLES": "", "SRS": "EPSG:4326", "BBOX": ",".join(map(str, caja)),
                "WIDTH": lado, "HEIGHT": lado, "FORMAT": "image/jpeg"})
            pedido = urllib.request.Request(url, headers={"User-Agent": "Arcos3D/2.0"})
            with urllib.request.urlopen(pedido, timeout=180) as r:
                total.paste(Image.open(io.BytesIO(r.read())).convert("RGB"), (i * lado, j * lado))
    return total

if __name__ == "__main__":
    Image.MAX_IMAGE_PIXELS = None
    mapa = json.load(open(sys.argv[1], encoding="utf-8"))
    tejados, copas = colorear(mapa, ortofoto(mapa["bounds"]))
    json.dump(mapa, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"::notice title=Colores::{tejados} tejados y {copas} árboles con color de la ortofoto")
