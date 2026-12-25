#!/usr/bin/env python3
"""Ajusta la altura y el tipo de tejado de cada edificio con la nube de puntos LiDAR del PNOA.
Fuente: PNOA-LiDAR 2024, © Instituto Geográfico Nacional / CNIG (CC BY 4.0)."""
import json, math, sys
import numpy as np

LAT0, LON0 = 36.753, -5.810
CELDA = 10.0

def procesar(buildings, anillos, x, y, z, c):
    """anillos: huella de cada edificio en las coordenadas de la nube (metros)."""
    ok = ~np.isin(c, (7, 18))                      # fuera ruido
    x, y, z, c = x[ok], y[ok], z[ok], c[ok]
    x0, y0 = x.min(), y.min()
    ci, cj = ((x - x0) // CELDA).astype(np.int64), ((y - y0) // CELDA).astype(np.int64)
    ancho = int(cj.max()) + 1
    clave = ci * ancho + cj
    orden = np.argsort(clave, kind="stable")
    ordenadas = clave[orden]
    def cerca(ax, ay, bx, by):
        trozos = []
        for i in range(max(0, int((ax - x0) // CELDA)), int((bx - x0) // CELDA) + 1):
            j0, j1 = max(0, int((ay - y0) // CELDA)), min(ancho - 1, int((by - y0) // CELDA))
            if j1 < j0:
                continue
            a, b = np.searchsorted(ordenadas, (i * ancho + j0, i * ancho + j1 + 1))
            trozos.append(orden[a:b])
        return np.concatenate(trozos) if trozos else np.empty(0, dtype=np.int64)
    medidos = inclinados = 0
    for edificio, P in zip(buildings, anillos):
        P = np.asarray(P, float)
        (ax, ay), (bx, by) = P.min(0), P.max(0)
        if bx < x0 or by < y0 or ax > x.max() or ay > y.max():
            continue
        k = cerca(ax - 8, ay - 8, bx + 8, by + 8)
        if len(k) < 20:
            continue
        px, py, pz, pc = x[k], y[k], z[k], c[k]
        dentro = np.zeros(len(k), bool)
        for (x1, y1), (x2, y2) in zip(P, np.roll(P, -1, axis=0)):
            if y1 != y2:
                dentro ^= ((y1 > py) != (y2 > py)) & (px < (x2 - x1) * (py - y1) / (y2 - y1) + x1)
        if dentro.sum() < 8:
            continue
        suelo_clas = (pc == 2) & ~dentro
        suelo = np.median(pz[suelo_clas]) if suelo_clas.sum() >= 10 else np.percentile(pz, 5)
        techo = pz[dentro]
        alto = float(np.percentile(techo, 75) - suelo)
        if not 2.5 <= alto <= 45:
            continue
        edificio["height"] = round(max(3.2, alto), 1)
        edificio["lidar"] = True
        edificio.pop("heightEstimated", None)
        # Un tejado inclinado reparte los puntos en altura; una azotea los concentra
        alta = techo[techo > suelo + alto * 0.6]
        if len(alta) >= 8:
            reparto = float(np.percentile(alta, 80) - np.percentile(alta, 20))
            edificio["tejado"] = "inclinado" if 0.45 <= reparto <= 2.2 else "plano"
            inclinados += edificio["tejado"] == "inclinado"
        medidos += 1
    return medidos, inclinados

def main(ruta_mapa, rutas_laz):
    import laspy
    from pyproj import Transformer
    mapa = json.load(open(ruta_mapa, encoding="utf-8"))
    partes = [[], [], [], []]
    for ruta in rutas_laz:                     # una tesela de 2x2 km por fichero
        nube = laspy.read(ruta)
        for lista, dato in zip(partes, (nube.x, nube.y, nube.z, nube.classification)):
            lista.append(np.array(dato))
        del nube
    x, y, z, c = (np.concatenate(p) for p in partes)
    a_utm = Transformer.from_crs("EPSG:4326", "EPSG:25830", always_xy=True)
    k = 111000 * math.cos(math.radians(LAT0))
    anillos = []
    for b in mapa["buildings"]:
        lon = [LON0 + p[0] / k for p in b["points"]]
        lat = [LAT0 - p[1] / 111000 for p in b["points"]]
        anillos.append(np.column_stack(a_utm.transform(lon, lat)))
    medidos, inclinados = procesar(mapa["buildings"], anillos, x, y, z, c)
    if medidos < 500:
        raise SystemExit(f"LiDAR: solo {medidos} edificios medidos; se deja el mapa como estaba")
    mapa["source"]["lidar"] = "PNOA-LiDAR 2024 © IGN / CNIG (CC BY 4.0)"
    json.dump(mapa, open(ruta_mapa, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    alturas = [b["height"] for b in mapa["buildings"] if b.get("lidar")]
    print(f"::notice title=LiDAR::{medidos} edificios medidos, {inclinados} con tejado inclinado, "
          f"altura mediana {np.median(alturas):.1f} m, {len(x)} puntos de {len(rutas_laz)} ficheros")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
