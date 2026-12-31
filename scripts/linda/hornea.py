import pathlib;AQUI=pathlib.Path(__file__).parent;GENTE=AQUI.parent.parent/'gente'
exec((AQUI/'esculpe.py').read_text())
import time;t0=time.time();sm=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
# ---------- mallas
v0,t0_=aligera(*malla(cuerpo,(-.104,-.004,-.43),(.104,.49,.35),.0021),12400);vj,tj=aligera(*malla(mandib,(-.03,.36,.2),(.03,.4,.34),.0014),620)
P=[v0,vj];T=[t0_,tj];Nn=[grad(cuerpo,v0),grad(mandib,vj)];parte=[np.zeros(len(v0)),np.ones(len(vj))];co=[np.zeros(len(v0)),np.zeros(len(vj))];uu=[np.zeros(len(v0)),np.zeros(len(vj))];den=[np.zeros(len(v0)),np.zeros(len(vj))]
for s in(1,-1):
    a,b,n,c,u,d=oreja(s);P.append(a);T.append(b);Nn.append(n);parte.append(np.full(len(a),2));co.append(c);uu.append(u);den.append(d)
o=0;TT=[]
for p,t in zip(P,T):TT.append(t+o);o+=len(p)
P=np.concatenate(P);T=np.concatenate(TT);N=np.concatenate(Nn);parte=np.concatenate(parte);co=np.concatenate(co);uu=np.concatenate(uu);den=np.concatenate(den)
f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);mal=(f*N[T].sum(1)).sum(-1)<0;print('caras al revés',mal.sum(),len(T));T[mal]=T[mal][:,::-1]
# ---------- esqueleto (los nombres son los que usa perro.js)
J=[('Pelvis',(0,.285,-.165),None),('Spine',(0,.29,-.1),'Pelvis'),('Spine1',(0,.29,-.01),'Spine'),('Spine2',(0,.295,.08),'Spine1'),('Neck1',(0,.305,.142),'Spine2'),('Neck2',(0,.355,.182),'Neck1'),('Head',(0,.403,.206),'Neck2'),
 ('Tail',(0,.298,-.208),'Spine'),('Tail1',COLA[1],'Tail'),('Tail2',COLA[2],'Tail1'),('Tail3',COLA[3],'Tail2')]
for l,s in(('L',1),('R',-1)):J+=[(l+'_Clavicle',(s*.02,.3,.12),'Spine2'),(l+'_UpperArm',(s*.05,.235,.155),l+'_Clavicle'),(l+'_Forearm',(s*.06,.15,.126),l+'_UpperArm'),(l+'_Hand',(s*.0585,.056,.137),l+'_Forearm'),(l+'_Thigh',(s*.045,.262,-.16),'Pelvis'),(l+'_Calf',(s*.0585,.158,-.128),l+'_Thigh'),(l+'_Foot',(s*.056,.086,-.207),l+'_Calf')]
J+=[('Boca',(0,.392,.222),'Head')]
for l,q in(('L',1),('R',-1)):J+=[(l+'_Oreja',(q*.046,.456,.206),'Head'),(l+'_Oreja2',(q*.066,.449,.21),l+'_Oreja')]
HU=[a for a,_,_ in J];PO={a:np.array(b) for a,b,_ in J};PA=[-1 if c is None else HU.index(c) for _,_,c in J]
# segmento de influencia de cada hueso: (desde, hasta, radio)
SEG={'Pelvis':((0,.28,-.2),(0,.28,-.13),.06),'Spine':((0,.275,-.11),(0,.27,-.03),.065),'Spine1':((0,.27,-.02),(0,.265,.05),.07),'Spine2':((0,.265,.07),(0,.27,.15),.07),'Neck1':((0,.3,.145),(0,.34,.172),.058),'Neck2':((0,.355,.184),(0,.385,.197),.05),'Head':((0,.425,.205),(0,.405,.33),.045),
 'Tail':(COLA[0],COLA[1],.02),'Tail1':(COLA[1],COLA[2],.014),'Tail2':(COLA[2],COLA[3],.011),'Tail3':(COLA[3],COLA[4],.008)}
