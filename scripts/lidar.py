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
        if (pc[dentro] == 6).sum() >= 8:           # solo puntos clasificados como edificio
            techo = pz[dentro & (pc == 6)]
            edificio["obra"] = True            # hay cubierta de verdad, no un patio ni un árbol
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

def relieve(terreno, este, norte, x, y, z, c):
    """Sustituye en la malla del terreno las cotas cubiertas por puntos de suelo (clase 2).
    este/norte: coordenadas en la nube de cada nodo de la malla."""
    s = c == 2
    gx, gy, gz = x[s], y[s], z[s]
    R = 6.0
    ci, cj = (gx // R).astype(np.int64), (gy // R).astype(np.int64)
    clave = ci * 10_000_000 + cj
    orden = np.argsort(clave, kind="stable")
    clave, gz = clave[orden], gz[orden]
    cambiados = 0
    for f, fila in enumerate(terreno["values"]):
        for k in range(len(fila)):
            i, j = int(este[f][k] // R), int(norte[f][k] // R)
            a, b = np.searchsorted(clave, (i * 10_000_000 + j, i * 10_000_000 + j + 1))
            if b - a >= 5:
                fila[k] = round(float(np.median(gz[a:b])), 1)
                cambiados += 1
    return cambiados

def arboles(x, y, z, c, maximo=80000):
    """Un árbol por celda de 5 m con vegetación media o alta (clases 4 y 5). Devuelve [x, y, alto]."""
    R = 5.0
    def agrupar(m):
        clave = (x[m] // R).astype(np.int64) * 10_000_000 + (y[m] // R).astype(np.int64)
        orden = np.argsort(clave, kind="stable")
        u, ini, n = np.unique(clave[orden], return_index=True, return_counts=True)
        return np.flatnonzero(m)[orden], {int(k): (i, i + t) for k, i, t in zip(u, ini, n)}
    iv, veg = agrupar((c == 4) | (c == 5))
    ig, suelo = agrupar(c == 2)
    salida = []
    for k, (a, b) in veg.items():
        if b - a < 12:
            continue
        cerca = [suelo[k + di * 10_000_000 + dj] for di in (-1, 0, 1) for dj in (-1, 0, 1)
                 if k + di * 10_000_000 + dj in suelo]
        if not cerca:
            continue
        base = np.median(np.concatenate([z[ig[i:j]] for i, j in cerca]))
        p = iv[a:b]
        alto = float(np.percentile(z[p], 90) - base)
        if 1.8 <= alto <= 30:
            salida.append((b - a, float(x[p].mean()), float(y[p].mean()), alto))
    salida.sort(reverse=True)
    return [[px, py, h] for _, px, py, h in salida[:maximo]]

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
    a_geo = Transformer.from_crs("EPSG:25830", "EPSG:4326", always_xy=True)
    def a_local(px, py):
        lon, lat = a_geo.transform(px, py)
        return (np.asarray(lon) - LON0) * k, -(np.asarray(lat) - LAT0) * 111000
    # solo árboles dentro del área del mapa (las teselas LiDAR se salen de ella)
    ow, os_, oe, on = mapa["bounds"]
    def dentro(t):
        lon, lat = a_geo.transform(t[0], t[1])
        return ow < lon < oe and os_ < lat < on
    todos = arboles(x, y, z, c, maximo=10**9)
    lista = [t for t in todos if dentro(t)][:80000]
    try:                                       # los del sector de la Playita, aparte
        lago = [(t, a_geo.transform(t[0], t[1])) for t in todos]
        lago = [t for t, (lo, la) in lago if oe <= lo < -5.7655 and 36.7540 < la < 36.7740]
        if lago:
            gx, gy, gh = map(np.array, zip(*lago)); gx, gz = a_local(gx, gy)
            json.dump([[round(float(u), 1), round(float(v), 1), round(float(h), 1)] for u, v, h in zip(gx, gz, gh)], open("data/lago_arboles.json", "w"))
        print(f"::notice title=Árboles del lago::{len(lago)}")
    except Exception as e:
        print("Árboles del lago:", e)
    if lista:
        ax, ay, ah = map(np.array, zip(*lista))
        lx, lz = a_local(ax, ay)
        mapa["trees"] = [[round(float(u), 1), round(float(v), 1), round(float(h), 1)]
                         for u, v, h in zip(lx, lz, ah)]
    terreno = mapa.get("terrain")
    nodos = 0
    if terreno and terreno.get("values"):
        w, s, e, n = mapa["bounds"]
        filas, cols = len(terreno["values"]), len(terreno["values"][0])
        lon, lat = np.meshgrid(np.linspace(w, e, cols), np.linspace(n, s, filas))
        este, norte = a_utm.transform(lon, lat)
        nodos = relieve(terreno, este, norte, x, y, z, c)
    print(f"::notice title=LiDAR relieve::{nodos} cotas de terreno actualizadas, {len(lista)} árboles")
    mapa["source"]["lidar"] = "PNOA-LiDAR 2024 © IGN / CNIG (CC BY 4.0)"
    json.dump(mapa, open(ruta_mapa, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    alturas = [b["height"] for b in mapa["buildings"] if b.get("lidar")]
    print(f"::notice title=LiDAR::{medidos} edificios medidos, {inclinados} con tejado inclinado, "
          f"altura mediana {np.median(alturas):.1f} m, {len(x)} puntos de {len(rutas_laz)} ficheros")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
