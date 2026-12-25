# The shepherd: rounder body, pointed ears, how his fur lies, and a real harness.
# python3 dog.py dog-germanshepard-01.glb PICTURE_DIR OUT_MODELS OUT_TEX
import sys,glob,cv2,numpy as np
from scipy.spatial import cKDTree
from slim import read,Out,prim,write
SRC,PIC,OM,OT=sys.argv[1:5];K=1/.88   # the game draws him at .88
j,acc=read(SRC);sk=j['skins'][0];ibm=acc(sk['inverseBindMatrices']);names=[j['nodes'][k]['name'].replace('dog ','') for k in sk['joints']];BP={n:np.linalg.inv(ibm[i].reshape(4,4).T.astype(float))[:3,3] for i,n in enumerate(names)}
p=j['meshes'][0]['primitives'][0];a=p['attributes'];P=acc(a['POSITION']).astype(float);N=acc(a['NORMAL']).astype(float);U=acc(a['TEXCOORD_0']).astype(float)*[1,-1]+[0,1];J=acc(a['JOINTS_0']).astype(int);W=acc(a['WEIGHTS_0']).astype(float);F=acc(p['indices']).reshape(-1,3).astype(int)
nj=len(names);D=np.zeros((len(P),nj));np.add.at(D,(np.arange(len(P))[:,None],J),W);D/=D.sum(1,keepdims=True)
# ears come to a soft point instead of a cut edge
for s in(1,-1):
    e=(P[:,0]*s>.055)&(P[:,1]>.80);t=np.clip((P[:,1]-.835)/.035,0,1)**1.3*e;tip=np.array([s*.122,.888,.545]);P[:,0]+=(tip[0]-P[:,0])*.72*t;P[:,2]+=(tip[2]-P[:,2])*.35*t;P[:,1]+=.013*t**2
def weld(P):
    _,i=np.unique(P.round(5),axis=0,return_inverse=True);return i.ravel()
def normals(P,F,w):
    n=np.zeros((w.max()+1,3));f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3):np.add.at(n,w[F[:,k]],f)
    n=n[w];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
w=weld(P);n2=normals(P,F,w);print('normals agree',(n2*N).sum(1).mean().round(3));N=n2
def split(P,N,U,D,F):   # each triangle in four, new points on the curved surface
    E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);e,inv=np.unique(E,axis=0,return_inverse=True);inv=inv.ravel();a,b=e.T;d=P[b]-P[a]
    M=(P[a]+P[b])/2-((d*N[a]).sum(1,keepdims=True)*N[a]-(d*N[b]).sum(1,keepdims=True)*N[b])/8;m=len(P)+inv.reshape(3,-1)
    F2=np.concatenate([np.c_[F[:,0],m[0],m[2]],np.c_[m[0],F[:,1],m[1]],np.c_[m[2],m[1],F[:,2]],np.c_[m[0],m[1],m[2]]]);h=lambda x:(x[a]+x[b])/2;nn=h(N);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    return np.r_[P,M],np.r_[N,nn],np.r_[U,h(U)],np.r_[D,h(D)],F2