for l,s in(('L',1),('R',-1)):SEG.update({l+'_Clavicle':((s*.03,.28,.12),(s*.04,.26,.14),.04),l+'_UpperArm':((s*.05,.225,.155),(s*.06,.158,.127),.034),l+'_Forearm':((s*.06,.142,.127),(s*.0585,.064,.136),.023),l+'_Hand':((s*.0595,.048,.142),(s*.063,.015,.178),.02),l+'_Thigh':((s*.05,.235,-.16),(s*.0575,.17,-.133),.045),l+'_Calf':((s*.0585,.15,-.135),(s*.0565,.094,-.2),.024),l+'_Foot':((s*.056,.078,-.205),(s*.0575,.015,-.16),.017)})
W=np.zeros((len(P),len(HU)))
for i,h in enumerate(HU):
    if h not in SEG:continue
    a,b,r=SEG[h];a,b=np.array(a),np.array(b);d=b-a;k=np.clip(((P-a)@d)/(d@d),0,1);dd=np.linalg.norm(P-a-k[:,None]*d,axis=1);w=np.maximum(dd/r,.25)**-7.
    if h[:2] in('L_','R_'):w*=sm(-.004,.012,P[:,0]*(1 if h[0]=='L' else -1))
    W[:,i]=w
# patas de delante y de detrás no se mezclan, ni la barriga con la espinilla
ab=P[:,1]<.2;iz=[HU.index(l+'_'+k) for l in'LR' for k in('Forearm','Hand')];de=[HU.index(l+'_'+k) for l in'LR' for k in('Calf','Foot')]
W[:,iz]*=(P[:,2]>.05)[:,None];W[:,de]*=(P[:,2]<-.06)[:,None]
W/=W.sum(1,keepdims=True);rig=(parte>0)|((P[:,1]>.385)&(P[:,2]>.235));W[rig]=0;W[rig,HU.index('Head')]=1
import scipy.sparse as sp
def vecinos(T,n):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A=((A+A.T)>0).astype(float);return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
A=vecinos(T,len(P))
for _ in range(7):W=.45*W+.55*(A@W);W[rig]=0;W[rig,HU.index('Head')]=1
W[parte==1]=0;W[parte==1,HU.index('Boca')]=1
for l,q in(('L',1),('R',-1)):
    m=(parte==2)&(P[:,0]*q>0);k1=sm(.0,.16,co[m]);k2=sm(.14,.42,co[m]);W[m]=0;W[m,HU.index('Head')]=1-k1;W[m,HU.index(l+'_Oreja')]=k1*(1-k2);W[m,HU.index(l+'_Oreja2')]=k1*k2
# ---------- hacia dónde va el pelo
x,y,z=P.T;s=np.sign(x);D=np.zeros_like(P);cab=(sm(.375,.4,y)*sm(.16,.2,z)>.5)|(parte==1)
lado=np.abs(N[:,0]);D[:]=np.stack([0*x,-.25-.9*lado,-1+.35*lado],1)                      # tronco
pat=(y<.2)&(np.abs(x)>.02);D[pat]=np.stack([0*x,-1+0*x,-.25+0*x],1)[pat]
pech=(z>.13)&(y<.37)&~cab;D[pech]=np.stack([.25*s,-1+0*x,-.35+0*x],1)[pech]
hoc=cab&(z>.245);D[hoc]=np.stack([s*.6*sm(0,.02,np.abs(x)),.1-1.1*sm(.415,.395,y),-1+0*x],1)[hoc]
fren=cab&~hoc;D[fren]=np.stack([s*.55*sm(0,.03,np.abs(x)),.35-1.35*sm(.44,.41,y),-1+0*x],1)[fren]
co_=(z<-.225)&(y>.27);D[co_]=np.array([0,.35,-1.])
ore=parte==2;D[ore]=np.array([0,-1.,0])
D-=N*(D*N).sum(1,keepdims=True);D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-6)
for _ in range(14):
    D2=.4*D+.6*(A@D);D2[ore]=D[ore];D=D2-N*(D2*N).sum(1,keepdims=True);D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-6)
# ---------- arnés: cintas que siguen el cuerpo
def base(p):return smin(torso(p),smin(elip(sim(p),(.047,.232,.142),(.03,.062,.046)),cono(sim(p),(.052,.225,.162),(.06,.15,.126),.03,.012),.02),.022)
def cae(c,d,r0=.16):
    lo,hi=np.zeros(len(d)),np.full(len(d),r0)
    for _ in range(26):
        m=(lo+hi)/2;fu=base((c+d*m[:,None]).astype(np.float32))>0;hi=np.where(fu,m,hi);lo=np.where(fu,lo,m)
    return c+d*hi[:,None]
