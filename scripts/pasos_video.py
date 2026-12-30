#!/usr/bin/env python3
"""Saca los pasos de baile de un vídeo con dos bailarines (él y ella) y los deja en gente/baile_m.bin y gente/baile_f.bin.
Referencia: «100 pasos de baile», de Baila Facilito (bailafacilito.com). Aquí no se guarda ni un fotograma: solo hacia dónde apunta cada hueso, 15 veces por segundo.
No se ejecuta al publicar. Necesita mediapipe 0.10.21, opencv, scipy y ffmpeg. 1) «medir»: MediaPipe Pose por mitades de la imagen; 2) «montar»: alisa, busca el trozo que se repite y lo comprime."""
# ---------- 1) medir ----------
MEDIR = r'''
import mediapipe as mp,subprocess,numpy as np,sys,json
seg=json.load(open('/tmp/pose/seg.json'));quien=int(sys.argv[1]);W,H=960,540
hechos=0
for k,(a,b) in enumerate(seg):
    if k%2!=quien: continue
    out=f'/tmp/pose/raw/{k+1:03d}.npz'
    import os
    if os.path.exists(out): continue
    hechos+=1
    if hechos>9: break
    P=[mp.solutions.pose.Pose(model_complexity=MC,smooth_landmarks=False,min_detection_confidence=.5,min_tracking_confidence=.6) for MC in(2,2)]
    p=subprocess.Popen(['ffmpeg','-v','quiet','-ss',str(a),'-i','/tmp/baile.mp4','-t',str(b-a),'-vf',f'fps=20,scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    mid=None;R=[[],[]];X=[None,None]
    while True:
        d=p.stdout.read(W*H*3)
        if len(d)<W*H*3:break
        f=np.frombuffer(d,np.uint8).reshape(H,W,3)
        if mid is None: mid=480
        for q in(0,1):
            g=f.copy()
            m=int(mid)
            if q==0: g[:,m+25:]=g[:, m+25:m+26].mean(axis=(0,1)).astype(np.uint8)
            else: g[:,:m-25]=g[:, m-26:m-25].mean(axis=(0,1)).astype(np.uint8)
            r=P[q].process(g)
            if r.pose_world_landmarks:
                w=[[l.x,l.y,l.z,l.visibility] for l in r.pose_world_landmarks.landmark];i=[[l.x*W,l.y*H] for l in r.pose_landmarks.landmark];R[q].append(np.hstack([np.array(w),np.array(i)]));X[q]=(i[23][0]+i[24][0])/2
            else: R[q].append(np.full((33,6),np.nan))
        if X[0] and X[1] and X[1]-X[0]>90: mid+=((X[0]+X[1])/2-mid)*.3
    np.savez_compressed(out,i=np.array(R[0],np.float32),d=np.array(R[1],np.float32));[q.close() for q in P];p.wait();print(k+1,len(R[0]),np.isnan(np.array(R)).mean().round(3),round(mid),flush=True)
'''
# ---------- 2) montar ----------
import numpy as np,json,struct,sys,os
from scipy.signal import savgol_filter as sg
FPS=20;OUT=15
NOM=[('Merengue','Base|Lateral|Mambo|Lado a lado|Rodillas|Diagonales|Reversa|Mambo II|Twist|Sincopado'),('Cumbia','Base|W|Lateral|Guarumo|Beso corazón|Enchufla|Rebote|Pivote|Ajuste|Sonidera'),('Disco','Básico|Chassé|Vueltas|Ondas|Apuntados|Martillo|Kick|Travolta|Pas de bourrée|Señales'),('Salsa','Base|Lateral|Suzie Q|Cross over|Círculo|Mambo|Bailarina|Vuelta derecha|Vuelta izquierda|Apuntados'),('Rock and roll','Base lateral|Patadas|Mambo|Boogie|Mambo desplazado|Pas de bourrée|Base al frente|Patada salto|Talones|Patada twist'),('Quebradita','Base|Base al frente|Base lateral|Patadas|Base cruzada|Talones|Gancho vuelta|Patada lateral|Tijeras|Taconazo'),('Bachata','Básico|Vueltas|Cuadrado|Rebote|Rebote doble|Voy y vengo|Base cruzada|Péndulo|En el lugar|Triple'),('Huapango','Cambio de peso|Base|Cruzadito|Vuelta brinco|Ganchitos|Twist|Kick con brinco|Culebra|Paso sonora|Zapateado'),('Reguetón','Wine|Bounce|Destroza|Knee up|Péndulo|Step up|Tik tok|Step touch|Hips|Body'),('Wepa','Base|Punta talón|Doble|Lateral|Ganchos|Combinado|Rebajada|Puntas|Cruzadito|Caballito')]
def uni(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-6)
def Rx(a):
    c,s=np.cos(a),np.sin(a);o=np.zeros(a.shape+(3,3));o[...,0,0]=1;o[...,1,1]=c;o[...,1,2]=-s;o[...,2,1]=s;o[...,2,2]=c;return o
