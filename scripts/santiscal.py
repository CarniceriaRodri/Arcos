#!/usr/bin/env python3
"""Casas, chalets y piscinas de El Santiscal y el Mesón de la Molinera, que faltaban porque el Catastro no atiende a las máquinas que montan la web.
Huellas: Overture Maps (reúne el Instituto Geográfico Nacional, OpenStreetMap y otras), ODbL. Colores de tejado y piscinas: ortofoto PNOA del IGN (CC BY 4.0).
Completa data/lago.json. Uso: santiscal.py"""
import base64, gzip, json, math, os, subprocess, sys, urllib.parse, urllib.request
from io import BytesIO
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from lago import W, S, E, N, K, xy, UA
OUT, MEM = Path("data"), Path("data/cache/overture_lago.json")

def baja_overture():
    f = Path("/tmp/overture.geojson")
    try:
        subprocess.run(["overturemaps", "download", f"--bbox={W},{S},{E},{N}", "-f", "geojson", "--type=building", "-o", str(f)], check=True, timeout=420)
        d = json.loads(f.read_text(encoding="utf-8"))["features"]
        if d:
            MEM.parent.mkdir(parents=True, exist_ok=True); MEM.write_text(json.dumps(d), encoding="utf-8")
            return d
    except Exception as e:
        print("::warning title=Overture::", str(e)[:200])
    return json.loads(MEM.read_text(encoding="utf-8")) if MEM.exists() else []

def area(P):
    return abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
def centro(P):
    return sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
def dentro(x, z, P):
    r = False; j = len(P) - 1
    for i in range(len(P)):
        a, c = P[i]; d, e = P[j]
        if (c > z) != (e > z) and x < (d - a) * (z - c) / (e - c) + a: r = not r
        j = i
    return r

