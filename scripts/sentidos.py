import json,urllib.request,xml.etree.ElementTree as E
req=urllib.request.Request("https://api.openstreetmap.org/api/0.6/map?bbox=-5.818,36.742,-5.800,36.756",headers={"User-Agent":"Arcos3D (github.com/CarniceriaRodri/Arcos)"})
r=E.fromstring(urllib.request.urlopen(req,timeout=120).read())
N={n.get("id"):(float(n.get("lat")),float(n.get("lon"))) for n in r.findall("node")}
W=[]
for w in r.findall("way"):
    t={x.get("k"):x.get("v") for x in w.findall("tag")}
    if "highway" in t: W.append({"tags":t,"geom":[N[d.get("ref")] for d in w.findall("nd") if d.get("ref") in N]})
json.dump(W,open("referencias/sentidos.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(W))