def Rz(a):
    c,s=np.cos(a),np.sin(a);o=np.zeros(a.shape+(3,3));o[...,2,2]=1;o[...,0,0]=c;o[...,0,1]=-s;o[...,1,0]=s;o[...,1,1]=c;return o
def marco(x,up):
    x=uni(x);z=uni(np.cross(x,up));y=np.cross(z,x);return np.stack([x,y,z],-1)
def euler(R):# three XYZ
    y=np.arcsin(np.clip(R[...,0,2],-1,1));x=np.arctan2(-R[...,1,2],R[...,2,2]);z=np.arctan2(-R[...,0,1],R[...,0,0]);return np.stack([x,y,z],-1)
T=lambda M:np.swapaxes(M,-1,-2)
def procesa(A):
    A=A.copy();n=len(A)
    for a in range(33):
        for c in range(6):
            v=A[:,a,c];b=np.isnan(v)
            if b.any() and not b.all(): v[b]=np.interp(np.flatnonzero(b),np.flatnonzero(~b),v[~b])
    W=A[:,:,:3]*[1,-1,-1];I=A[:,:,4:6]
    # filtro de mediana corto contra saltos y alisado
    W3=np.median(np.stack([np.roll(W,k,0) for k in(-1,0,1)]),0);W3[0]=W[0];W3[-1]=W[-1];W=W3
    W[...,:2]=sg(W[...,:2],5,2,axis=0);W[...,2]=sg(W[...,2],9,2,axis=0)
    mh=(W[:,23]+W[:,24])/2;ms=(W[:,11]+W[:,12])/2;sp=ms-mh;xh=W[:,23]-W[:,24];xs=W[:,11]-W[:,12]
    # el rumbo sale de caderas y hombros a la vez
    x=uni(xh*[1,0,1])*1.0+uni(xs*[1,0,1])*.6;yaw=np.unwrap(np.arctan2(-x[:,2],x[:,0]));yaw=sg(yaw,11,2)
    c,s=np.cos(yaw),np.sin(yaw)
    loc=lambda v:np.stack([c*v[:,0]-s*v[:,2],v[:,1],s*v[:,0]+c*v[:,2]],-1)
    spl=loc(uni(sp));pit=np.arctan2(spl[:,2],spl[:,1]);p=sg(.45*pit,9,2);r=sg(np.arcsin(np.clip(loc(uni(xh))[:,1],-.6,.6)),7,2)
    Rp=Rx(p)@Rz(r);Rs=marco(loc(xs),spl);t=euler(T(Rp)@Rs)
    ea=W[:,7]-W[:,8];fo=W[:,0]-(W[:,7]+W[:,8])/2;up=np.cross(loc(fo),loc(ea));Rh=marco(loc(ea),uni(up)) ;hh=euler((T(Rp)@Rh)@T(T(Rp)@Rs))
    D=[]
    for a,b in((24,26),(26,28),(28,32),(23,25),(25,27),(27,31),(12,14),(14,16),(11,13),(13,15)): D.append(loc(uni(W[:,b]-W[:,a])))
    D=np.stack(D,1)
    D[:,[0,1,3,4],0]*=1.16;D=uni(D) # la cámara de frente se queda corta al abrir las piernas
    # el pie que pisa queda plano: se corrige el cabeceo que añade la cámara
    al2=np.stack([D[:,0,1]*.40+D[:,1,1]*.395,D[:,3,1]*.40+D[:,4,1]*.395],1);pisa=al2-al2.min(1,keepdims=True)<.03
    for q_,j_ in((0,2),(1,5)):
        d=D[:,j_];h_=np.hypot(d[:,0],d[:,2]);a_=np.arctan2(d[:,1],h_);o_=-.58-np.median(a_[pisa[:,q_]]) if pisa[:,q_].sum()>5 else 0;az=np.arctan2(d[:,0],d[:,2]);a_=np.clip(a_+o_,-1.25,.35);m_=np.where(pisa[:,q_],.65,0.);m_=sg(m_,7,1);a_=a_*(1-m_)-.58*m_;D[:,j_]=np.stack([np.cos(a_)*np.sin(az),np.sin(a_),np.cos(a_)*np.cos(az)],-1)
    # escala y desplazamiento lateral en la imagen
    al=np.abs(I[:,11,1]+I[:,12,1]-I[:,27,1]-I[:,28,1])/2;wl=np.abs(W[:,11,1]+W[:,12,1]-W[:,27,1]-W[:,28,1])/2;k=np.median(al/np.maximum(wl,.3));X=sg((I[:,23,0]+I[:,24,0])/2/k,9,2);X=X-np.median(X)
    # avance: el pie que pisa no se mueve
    L=.42;hip={0:-.088,1:.088};pies=[]
    for q,(a,b) in enumerate(((0,1),(3,4))): pies.append(D[:,a]*.40+D[:,b]*.395)
    P=np.stack(pies,1);w=np.exp(-(P[:,:,1]-P[:,:,1].min(1,keepdims=True))*45);w/=w.sum(1,keepdims=True)
    # a ejes de la cámara
    Pc=np.stack([np.stack([c*P[:,q,0]+s*P[:,q,2],-s*P[:,q,0]+c*P[:,q,2]],-1) for q in(0,1)],1);v=-np.diff(Pc,axis=0,prepend=Pc[:1]);Z=np.cumsum((v[:,:,1]*w).sum(1))*.8;Z=Z-np.linspace(Z[0],Z[-1],n);Z=Z-np.median(Z);Z=np.clip(sg(Z,9,2),-.7,.7)
    return dict(yaw=yaw,p=p,r=r,X=X,Z=Z,t=t,h=hh,D=D)
