#!/usr/bin/env python3
"""Piscinas de todo el pueblo, buscadas por su color en la ortofoto PNOA del IGN (CC BY 4.0), a 25 cm por píxel.
Uso: piscinas.py data/map.json -> data/piscinas.json. Las de El Santiscal las busca santiscal.py con el mismo criterio."""
import json, math, sys, time, urllib.parse, urllib.request
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image

LAT, LON, K = 36.753, -5.81, 111000 * math.cos(math.radians(36.753))
TW, TD, RES, LADO, BORDE = 3558, 3330, .25, 1500, 24
UA = {"User-Agent": "Mozilla/5.0 (Arcos3D; https://github.com/CarniceriaRodri/Arcos)"}


def tesela(x0, z0, n):
    """cuadro de n x n píxeles con la esquina noroeste en (x0, z0)"""
    x1, z1 = x0 + n * RES, z0 + n * RES
    caja = f"{LON + x0 / K},{LAT - z1 / 111000},{LON + x1 / K},{LAT - z0 / 111000}"
    u = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({
        "SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap", "LAYERS": "OI.OrthoimageCoverage", "STYLES": "",
        "SRS": "EPSG:4326", "BBOX": caja, "WIDTH": n, "HEIGHT": n, "FORMAT": "image/jpeg"})
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90) as r:
                return np.asarray(Image.open(BytesIO(r.read())).convert("RGB")).astype(int)
        except Exception:
            if i == 2:
                raise
            time.sleep(3 * (i + 1))


def busca(I, sx=RES, sz=RES):
    """manchas de agua turquesa con forma de piscina: [columna, fila, largo, ancho, giro] en píxeles y metros"""
    R, G, B = I[..., 0], I[..., 1], I[..., 2]
    # turquesa viva o celeste clara; fuera las pistas azules (azul sin verde) y los tejados grises
    az = (B > 105) & (G > 95) & (B - R > 34) & (G - R > 20) & (B - G < 62)
    H, V = az.shape
    visto = np.zeros_like(az)
    fuera = []
    for k, i in zip(*np.nonzero(az)):
        if visto[k, i]:
            continue
        pila, L = [(k, i)], []
        visto[k, i] = True
        while pila:
            p, q = pila.pop()
            L.append((p, q))
            for s, t in ((p + 1, q), (p - 1, q), (p, q + 1), (p, q - 1)):
                if 0 <= s < H and 0 <= t < V and az[s, t] and not visto[s, t]:
                    visto[s, t] = True
                    pila.append((s, t))
        m2 = len(L) * sx * sz
        if not 8 <= m2 <= 700:
            continue
        A = np.array(L, float)
        c = A.mean(0)
        w, v = np.linalg.eigh(np.cov((A - c).T))
        e, u = v[:, 1], (A - c) @ v
        l, an = np.ptp(u[:, 1]) + 1, np.ptp(u[:, 0]) + 1
        if len(L) / (l * an) < .55 or l / an > 3.6 or an * sx < 2:
            continue
        fuera.append([c[1] + .5, c[0] + .5, l * sx, an * sx, math.atan2(e[0], e[1])])
    return fuera


def dentro(x, z, P):
    d, j = False, len(P) - 1
    for i in range(len(P)):
        (a, b), (c, e) = P[i][:2], P[j][:2]
        if (b > z) != (e > z) and x < (c - a) * (z - b) / (e - b) + a:
            d = not d
        j = i
    return d


def main(mapa):
    casas = [b["points"] for b in json.load(open(mapa, encoding="utf-8"))["buildings"] if len(b.get("points", [])) > 2]
    cajas = [(min(p[0] for p in P), max(p[0] for p in P), min(p[1] for p in P), max(p[1] for p in P), P) for P in casas]
    L, fallos, n = [], 0, int(LADO)
    x = -TW / 2
    while x < TW / 2:
        z = -TD / 2
        while z < TD / 2:
            try:
                for c, f, l, a, g in busca(tesela(x, z, n + BORDE)):
                    X, Z = x + c * RES, z + f * RES
                    if any(math.hypot(X - q["c"][0], Z - q["c"][1]) < 4 for q in L):
                        continue
                    if any(a0 < X < a1 and b0 < Z < b1 and dentro(X, Z, P) for a0, a1, b0, b1, P in cajas):
                        continue
                    L.append({"c": [round(X, 1), round(Z, 1)], "l": round(l, 1), "a": round(a, 1), "g": round(g, 2)})
            except Exception as e:
                fallos += 1
                print("tesela", round(x), round(z), str(e)[:120])
            z += n * RES
        x += n * RES
    Path(mapa).with_name("piscinas.json").write_text(json.dumps(L, separators=(",", ":")), encoding="utf-8")
    print(f"::notice title=Piscinas del pueblo::{len(L)} piscinas en la ortofoto; {fallos} teselas sin bajar")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/map.json")
