import json,time,urllib.request,urllib.parse
q='[out:json][timeout:60];way["highway"](36.742,-5.818,36.756,-5.800);out tags geom;'
for url in ["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"]*2:
    try:
        req=urllib.request.Request(url,data=urllib.parse.urlencode({"data":q}).encode(),headers={"User-Agent":"Arcos3D (github.com/CarniceriaRodri/Arcos)"})
        d=json.load(urllib.request.urlopen(req,timeout=90));break
    except Exception as e: print(url,e);time.sleep(20)
else: raise SystemExit(1)
json.dump(d,open("referencias/sentidos.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(d["elements"]))