P,N,U,D,F=split(P,N,U,D,F);N=normals(P,F,weld(P))
# ---- how the fur lies: direction and length for every point
dom=np.array(names)[D.argmax(1)];x,y,z=P.T;ss=lambda t,a,b:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
d=np.zeros_like(P);L=np.full(len(P),.026)
nose=np.array([0,.655,.72])
for i in range(len(P)):
    b=dom[i];q=P[i];s=b[2:]
    if b in('Head','Xtra Eye L','Xtra Eye R','Xtra Mouth','Neck2'):
        d[i]=(q-nose)+[0,0,-.02];r=np.linalg.norm(q-nose);L[i]=np.interp(r,[.05,.12,.17,.24,.30],[.0,.005,.010,.020,.032])
    elif b.startswith('Ear'):e=BP[b];d[i]=np.array([np.sign(q[0])*.03,.09,.03]);L[i]=.011
    elif b in('Neck','Neck1','L Clavicle','R Clavicle'):d[i]=[0,-.55,-1] if q[1]>.52 else [0,-1,-.45];L[i]=.040 if q[1]>.45 else .034
    elif b.startswith('Tail'):
        k=['Tail','Tail1','Tail2','Tail3'].index(b);t=['Tail','Tail1','Tail2','Tail3'];d[i]=(BP[t[k+1]]-BP[t[k]]) if k<3 else np.array([0,-.10,-.13]);d[i]=d[i]/np.linalg.norm(d[i])+N[i]*.15;L[i]=.050 if N[i,1]>0 else .066
    elif 'Arm' in b or 'Forearm' in b or 'Hand' in b or 'Finger' in b:d[i]=[0,-1,-.30];L[i]=np.interp(q[1],[.02,.08,.25,.42,.52],[.0,.007,.010,.022,.028])+(.012 if N[i,2]<-.4 and .12<q[1]<.4 else 0)
    elif 'Thigh' in b or 'Calf' in b or 'Foot' in b or 'Toe' in b:d[i]=[0,-1,-.45];L[i]=np.interp(q[1],[.02,.08,.22,.36,.50],[.0,.007,.011,.026,.028])+(.020 if N[i,2]<-.35 and q[1]>.24 else 0)
    else:d[i]=[0,-.25-.9*(1-max(0,N[i,1])),-1];L[i]=.028+(.010 if N[i,1]<-.4 else 0)+.006*ss(z[i],.15,.30)
ed=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);wd=weld(P);A=wd[ed];nw=wd.max()+1;cnt=np.zeros(nw);np.add.at(cnt,wd,1)
def avg(v):o=np.zeros((nw,v.shape[1]));np.add.at(o,wd,v);return o/cnt[:,None]
d/=np.linalg.norm(d,axis=1,keepdims=True);v=avg(np.c_[d,L])
for _ in range(5):
    o=v.copy();c=np.ones((nw,1))
    for a1,b1 in((0,1),(1,0)):np.add.at(o,A[:,a1],v[A[:,b1]]);np.add.at(c,A[:,a1],1.)
    v=o/c
d=v[wd,:3];L=v[wd,3];d-=(d*N).sum(1,keepdims=True)*N;d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
# wet eyes and nose
gl=np.zeros(len(P))
for s in(1,-1):gl=np.maximum(gl,1-ss(np.linalg.norm(P-P[(dom=='Xtra Eye '+('L' if s>0 else 'R'))].mean(0),axis=1),.010,.020))
gl=np.maximum(gl,.75*(1-ss(np.linalg.norm(P-[0,z.argmax()*0+P[z.argmax(),1],z.max()],axis=1),.016,.034)));L*=1-np.clip(gl*3,0,1)
# ---- harness: bands laid on the body, following the bones beneath
R=np.random.default_rng(1);ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1);body=(P[F].mean(1)[:,1]>.29)&(P[F].mean(1)[:,2]>-.12)&(P[F].mean(1)[:,2]<.47)
limb=np.isin(dom,['L Forearm','R Forearm','L Hand','R Hand','L UpperArm','R UpperArm']);T=np.where(body)[0];t=R.choice(T,90000,p=ar[T]/ar[T].sum());q=R.random((90000,2));m=q.sum(1)>1;q[m]=1-q[m];B=np.c_[1-q.sum(1),q];mix=lambda X:(X[F[t]]*B[...,None]).sum(1);SP,SN,SD=mix(P),mix(N),mix(D);tree=cKDTree(SP)
SK=SD.copy();calm=False   # calm: the back pad moves with the trunk only, not with the shoulder blades
to={**{f'{q} {b}':'Spine2' for q in 'LR' for b in('Clavicle','UpperArm','Forearm','Hand','Finger0')},'Pelvis':'Spine','L Thigh':'Spine','R Thigh':'Spine','Neck2':'Neck1','Head':'Neck1'}
for q,b in to.items():SD[:,names.index(b)]+=SD[:,names.index(q)];SD[:,names.index(q)]=0
V=[];VN=[];VC=[];VD=[];VF=[];hid=[];nv=0
def add(pos,nor,col,wt,f):
    global nv
    V.append(pos);VN.append(nor);VC.append(np.broadcast_to(col,pos.shape).copy() if np.ndim(col)==1 else col);VD.append(wt);VF.append(np.asarray(f)+nv);nv+=len(pos)