def bucle(q,dur=None):
    n=len(q['yaw']);F=np.concatenate([q['D'].reshape(n,-1)*np.repeat([1.2,1.2,.4,1.2,1.2,.4,1,1,1,1],3),np.stack([np.cos(q['yaw']),np.sin(q['yaw']),q['X']*2.,q['Z']*1.5],-1)*1.5],1);V=np.gradient(F,axis=0)*4;F=np.concatenate([F,V],1)
    if dur: return dur
    C=[]
    for L in range(int(2.2*FPS),min(int(8.6*FPS),n-14)):
        a=np.arange(7,n-L-3)
        if not len(a):continue
        d=np.linalg.norm(F[a]-F[a+L],axis=1);d=(d+np.linalg.norm(F[a-2]-F[a+L-2],axis=1)+np.linalg.norm(F[a+2]-F[a+L+2],axis=1))/3;i=d.argmin();C.append((d[i],a[i],L))
    m=min(c[0] for c in C);b=max((c for c in C if c[0]<m*1.22+.04),key=lambda c:c[2]);return b[1],b[2],b[0]
def corta(q,a,L):
    o={}
    for k,v in q.items():
        s=v[a:a+L].copy();N=6
        if k=='yaw': vu=round((v[a+L]-v[a])/(2*np.pi))*2*np.pi
        for j in range(N):
            w=(j+1)/(N+1);x=v[a-N+j]+(vu if k=='yaw' else 0);s[L-N+j]=s[L-N+j]*(1-w)+x*w
        o[k]=s
    m=max(8,round(L*OUT/FPS));u=np.arange(m)*L/m;i=u.astype(int);f=(u-i);j=(i+1)%L
    for k in o:
        v=o[k];g=f.reshape((-1,)+(1,)*(v.ndim-1));w=v[j].copy()
        if k=='yaw': w=np.where(j<i,w+vu,w)
        o[k]=v[i]*(1-g)+w*g
    o['D']=uni(o['D']);return o,m
if __name__=='__main__':
    q8=lambda v,e:np.clip(np.round(v/e*127),-127,127).astype(np.int8);sal={'m':[],'f':[]};I=[]
    base=None;cache={}
    for n in range(1,101):
        f=f'/tmp/pose/raw/{n:03d}.npz'
        if not os.path.exists(f): continue
        z=np.load(f);hi=(n-1)//10 in(0,4);cache[n]={'m':procesa(z['i' if hi else 'd']),'f':procesa(z['d' if hi else 'i'])}
    for g in 'mf':
        base=np.median(np.concatenate([c[g]['h'][:,0] for c in cache.values()]))
        for n,c in cache.items():
            q=c[g];q['h'][:,0]-=base;q['h']=sg(np.clip(q['h'],-.8,.8),7,2,axis=0)*.8;q['t']=sg(np.clip(q['t'],-.9,.9),5,2,axis=0)
    cab={'m':[],'f':[]};dat={'m':b'','f':b''}
    for n,c in cache.items():
        # el mismo trozo para los dos, para que puedan bailar a la vez
        a,L,e=bucle(c['m']);inf=[n,round(L/FPS,1),round(float(e),2)]
        for g in 'mf':
            if g=='f': a,L,e=bucle(c['f']);inf+=[round(L/FPS,1),round(float(e),2)]
            o,m=corta(c[g],a,L);y=np.mod(o['yaw']+np.pi,2*np.pi)-np.pi;x=o['X']-(o['X'].max()+o['X'].min())/2;zz=o['Z']-(o['Z'].max()+o['Z'].min())/2
            M=np.concatenate([q8(y,np.pi)[:,None],q8(o['p'],1.6)[:,None],q8(o['r'],1.6)[:,None],q8(x,1.5)[:,None],q8(zz,1.5)[:,None],q8(o['t'],1.6),q8(o['h'],1.6),q8(o['D'].reshape(m,-1),1)],1);cab[g].append([n-1,len(dat[g]),m]);dat[g]+=M.tobytes()
        I.append(inf)
    for g in 'mf':
        j=json.dumps({'fps':OUT,'w':41,'pasos':cab[g]},separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f'/home/claude/arcos/gente/baile_{g}.bin','wb').write(struct.pack('<I',len(j))+j+dat[g]);print(g,len(dat[g]))
    print(I)
