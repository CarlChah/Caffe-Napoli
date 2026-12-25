# lays the finer head onto a game head: gives every point of it a place in that head's picture, and its bones
import sys;sys.path.insert(0,'/tmp/cn/fit')
from rb import *
import scipy.sparse as sp,scipy.sparse.linalg as sl,trimesh
from scipy.interpolate import RBFInterpolator
k=sys.argv[1];NV=11248
z=np.load('ict.npz');n=z['n']/100;Q=z['Q'][:11144];T=np.concatenate([Q[:,:3],Q[Q[:,3]>=0][:,[0,2,3]]]);P0=n[:NV]
lm=np.load('lm.npz');d=load(k);h=np.char.find(d['part'],'head')>=0;TT=d['tri'][h];TT=TT[outer(d)];RP=d['pos']
def vnorm(P,T):
    N=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);v=np.zeros_like(P)
    for q in range(3):np.add.at(v,T[:,q],N)
    return v/(np.linalg.norm(v,axis=1,keepdims=True)+1e-15)
# welded normals of the game head (its points are split along the edges of the picture)
_,inv=np.unique(np.round(RP,5),axis=0,return_inverse=True);inv=inv.ravel();vn=np.zeros((inv.max()+1,3));N=np.cross(RP[TT[:,1]]-RP[TT[:,0]],RP[TT[:,2]]-RP[TT[:,0]])
for q in range(3):np.add.at(vn,inv[TT[:,q]],N)
RN=(vn/(np.linalg.norm(vn,axis=1,keepdims=True)+1e-15))[inv]
# --- marks: the detected ones that face forward, and the ears by hand
EAR={'ict':(.0393,.0724,[(270,246),(369,360),(322,520),(190,598),(133,580),(215,290),(205,410),(175,462),(195,503),(295,430)]),'barista':(.05,.0,[(293,228),(422,350),(338,552),(193,628),(143,592),(223,290),(223,400),(183,475),(198,500),(323,440)]),'customer':(.05,.0,[(306,147),(410,270),(312,515),(221,583),(173,548),(246,220),(241,370),(211,430),(236,470),(336,360)])}
def ear(name,P,T):
    if name=='ict':e=P[(P[:,0]>.09)&(P[:,1]>-.05)&(P[:,1]<.06)];c=(e.min(0)+e.max(0))/2
    else:c=np.array([.09,1.665,0])
    o=[]
    m=trimesh.Trimesh(P,T,process=False)
    for x,y in EAR[name][2]:
        L=np.array([[.2,c[1]+.05-y*1.35/9000,c[2]+.05-x*1.35/9000]]);loc,_,_=m.ray.intersects_location(L,[[-1,0,0]]);o.append(loc[np.argmax(loc[:,0])] if len(loc) else [np.nan]*3)
    return np.array(o)