def ortofoto():
    """El sector en cuatro trozos, a unos 40 cm por punto."""
    from PIL import Image
    w, h, mx, mz = 5556, 5552, (W + E) / 2, (S + N) / 2
    I = Image.new("RGB", (w, h))
    for i, (a, b) in enumerate(((W, mx), (mx, E))):
        for j, (c, d) in enumerate(((mz, N), (S, mz))):
            u = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({"SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap", "LAYERS": "OI.OrthoimageCoverage", "STYLES": "",
                "SRS": "EPSG:4326", "BBOX": f"{a},{c},{b},{d}", "WIDTH": w // 2, "HEIGHT": h // 2, "FORMAT": "image/jpeg"})
            I.paste(Image.open(BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=180).read())).convert("RGB"), (i * w // 2, j * h // 2))
    return I

def main():
    import numpy as np
    d = json.load(open(OUT / "lago.json", encoding="utf-8"))
    casas = d["edificios"]; ya = [centro(b["points"]) for b in casas]; n0 = len(casas); fuentes = {}
    F = baja_overture()
    if F: print("ejemplo:", json.dumps(F[0])[:900])
    for f in F:
        g, q = f["geometry"], f.get("properties", {})
        for A in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"] if g["type"] == "MultiPolygon" else []):
            P = [xy(la, lo) for lo, la in (c[:2] for c in A[0])]
            if len(P) > 3 and P[0] == P[-1]: P.pop()
            if len(P) < 3 or area(P) < 14: continue
            c = centro(P)
            if any(math.dist(c, o) < 6 for o in ya): continue
            fu = (q.get("sources") or [{}])[0].get("dataset", "?"); fuentes[fu] = fuentes.get(fu, 0) + 1
            pl = q.get("num_floors"); al = q.get("height"); a = area(P)
            niv = pl or (max(1, round(al / 3.1)) if al else 1 if a < 75 or a > 420 else 2)
            nom = (q.get("names") or {}).get("primary") or ""
            casas.append({"id": "ov" + str(f.get("id") or q.get("id"))[-14:], "points": P, "floors": niv, "height": round(al or niv * 3.05 + .5, 1), "tipo": q.get("class") or q.get("subtype") or "", "name": nom, "estimada": not (pl or al)})
            ya.append(c)
    piscinas = []
    try:
        I = np.asarray(ortofoto()).astype(int); H, V = I.shape[:2]
        aX = lambda x: (x - (W - -5.810) * K) / ((E - W) * K) * V
        aZ = lambda z: (z - -(N - 36.753) * 111000) / ((N - S) * 111000) * H
        for b in casas:
            P = b["points"]; X = [aX(p[0]) for p in P]; Z = [aZ(p[1]) for p in P]
            m = [I[k, i] for k in range(max(0, int(min(Z))), min(H, int(max(Z)) + 1), 2) for i in range(max(0, int(min(X))), min(V, int(max(X)) + 1), 2) if dentro(i, k, list(zip(X, Z)))]
            if len(m) > 6: b["cubierta"] = "#%02x%02x%02x" % tuple(int(v) for v in np.median(np.array(m), axis=0))
        # agua de piscina: azul turquesa y viva, lejos del embalse
        R, G, B = I[..., 0], I[..., 1], I[..., 2]
        az = (B > 105) & (G > 95) & (B - R > 38) & (G - R > 22) & (B - G < 75)
        visto = np.zeros_like(az); agua = d.get("agua", [])
        for k, i in zip(*np.nonzero(az)):
            if visto[k, i]: continue
            pila, L = [(k, i)], []; visto[k, i] = True
            while pila:
                p, q = pila.pop(); L.append((p, q))
                for s, t in ((p + 1, q), (p - 1, q), (p, q + 1), (p, q - 1)):
                    if 0 <= s < H and 0 <= t < V and az[s, t] and not visto[s, t]: visto[s, t] = True; pila.append((s, t))
            m2 = len(L) * ((E - W) * K / V) * ((N - S) * 111000 / H)
            if not 7 <= m2 <= 420: continue
            A = np.array(L, float); c = A.mean(0); C = np.cov((A - c).T) if len(L) > 2 else np.eye(2); w, v = np.linalg.eigh(C)
            e = v[:, 1]; u = (A - c) @ v; l = np.ptp(u[:, 1]) + 1; an = np.ptp(u[:, 0]) + 1
            if len(L) / (l * an) < .5 or l / an > 4.2: continue
            sx, sz = (E - W) * K / V, (N - S) * 111000 / H
            x, z = (W - -5.810) * K + (c[1] + .5) * sx, -(N - 36.753) * 111000 + (c[0] + .5) * sz
            if any(dentro(x, z, P) for P in agua) or any(dentro(x, z, b["points"]) for b in casas): continue
            piscinas.append({"c": [round(x, 1), round(z, 1)], "l": round(float(l) * sx, 1), "a": round(float(an) * sx, 1), "g": round(math.atan2(float(e[1]), float(e[0])), 2)})
    except Exception as e:
        print("::warning title=Ortofoto del Santiscal::", str(e)[:200])
    d["piscinas"] = piscinas
    json.dump(d, open(OUT / "lago.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"::notice title=El Santiscal::{n0} edificios antes, {len(casas)} ahora; fuentes {fuentes}; {len(piscinas)} piscinas; {sum(1 for b in casas if b.get('estimada'))} con altura estimada")
    if os.environ.get("VOLCADO"):
        t = base64.b64encode(gzip.compress(json.dumps(d, separators=(",", ":")).encode(), 9)).decode()
        for i in range(0, len(t), 6000): print("VOLCADO", i // 6000, t[i:i + 6000])
def callejero():
    """Lo que el callejero del juego necesita saber de El Santiscal sin tener que cargar la zona: calles y sitios, con su punto."""
    d = json.load(open(OUT / "lago.json", encoding="utf-8")); calles = {}; borde = (E + 5.810) * K
    for v in d["vias"]:
        n, P = v.get("name"), v["points"]
        if not n or len(P) < 2: continue
        L = sum(math.dist(P[i - 1], P[i]) for i in range(1, len(P)))
        if n in calles and calles[n]["L"] >= L: continue
        r = L / 2
        for i in range(1, len(P)):
            l = math.dist(P[i - 1], P[i])
            if l >= r and l > 0:
                x, z = (P[i - 1][k] + (P[i][k] - P[i - 1][k]) * r / l for k in (0, 1))
                if x < borde: calles[n] = {"L": round(L), "n": n, "x": round(x, 1), "z": round(z, 1), "g": round(math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), 2)}
                break
            r -= l
    f = OUT / "lago_ficha.json"; j = json.load(open(f, encoding="utf-8")) if f.exists() else {}
    j["calles"] = sorted(calles.values(), key=lambda c: c["n"]); json.dump(j, open(f, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("::notice title=Callejero de El Santiscal::", len(calles), "calles")

def recortes():
    """Solo para trabajar: ventanas de la ortofoto del IGN (CC BY 4.0) de los edificios que se modelan a mano."""
    for n, x, z, m in (("hacienda", 3665, -1455, 200), ("molinera", 1900, -745, 260), ("comercial", 2705, -1205, 170), ("iglesia", 2465, -1085, 130)):
        a, b = -5.810 + (x - m / 2) / K, -5.810 + (x + m / 2) / K; c, e = 36.753 - (z + m / 2) / 111000, 36.753 - (z - m / 2) / 111000
        u = "https://www.ign.es/wms-inspire/pnoa-ma?" + urllib.parse.urlencode({"SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap", "LAYERS": "OI.OrthoimageCoverage", "STYLES": "", "SRS": "EPSG:4326", "BBOX": f"{a},{c},{b},{e}", "WIDTH": 900, "HEIGHT": 900, "FORMAT": "image/jpeg"})
        try:
            t = base64.b64encode(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()).decode()
            for i in range(0, len(t), 6000): print("RECORTE", n, i // 6000, t[i:i + 6000])
        except Exception as x_: print("recorte", n, str(x_)[:100])

if __name__ == "__main__":
    main()
    callejero()
    if os.environ.get("RECORTES"): recortes()
