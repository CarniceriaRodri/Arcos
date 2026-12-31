"""Esculpe a Linda: volúmenes suaves -> malla -> esqueleto, pesos, largo y dirección del pelo, textura pintada y arnés.
Las proporciones y los colores están sacados a ojo de fotos de la perrita; aquí no se usa ninguna foto."""
import numpy as np,json,struct,sys,trimesh,xatlas,fast_simplification
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
from skimage.measure import marching_cubes
from PIL import Image
rng=np.random.default_rng(7)
V=lambda *a:np.array(a,np.float32)
# ---------- piezas de volumen
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def elip(p,c,r):
    q=(p-V(*c));r=V(*r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)
    return np.where(k1<1e-6,-min(r),k0*(k0-1)/np.maximum(k1,1e-6))
def cono(p,a,b,ra,rb):
    a,b=V(*a),V(*b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def loft(p,E):
    """secciones [z, y, ancho, alto arriba, alto abajo]"""
    E=np.array(E,np.float32);z=p[...,2];f=lambda k:np.interp(z,E[:,0],E[:,k]);cy,a,bu,bd=f(1),f(2),f(3),f(4)
    x,y=p[...,0],p[...,1]-cy;b=np.where(y>0,bu,bd);n=2.25;k=((np.abs(x)/a)**n+(np.abs(y)/b)**n)**(1/n)
    d=(k-1)*np.minimum(a,b);fuera=np.maximum(E[0,0]-z,z-E[-1,0]);return np.where(fuera>0,np.hypot(np.maximum(d,0),fuera),d)
def sim(p):
    q=p.copy();q[...,0]=np.abs(q[...,0]);return q
# ---------- medidas (m)
TORSO=[[-.238,.292,.012,.012,.012],[-.225,.287,.04,.036,.04],[-.19,.28,.063,.053,.06],[-.13,.276,.066,.054,.063],[-.06,.271,.065,.055,.066],[.01,.266,.069,.06,.077],[.07,.262,.072,.068,.086],[.12,.263,.067,.07,.083],[.16,.27,.056,.062,.069],[.19,.28,.038,.045,.045],[.206,.286,.012,.015,.015]]
HOC=[[.232,.408,.044,.034,.026],[.25,.408,.039,.03,.024],[.268,.4065,.0325,.0225,.022],[.29,.4035,.0285,.0185,.021],[.312,.401,.0265,.0175,.020],[.328,.4005,.0225,.0165,.018],[.340,.4015,.013,.0115,.012]]
MAN=[[.215,.388,.02,.008,.012],[.24,.3845,.0245,.006,.0125],[.27,.382,.0215,.005,.0115],[.3,.3805,.0185,.0045,.0105],[.32,.3805,.0145,.0045,.0095],[.331,.3815,.007,.003,.005]]
OJO=V(.0252,.4315,.2555);RO=.0106
def torso(p):
    d=loft(p,TORSO);d=smin(d,cono(p,(0,.285,.125),(0,.352,.182),.06,.049),.035);return smin(d,cono(p,(0,.352,.182),(0,.408,.208),.049,.045),.02)
def cabeza(p):
    q=sim(p);d=elip(p,(0,.4315,.208),(.0515,.0415,.056))
    d=smin(d,elip(q,(.029,.408,.222),(.026,.03,.034)),.02)              # mejillas
    d=smin(d,elip(q,(.0215,.4455,.244),(.0185,.013,.016)),.014)          # cejas
    m=loft(p,HOC);d=smin(d,m,.018);d=smin(d,elip(q,(.013,.3965,.318),(.0135,.0145,.018)),.01)   # belfos
    surco=elip(p,(0,.4745,.245),(.006,.012,.05));d=-smin(-d,surco+.004,.012)   # surco de la frente
    d=np.maximum(d,-(np.linalg.norm(q-OJO,axis=-1)-(RO*1.0)))        # cuenca
    return d
def mandib(p,extra=0):return loft(p,MAN)-extra
def patas(p):
    q=sim(p)
    d=elip(q,(.047,.232,.142),(.03,.062,.046));d=smin(d,cono(q,(.052,.225,.162),(.06,.15,.126),.037,.0275),.02)
    d=smin(d,cono(q,(.06,.15,.126),(.0585,.06,.136),.027,.0185),.018);d=smin(d,cono(q,(.0585,.06,.136),(.061,.026,.15),.0185,.0185),.01)
    d=smin(d,elip(q,(.0625,.019,.156),(.0235,.0185,.028)),.012)
    for x,z in((-.0165,.176),(-.0058,.1845),(.0058,.1845),(.0165,.176)):d=smin(d,elip(q,(.0635+x,.0135,z),(.0072,.0118,.0135)),.0035)
    t=elip(q,(.045,.225,-.16),(.034,.068,.056));t=smin(t,cono(q,(.047,.24,-.158),(.0585,.158,-.128),.045,.032),.025)
    t=smin(t,cono(q,(.0585,.158,-.128),(.056,.086,-.207),.029,.0165),.02);t=smin(t,cono(q,(.056,.09,-.21),(.0565,.03,-.188),.0165,.0165),.01)
    t=smin(t,elip(q,(.057,.0175,-.176),(.0205,.0165,.027)),.012)
    for x,z in((-.0145,-.157),(-.005,-.1495),(.005,-.1495),(.0145,-.157)):t=smin(t,elip(q,(.0575+x,.0125,z),(.0063,.0108,.0125)),.003)
    return np.minimum(d,t)
COLA=[(0,.298,-.205),(0,.322,-.262),(0,.341,-.316),(0,.361,-.364),(0,.386,-.403)]
def cola(p):
    d=1e3
    for i,(a,b) in enumerate(zip([.024,.0165,.0125,.0095],[.0165,.0125,.0095,.004])):d=smin(np.full(p.shape[:-1],1e3,np.float32) if i==0 else d,cono(p,COLA[i],COLA[i+1],a,b),.004)
    return d
def cuerpo(p):
    d=smin(torso(p),patas(p),.022);d=smin(d,cola(p),.018);h=cabeza(p);d=smin(d,h,.018)
    return np.maximum(d,-mandib(p,.0012))
def malla(f,lo,hi,h):
    lo,hi=np.array(lo),np.array(hi);n=np.ceil((hi-lo)/h).astype(int)+1;D=np.empty(n,np.float32);ys,zs=[np.arange(n[k])*h+lo[k] for k in(1,2)]
    for i in range(0,n[0],24):
        x=np.arange(i,min(i+24,n[0]))*h+lo[0];P=np.stack(np.meshgrid(x,ys,zs,indexing='ij'),-1).astype(np.float32);D[i:i+24]=f(P)
    v,t,_,_=marching_cubes(gaussian_filter(D,.6),0,spacing=(h,h,h));return v+lo,t[:,::-1]
def grad(f,p,e=.0012):
    p=p.astype(np.float32);g=np.stack([f(p+V(*(e*np.eye(3)[k])))-f(p-V(*(e*np.eye(3)[k]))) for k in range(3)],-1);return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)