cintas=[]
def lazo(c,e1,e2,eje,n,an=.0085,a0=0,a1=2*np.pi):
    c,e1,e2,eje=[np.array(q,float) for q in(c,e1,e2,eje)];eje/=np.linalg.norm(eje);a=np.linspace(a0,a1,n);d=np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2;d/=np.linalg.norm(d,axis=1,keepdims=True)
    cintas.append(np.stack([cae(c+eje*k*an,d) for k in(-1,-.5,0,.5,1)],1))
cu=np.array([0,.292,.145]);ab_=np.array([0,-.075,.088]);ab_/=np.linalg.norm(ab_);ej=np.cross(ab_,[1.,0,0])
lazo(cu,ab_,[1,0,0],ej,64)
lazo((0,.262,.045),(0,-1,0),(1,0,0),(0,0,1),64)
def tira(p0,p1,dirr,n,an=.0085):
    p0,p1=np.array(p0),np.array(p1);k=np.linspace(0,1,n)[:,None];c=p0+(p1-p0)*k;d=np.array(dirr[0])*(1-k)+np.array(dirr[1])*k;d/=np.linalg.norm(d,axis=1,keepdims=True)
    cintas.append(np.stack([cae(c+np.array([w*an,0,0]),d) for w in(-1,-.5,0,.5,1)],1))
tira(cu,(0,.262,.045),(ab_,(0,-1,0)),16);tira(cu,(0,.262,.045),(-ab_,(0,1,0)),14)
AP,AN,AU,AT=[],[],[],[];o=0
for C in cintas:
    n=len(C)
    for _ in range(4):
        M=C.copy();M[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
        if np.linalg.norm(C[0]-C[-1])<1e-4:M[0]=M[-1]=(C[-2]+2*C[0]+C[1])/4
        C=M
    q=C.reshape(-1,3);g=grad(base,q);C=(q+g*.0062).reshape(n,5,3);g=g.reshape(n,5,3);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C[:,2],axis=0),axis=1))])
    AP.append(C.reshape(-1,3));AN.append(g.reshape(-1,3));k=np.round(L[-1]/.017)/L[-1];AU.append(np.stack([np.repeat(L*k,5),np.tile(np.linspace(0,1,5),n)],1))
    for i in range(n-1):
        for j in range(4):a=o+i*5+j;AT+=[[a,a+1,a+5],[a+1,a+6,a+5]]
    o+=n*5
AP,AN,AU,AT=np.concatenate(AP),np.concatenate(AN),np.concatenate(AU),np.array(AT);fa=np.cross(AP[AT[:,1]]-AP[AT[:,0]],AP[AT[:,2]]-AP[AT[:,0]]);m=(fa*AN[AT].sum(1)).sum(-1)<0;AT[m]=AT[m][:,::-1]
kd=cKDTree(P);dd,ii=kd.query(AP,k=6);w=1/(dd+.004)**2;AW=(W[ii]*w[...,None]).sum(1)/w.sum(1)[:,None]
karn=cKDTree(AP)
# ---------- largo del pelo (m)
def largo(P,parte,co,den):
    x,y,z=P.T;ax=np.abs(x);L=np.full(len(P),.0092);L+=.005*sm(.05,.0,ax)*sm(.28,.33,y)*sm(-.22,.05,z)            # lomo
    cue=sm(.27,.33,y)*sm(.1,.15,z);L=L+cue*.011                                                                  # collar de pelo
    L+=.006*sm(.13,.18,z)*sm(.34,.3,y)*sm(.17,.22,y)                                                             # pecho
    pa=sm(.2,.15,y);L=L*(1-pa)+pa*(.0048+.003*sm(.05,.13,y));pie=sm(.05,.03,y);L=L*(1-pie)+pie*.0036
    c=(sm(.375,.405,y)*sm(.175,.205,z));c=np.where(parte==1,1,c);H=.0052+.007*sm(.425,.395,y)*sm(.3,.25,z)+.0035*sm(.46,.475,y)*sm(.03,0,ax)
    ho=sm(.262,.285,z);H=H*(1-ho)+ho*(.0042+.0085*sm(.412,.392,y)*sm(.336,.31,z));H=np.where(parte==1,.0105*sm(.215,.25,z)*sm(.336,.322,z)+.002,H)
    na=np.linalg.norm(P-V(0,.411,.341),axis=1);H*=sm(.011,.022,na);oj=np.linalg.norm(np.stack([ax,y,z],1)-OJO,axis=1);H*=1-.6*sm(.322,.334,z)*sm(.404,.398,y);H*=.15+.85*sm(RO*1.05,RO*1.75,oj)
    L=L*(1-c)+c*H;ta=sm(-.225,-.25,z)*sm(.27,.29,y);L=L*(1-ta)+ta*(.0155+.011*sm(.0,-.01,y-(.298+(-.205-z)*.565)))
    L=np.where(parte==2,np.where(den>0,.0012,.0034+.004*sm(.25,0,co)),L);d,_=karn.query(P);L=np.where(parte==0,np.minimum(L,.0022+.35*np.maximum(d-.009,0)+.3*np.maximum(d-.016,0)),L)
    mb=np.where(parte==0,mandib(P.astype(np.float32)),1);L*=sm(.0015,.004,mb)
    return L