BLK=np.array([.018,.018,.020]);REF=np.array([.42,.43,.45]);MET=np.array([.55,.56,.58])
def lay(q,push=.0):   # nearest place on the body, evened out over neighbours
    dd,i=tree.query(q,k=24);wg=1/(dd+.004);wg/=wg.sum(1,keepdims=True);n=(SN[i]*wg[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);j2=tree.query(q,k=1500)[1][:,::5];return (SP[i]*wg[...,None]).sum(1),n,(SD if calm else SK)[j2[:,:24 if not calm else None]].mean(1)   # straps bend less sharply than skin
def band(path,wide,th=.007,closed=False,trim=True,seg=70,cross=13):
    path=np.asarray(path,float);k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];s=np.linspace(0,k[-1],seg);c=np.stack([np.interp(s,k,path[:,i]) for i in range(3)],1)
    for _ in range(6):
        cc=c.copy();cc[1:-1]=(c[:-2]+2*c[1:-1]+c[2:])/4
        if closed:cc[0]=cc[-1]=(c[-2]+2*c[0]+c[1])/4
        c=cc
    c0,n0,_=lay(c);tg=np.gradient(c0,axis=0)
    if closed:tg[0]=tg[-1]=c0[1]-c0[-2]
    side=np.cross(tg,n0);side/=np.linalg.norm(side,axis=1,keepdims=True);w=np.broadcast_to(np.asarray(wide(np.linspace(0,1,seg)) if callable(wide) else wide,float),(seg,));u=np.linspace(-1,1,cross);G=c0[:,None]+side[:,None]*(u[None,:,None]*w[:,None,None]);g,gn,gd=lay(G.reshape(-1,3));g=g.reshape(seg,cross,3);gn=gn.reshape(seg,cross,3)
    for _ in range(3):
        h=g.copy();h[1:-1]=(g[:-2]+2*g[1:-1]+g[2:])/4
        if closed:h[0]=h[-1]=(g[-2]+2*g[0]+g[1])/4
        g=h
    hid.append(g.reshape(-1,3));prof=th*(1-np.abs(u)**8)+.0025*np.where(np.abs(u)<1,1,0)-.004*(np.abs(u)==1);g=g+gn*prof[None,:,None]
    f=[]
    for i in range(seg-1):
        for k2 in range(cross-1):o=i*cross+k2;f+=[[o,o+cross,o+1],[o+1,o+cross,o+cross+1]]
    f=np.array(f);pp=g.reshape(-1,3);nn=normals(pp,f,weld(pp) if closed else np.arange(len(pp)))
    if (nn*gn.reshape(-1,3)).sum()<0:f=f[:,::-1];nn=-nn
    au=np.tile(np.abs(u),seg);col=np.where((trim&(au>.62)&(au<.78))[:,None],REF,BLK);add(pp,nn,col,gd,f)
def rod(path,r,col,wt,seg=20,rs=8):
    path=np.asarray(path,float);k=np.linspace(0,1,len(path));s=np.linspace(0,1,seg);c=np.stack([np.interp(s,k,path[:,i]) for i in range(3)],1);tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);up=np.array([0,1,.01]);a1=np.cross(tg,up);bad=np.linalg.norm(a1,axis=1)<.1;a1[bad]=np.cross(tg[bad],[1,0,0]);a1/=np.linalg.norm(a1,axis=1,keepdims=True);b1=np.cross(tg,a1);an=np.linspace(0,2*np.pi,rs,endpoint=False);n=(a1[:,None]*np.cos(an)[None,:,None]+b1[:,None]*np.sin(an)[None,:,None]);pp=(c[:,None]+n*r).reshape(-1,3);f=[]
    for i in range(seg-1):
        for q2 in range(rs):o=i*rs+q2;o2=i*rs+(q2+1)%rs;f+=[[o,o+rs,o2],[o2,o+rs,o2+rs]]
    n=n.reshape(-1,3);f=np.array(f);fn=np.cross(pp[f[:,1]]-pp[f[:,0]],pp[f[:,2]]-pp[f[:,0]])
    if (fn*n[f[:,0]]).sum()<0:f=f[:,::-1]
    add(pp,n,col,np.broadcast_to(wt,(len(pp),nj)).copy(),f)