def aligera(v,t,n):
    v,t=fast_simplification.simplify(v.astype(np.float32),t.astype(np.int32),target_count=n,agg=5);m=trimesh.Trimesh(v,t,process=True)
    c=max(m.split(only_watertight=False),key=lambda c:len(c.faces));return np.array(c.vertices),np.array(c.faces)
# ---------- oreja: una hoja que sube un poco, se dobla y cuelga; ancha arriba y en pico redondeado abajo
def oreja(s):
    NU,NV=11,17;P=[];cara=[]
    base=V(.0435,.4475,.198);
    for j in range(NV):
        v=j/(NV-1)
        # recorrido del centro: sale hacia fuera y arriba, dobla y cae
        a=np.interp(v,[0,.12,.24,.4,1],[.5,.2,-.5,-1.0,-1.12]);
        if j==0:c=np.array([0.,0.])
        else:c=c+np.array([np.cos(a),np.sin(a)])*(.079/(NV-1))
        w=.0265*np.interp(v,[0,.2,.45,.7,.88,.96,1],[.86,1.0,1.03,.82,.5,.29,.06])
        for i in range(NU):
            u=i/(NU-1)*2-1
            fl=.0055*(1-v)*(u*u)-.004*v*u*u                      # cuenco arriba, los bordes hacia dentro abajo
            P.append([base[0]+c[0]+fl+.002*np.sin(v*3)*u,base[1]+c[1]-.004*u*u*(1-v)-.004*abs(u)*(v<.05),base[2]+u*w+.017*v+.004])
    P=np.array(P);P=P.reshape(NV,NU,3);du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0);N=np.cross(dv,du);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    if N[2,NU//2,1]<0:N=-N
    g=.0019*np.ones((NV,NU,1));g[:,[0,-1]]=.0004;g[-1]=.0004;A=P+N*g;B=P-N*g;vs=np.concatenate([A.reshape(-1,3),B.reshape(-1,3)]);T=[];n=NU*NV;q=lambda j,i,o=0:j*NU+i+o
    for j in range(NV-1):
        for i in range(NU-1):T+=[[q(j,i),q(j,i+1),q(j+1,i)],[q(j,i+1),q(j+1,i+1),q(j+1,i)],[q(j,i,n),q(j+1,i,n),q(j,i+1,n)],[q(j,i+1,n),q(j+1,i,n),q(j+1,i+1,n)]]
        for i in(0,NU-1):
            t=[[q(j,i),q(j+1,i),q(j,i,n)],[q(j+1,i),q(j+1,i,n),q(j,i,n)]];T+=t if i==0 else [x[::-1] for x in t]
    for i in range(NU-1):T+=[[q(NV-1,i),q(NV-1,i+1),q(NV-1,i,n)],[q(NV-1,i+1),q(NV-1,i+1,n),q(NV-1,i,n)]]
    T=np.array(T);nn=np.concatenate([N.reshape(-1,3),-N.reshape(-1,3)]);f=np.cross(vs[T[:,1]]-vs[T[:,0]],vs[T[:,2]]-vs[T[:,0]]);mal=(f*nn[T].sum(1)).sum(-1)<0;T[mal]=T[mal][:,::-1]
    co=np.tile(np.repeat(np.linspace(0,1,NV),NU),2);uu=np.tile(np.tile(np.linspace(-1,1,NU),NV),2);dentro=np.repeat([0,1],n)
    th=np.radians(-46*np.clip(np.tile(np.repeat(np.linspace(0,1,NV),NU),2)*4,.25,1));dx,dz=vs[:,0]-.05,vs[:,2]-.207;vs=np.stack([.05+dx*np.cos(th)+dz*np.sin(th),vs[:,1],.207-dx*np.sin(th)+dz*np.cos(th)],1);nn=np.stack([nn[:,0]*np.cos(th)+nn[:,2]*np.sin(th),nn[:,1],-nn[:,0]*np.sin(th)+nn[:,2]*np.cos(th)],1)
    if s<0:vs=vs*[-1,1,1];nn=nn*[-1,1,1];T=T[:,::-1]
    return vs,T,nn,co,uu,dentro