LA=largo(P,parte,co,den)
# ---------- textura
vm,ix,uv=xatlas.parametrize(P.astype(np.float32),T.astype(np.uint32),N.astype(np.float32)) if False else (None,None,None)
at=xatlas.Atlas();at.add_mesh(P.astype(np.float32),T.astype(np.uint32),N.astype(np.float32));ch=xatlas.ChartOptions();ch.max_cost=8;ch.normal_seam_weight=.5;pk=xatlas.PackOptions();pk.resolution=1024;pk.padding=4;pk.bilinear=True;at.generate(ch,pk);vm,ix,uv=at[0]
print('uv',len(vm),at.chart_count,at.utilization,time.time()-t0)
R=1024;ix=ix.astype(int)
pos=np.zeros((R,R,3));nor=np.zeros((R,R,3));dirp=np.zeros((R,R,3));lar=np.zeros((R,R));inf=np.zeros((R,R,4));ok=np.zeros((R,R),bool);px=uv*R-.5;at4=np.stack([parte,co,uu,den],1)
for t in ix:
    a,b,c=px[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,R-1),min(y1,R-1)
    if x1<x0 or y1<y0:continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));q=np.stack([X,Y],-1);de_=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(de_)<1e-9:continue
    l1=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/de_;l2=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/de_;l3=1-l1-l2;m=(l1>=-.02)&(l2>=-.02)&(l3>=-.02)
    if not m.any():continue
    L=np.stack([l1[m],l2[m],l3[m]],1);o=vm[t];yy,xx=Y[m],X[m];pos[yy,xx]=L@P[o];nor[yy,xx]=L@N[o];dirp[yy,xx]=L@D[o];lar[yy,xx]=L@LA[o];inf[yy,xx]=L@at4[o];ok[yy,xx]=True
Q=pos[ok];NQ=nor[ok];NQ/=np.linalg.norm(NQ,axis=1,keepdims=True);DQ=dirp[ok];pa_,co_q,uq,dq=inf[ok].T;pa_=np.round(pa_)
print('téxeles',ok.sum(),time.time()-t0)
G=rng.random((64,64,64)).astype(np.float32)
def ruido(p,f):return map_coordinates(G,(p*f).T,order=1,mode='grid-wrap')
def fbm(p,f,n=3):
    r=0;a=.5
    for i in range(n):r=r+a*ruido(p+i*3.7,f*2**i);a*=.5
    return (r/(1-.5**n)-.5)*2
# mechones: se arrastra el ruido siguiendo la dirección del pelo
kv=cKDTree(P)
def arrastra(f,paso,n):
    r=0;tot=0
    for s in(1,-1):
        p=Q.copy()
        for i in range(n):
            if i%3==0:_,j=kv.query(p);d=D[j];d=d-NQ*(d*NQ).sum(1,keepdims=True);d=d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)*.5+DQ*.5
            w=1-i/n;r=r+w*ruido(p,f);tot+=w;p=p+s*d*paso
    r=r/tot;return (r-r.mean())/r.std()