ea,eb=ear('ict',n,T),ear(k,RP,TT);print('ears missing',np.isnan(ea[:,0]).sum(),np.isnan(eb[:,0]).sum())
a=lm['ict']/100;b=lm[k];ok=~np.isnan(a[:,0])&~np.isnan(b[:,0])
tm=trimesh.Trimesh(n,T,process=False);nn=vnorm(n,T)[T[tm.nearest.on_surface(np.nan_to_num(a))[2]]].mean(1);rm=trimesh.Trimesh(RP,TT,process=False);rn=RN[TT[rm.nearest.on_surface(np.nan_to_num(b))[2]]].mean(1)
ok&=(nn[:,2]>.45)&(rn[:,2]>.45);ok[468:]=False   # not the eyeballs
# not on the eyeballs either: marks must lie on the skin
ok&=(np.linalg.norm(tm.nearest.on_surface(np.nan_to_num(a))[0]-a,axis=1)<.0008)&(np.linalg.norm(rm.nearest.on_surface(np.nan_to_num(b))[0]-b,axis=1)<.0008)
a,b=a[ok],b[ok];mir=lambda q:q*[-1,1,1];e=~np.isnan(ea[:,0])&~np.isnan(eb[:,0]);a=np.vstack([a,ea[e],mir(ea[e])]);b=np.vstack([b,eb[e],mir(eb[e])]);print('marks',len(a))
# both halves the same
a,b=np.vstack([a,mir(a)]),np.vstack([b,mir(b)]);_,u=np.unique(np.round(a,3),axis=0,return_index=True);a,b=a[u],b[u]
ca,cb=a.mean(0),b.mean(0);U,S,Vt=np.linalg.svd((a-ca).T@(b-cb));R=np.eye(3);s=S.sum()/((a-ca)**2).sum();X=lambda q:(q-ca)*s+cb;print('scale',s)
f=RBFInterpolator(X(a),b-X(a),kernel='linear',smoothing=2e-4,degree=1);P=X(P0)+f(X(P0))
# --- settle onto the surface, smoothly
E=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(NV,NV));A=(A+A.T).tocsr();dg=np.asarray(A.sum(1)).ravel();L=sp.diags(1/np.maximum(dg,1))@A-sp.eye(NV)
used=dg>0;LL=(L.T@L).tocsc()
def near(P):
    c,dist,t=rm.nearest.on_surface(P);tr=TT[t];bc=trimesh.triangles.points_to_barycentric(RP[tr],c);bc=np.clip(np.nan_to_num(bc),0,1);bc/=bc.sum(1,keepdims=True)+1e-12;return c,dist,t,bc
for it,lam in enumerate((30,12,5,2,.8,.4)):
    c,dist,t,bc=near(P);nb=np.einsum('ij,ijk->ik',bc,RN[TT[t]]);na=vnorm(P,T);w=((nb*na).sum(1)>.35)*np.exp(-(dist/.012)**2)*used
    W=sp.diags(w);D=c-P;M=(W+lam*LL+1e-6*sp.eye(NV)).tocsc();lu=sl.splu(M);P=P+np.stack([lu.solve(w*D[:,q]) for q in range(3)],1);print(it,'mean mm',(dist*w).sum()/w.sum()*1000)
from scipy.spatial import cKDTree
pass
c,dist,t,bc=near(P)
np.savez(f'reg_{k}.npz',P=P,dist=dist,ca=ca,cb=cb,s=s,T=T)
# --- place in the picture: looked up separately for the left and the right half, so nothing is stretched across the seam at the back
out={}
cx=RP[TT].mean(1)[:,0]
for sg in(1,-1):
    K=TT[cx*sg>-1e-5];m=trimesh.Trimesh(RP,K,process=False);q=P.copy();q[:,0]=np.where(q[:,0]*sg<0,0,q[:,0]);c,ds,t=m.nearest.on_surface(q);tr=K[t];bb=np.clip(np.nan_to_num(trimesh.triangles.points_to_barycentric(RP[tr],c)),0,1);bb/=bb.sum(1,keepdims=True)
    out[sg]=np.einsum('ij,ijk->ik',bb,d['uv'][tr]);
    if sg==1:
        pass
c,ds,t=rm.nearest.on_surface(P);tr=TT[t];bb=np.clip(np.nan_to_num(trimesh.triangles.points_to_barycentric(RP[tr],c)),0,1);bb/=bb.sum(1,keepdims=True)
names=sorted({x for i in np.unique(TT) for x,_ in d['w'][i]});ni={x:i for i,x in enumerate(names)};WT=np.zeros((len(RP),len(names)))
for i in np.unique(TT):
    for x,v in d['w'][i]:WT[i,ni[x]]+=v
w=np.einsum('ij,ijk->ik',bb,WT[tr]);sm=(sp.diags(1/np.maximum(dg,1))@A).tocsr()
for _ in range(3):w=.5*w+.5*(sm@w)
w/=w.sum(1,keepdims=True)+1e-12
np.savez(f'map_{k}.npz',uR=out[1],uL=out[-1],w=w,names=names,nrm=np.einsum('ij,ijk->ik',bb,RN[tr]),surf=c)
print(names)