zg=.085*K;th=np.linspace(0,2*np.pi,90);band(np.c_[.17*np.sin(th),.47+.21*np.cos(th),np.full(90,zg)],.026,closed=True,seg=90)
# back pad: a wide padded saddle over the shoulders
calm=True
band([[-.15,.55,.165],[-.12,.63,.165],[0,.70,.165],[.12,.63,.165],[.15,.55,.165]],lambda s:.105-.030*np.abs(2*s-1)**3,th=.012,seg=46,cross=27)
# chest: from the pad's lower corners round the front
calm=False
band([[-.150,.565,.225],[-.150,.52,.30],[-.105,.475,.385],[0,.450,.43],[.105,.475,.385],[.150,.52,.30],[.150,.565,.225]],.021)
band([[0,.45,.42],[0,.37,.38],[0,.32,.28],[0,.29,.18],[0,.29,zg]],.017,seg=40)
calm=True;top,tn,tw=lay(np.array([[0,.70,.10],[0,.70,.165],[0,.70,.235]]));h=np.array([0,1,0]);rod([top[0]+h*.012,top[0]+h*.034+[0,0,.008],top[1]+h*.044,top[2]+h*.034-[0,0,.008],top[2]+h*.012],.0085,BLK,tw[1],26,10)
r0,_,rw=lay(np.array([[0,.70,.062]]));an=np.linspace(0,2*np.pi,25);rod(np.c_[.017*np.cos(an),r0[0,1]+.020+.013*np.sin(an),np.full(25,r0[0,2])+.006*np.sin(an)],.0028,MET,rw[0],48,7)
for s in(1,-1):   # buckles low on the girth and beside the chest
    calm=False
    for q,wx,wy in(([s*.17,.44,zg],.020,.028),([s*.150,.54,.265],.017,.023)):
        c,n,wt=lay(np.array([q]));n=n[0];c=c[0]+n*.012;v1=np.cross(n,[0,0,1]);v1/=np.linalg.norm(v1);v2=np.cross(n,v1);G=[];f=[]
        for i,(sx,sy,o) in enumerate([(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0),(-.8,-.8,1),(.8,-.8,1),(.8,.8,1),(-.8,.8,1)]):G.append(c+v2*sx*wx+v1*sy*wy+n*.007*o-n*.004*(1-o))
        f=[[4,5,6],[4,6,7]]+[t for i in range(4) for t in([i,(i+1)%4,4+(i+1)%4],[i,4+(i+1)%4,4+i])];G=np.array(G);f=np.array(f)
        if np.dot(np.cross(G[5]-G[4],G[6]-G[4]),n)<0:f=f[:,::-1]
        G=G[f.ravel()];f=np.arange(len(G)).reshape(-1,3);nn=np.cross(G[1::3]-G[::3],G[2::3]-G[::3]).repeat(3,0);nn/=np.linalg.norm(nn,axis=1,keepdims=True);add(G,nn,np.array([.035,.035,.038]),np.broadcast_to(wt[0],(len(G),nj)).copy(),f)
# no fur under the straps, and it is pressed flat beside them
dist=cKDTree(np.concatenate(hid)).query(P)[0];L*=ss(dist,.006,.034)
def four(D):
    i=np.argsort(-D,1)[:,:4];w=np.take_along_axis(D,i,1);return i,w/w.sum(1,keepdims=True)
o=Out();i4,w4=four(D);a=prim(o,P,N,U,i4,w4,F,0);a['attributes']['_FUR']=o.add(np.float32(np.c_[d,L]),'VEC4',target=34962);a['attributes']['_GLOSS']=o.add(np.float32(gl[:,None]),'SCALAR',target=34962)
hp,hn,hc,hd,hf=map(np.concatenate,(V,VN,VC,VD,VF));i4,w4=four(hd);b=prim(o,hp,hn,hp[:,:2],i4,w4,hf,1);b['attributes']['COLOR_0']=o.add(np.float32(hc),'VEC3',target=34962)
write(OM+'/dog2.glb',j,o,[a,b],['dog','harness'],ibm);print('dog',len(F),'harness',len(hf),len(o.b))
n=cv2.imread(glob.glob(PIC+'/*bump*')[0]);cv2.imwrite(OT+'/dog_n.jpg',cv2.resize(n,(1024,1024),interpolation=cv2.INTER_AREA),[1,90])