fino=arrastra(1100,.0006,14);medio=arrastra(420,.0014,14);print('pelo',time.time()-t0)
H=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)])/255.
mez=lambda a,b,k:a*(1-k[:,None])+(b if b.ndim==2 else b[None])*k[:,None]
x,y,z=Q.T;ax=np.abs(x);C=np.tile(H('#d6b183'),(len(Q),1));mn=fbm(Q,22);C=mez(C,H('#c69768'),np.clip(.35+.5*mn,0,1))
C=mez(C,H('#ae7b49'),.42*sm(.03,0,ax)*sm(.29,.33,y)*sm(.17,.1,z))                       # raya del lomo
C=mez(C,H('#e2c8a3'),.6*sm(.25,.19,y)*sm(.13,-.1,z*0+np.abs(z+.02)))                      # barriga y bajos
C=mez(C,H('#e0c49c'),.55*sm(.3,.36,y)*sm(.09,.14,z)*(1-sm(.39,.41,y)))                    # cuello, más claro
c=sm(.38,.405,y)*sm(.17,.2,z);c=np.where(pa_==1,1,c)
C=mez(C,H('#d4b083'),c*.8);C=mez(C,H('#bd8654'),c*.6*sm(.016,.002,ax)*sm(.225,.245,z)*sm(.43,.45,y))         # veta entre los ojos
C=mez(C,H('#dfc198'),c*.55*sm(.012,.03,ax)*sm(.445,.462,y))
C=mez(C,H('#e3cda9'),c*.65*sm(.43,.405,y)*sm(.02,.035,ax)*sm(.28,.25,z))                 # carrillos claros
# hocico: caña oscura hacia la trufa, belfos negros y bigote cano
na=np.linalg.norm(Q-V(0,.411,.341),axis=1)
C=mez(C,H('#6d5644'),c*.9*sm(.27,.304,z)*sm(.397,.411,y)*np.clip(.85+.4*mn,0,1));C=mez(C,H('#7d6b5b'),c*.75*sm(.285,.31,z)*sm(.39,.4,y));C=mez(C,H('#3b2d24'),c*.9*sm(.036,.014,na+.004*fbm(Q,90)))
C=mez(C,H('#c9b698'),c*.5*sm(.28,.3,z)*sm(.402,.392,y));C=mez(C,H('#ddd3c4'),c*.75*sm(.322,.336,z)*sm(.399,.394,y)*sm(.003,.008,ax))
C=mez(C,H('#4a3b32'),.9*c*sm(.275,.3,z)*sm(.0085,.003,np.abs(y-.3875))*(pa_==0));C=mez(C,H('#3b2e28'),(pa_==1)*.7*sm(.0,.004,y-.3815)*sm(.24,.26,z))
C=mez(C,H('#cbbda6'),(pa_==1)*.8*sm(.382,.376,y))
# contorno de los ojos
eo=np.stack([ax,y,z],1)-OJO;do=np.linalg.norm(eo,axis=1);C=mez(C,H('#7d5836'),c*.5*sm(.026,.015,do));C=mez(C,H('#17110e'),c*sm(.0148,.0124,do+.0014*fbm(Q,160)))
lag=np.linalg.norm(eo-V(-.0118,-.006,.004),axis=1);C=mez(C,H('#1d1511'),c*.9*sm(.0085,.004,lag+.0015*fbm(Q,160)))
cej=np.linalg.norm((eo-V(-.003,.0195,.004))*V(.7,1.1,1),axis=1);C=mez(C,H('#3a2a1e'),c*.6*sm(.007,.002,cej+.003*fbm(Q,200)))
# pecho blanco, de la garganta a la barriga
an=np.interp(z,[-.12,-.02,.08,.15,.2],[.0,.018,.026,.032,.03]);bl=.92*sm(an+.014,an-.012,ax+.012*fbm(Q,45)+.004*fbm(Q,160))*np.where(z>.12,sm(.372,.35,y),sm(.235,.205,y))*sm(-.13,-.05,z)
C=mez(C,H('#efe3cc'),bl*(1-c)*sm(.12,.16,y))
# calcetines: dedos blancos
pie=sm(.034,.018,y+.012*fbm(Q,70)-.02*sm(.165,.182,z)-.014*sm(-.165,-.15,z)*(z<0));C=mez(C,H('#efe7da'),pie*.95)
C=mez(C,H('#d6b488'),.5*sm(.16,.08,y)*(1-pie))
# cola: más rojiza y oscura hacia la punta, clara por debajo
ta=sm(-.225,-.25,z)*sm(.27,.29,y);pu=sm(-.3,-.38,z);C=mez(C,H('#b98a58'),ta*.6);C=mez(C,H('#7d5434'),ta*pu*.8)
# orejas: aterciopeladas, más oscuras abajo y en el borde
o=pa_==2;ee=H('#b1906c')*np.ones((len(Q),1));ee=mez(ee,H('#cda26c'),sm(.2,.02,co_q));ee=mez(ee,H('#8b6d52'),.8*sm(.35,.95,co_q)*np.clip(.8+.6*mn,0,1));ee=mez(ee,H('#6f5542'),.55*sm(.78,1,np.maximum(np.abs(uq),co_q)));den_=mez(H('#9c7356')*np.ones((len(Q),1)),H('#6a4334'),sm(.3,.9,co_q));ee=mez(ee,den_,sm(.4,.6,dq))
C[o]=ee[o]
# boca por dentro
mb=np.where(pa_==0,mandib(Q.astype(np.float32)),1);C=mez(C,H('#8c4a4a'),sm(.0028,.0016,mb)*sm(.336,.325,z));arr=(pa_==1)*sm(.45,.75,NQ[:,1])*sm(.0,.003,y-.381);C=mez(C,H('#9a5552'),arr)
# mechones y sombra entre pelos
piel=np.clip(sm(.0014,.004,lar[ok]),0,1);C*=(1+(.075*medio+.125*fino)*(.35+.65*piel))[:,None];C=np.clip(C,.015,.98)
im=np.zeros((R,R,3));im[ok]=C;d,(iy,ixx)=distance_transform_edt(~ok,return_indices=True);im=im[iy,ixx];im=np.clip(im,0,1);im8=(im*255+.5).astype(np.uint8);Image.fromarray(im8).save(GENTE/'linda.webp',quality=86,method=6)
# ---------- trufa
def trufa(p):
    q=sim(p);d=elip(q,(0,.4125,.3425),(.0132,.0102,.0096));d=smin(d,elip(q,(.0078,.41,.3445),(.0072,.0082,.0078)),.005)
    ag=smin(elip(q,(.0062,.4095,.3525),(.0033,.0036,.0045)),elip(q,(.0118,.4075,.3485),(.0042,.0018,.005)),.002);d=-smin(-d,ag,.0016);d=-smin(-d,elip(q,(0,.4045,.3525),(.0009,.0075,.004)),.0014);return d
tv,tt=aligera(*malla(trufa,(-.018,.395,.328),(.018,.427,.358),.0006),1500);tn=grad(trufa,tv,.0004);f=np.cross(tv[tt[:,1]]-tv[tt[:,0]],tv[tt[:,2]]-tv[tt[:,0]]);m=(f*tn[tt].sum(1)).sum(-1)<0;tt[m]=tt[m][:,::-1]
# ---------- a fichero, con el mismo formato que las demás figuras
def pesos(W):
    k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w/=w.sum(1,keepdims=True);q=np.floor(w*255+.5).astype(int);q[:,0]+=255-q.sum(1);return k.astype(np.uint8),q.astype(np.uint8)
si,sw=pesos(W);ai,aw=pesos(AW);BAJA=.05
def corta(p):
    p=np.array(p,float);y=p[...,1].copy();z=p[...,2];p[...,2]=np.where((y>.35)&(z>.25),.25+(z-.25)*.82,z);p[...,1]=np.where(y<.03,y,np.where(y<.19,.03+(y-.03)*(.16-BAJA)/.16,y-BAJA));return p
i16=lambda a:np.round(a/2.5*32767).astype(np.int16);i8=lambda a:np.round(a*127).astype(np.int8);u16=lambda a:np.round(np.clip(a,0,1)*65535).astype(np.uint16)
fuerza=np.round(np.clip(LA,0,.0255)*1e4).astype(np.uint8);dj=(parte==1).astype(np.uint8)+2*(parte==2).astype(np.uint8)
B=[('ix',ix.astype(np.uint16)),('pos',i16(corta(P[vm]))),('uv',u16(uv)),('aix',AT.astype(np.uint16)),('apos',i16(corta(AP))),('auv',(AU*256).astype(np.uint16)),('tix',tt.astype(np.uint16)),('tpos',i16(corta(tv))),
 ('nor',i8(N[vm])),('dir',i8(D[vm])),('anor',i8(AN)),('tnor',i8(tn)),('si',si[vm]),('sw',sw[vm]),('largo',fuerza[vm]),('parte',dj[vm]),('caida',np.round(co[vm]*255).astype(np.uint8)),('asi',ai),('asw',aw)]
datos=b'';ind=[]
for k,a in B:
    while len(datos)%4:datos+=b'\0'
    ind.append([k,a.dtype.name,len(datos),a.size]);datos+=a.tobytes()
cabj={'alto':.425,'padres':PA,'huesos':HU,'reposo':[[round(float(q),4) for q in corta(PO[h])]+[0,0,0,1] for h in HU],'v':ind};s=json.dumps(cabj,separators=(',',':')).encode();s+=b' '*((-4-len(s))%4)
open(GENTE/'linda.bin','wb').write(struct.pack('<I',len(s))+s+datos);print('listo',len(vm),len(ix),len(datos),len(AP),len(tv),time.time()-t0)
