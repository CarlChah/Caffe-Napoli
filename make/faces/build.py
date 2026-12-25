# makes models/<id>_face.bin: build.py <body: barista|customer> <id> <seed> <amount of the invented face 0..1> [hairvolume 0..1]
import sys;sys.path.insert(0,'/tmp/cn/fit')
from prev import *
import scipy.sparse as sp,scipy.sparse.linalg as sl,trimesh,struct
k,ident,seed,amt=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]);hv=float(sys.argv[5]) if len(sys.argv)>5 else 1.
z=np.load('ict.npz');r=np.load(f'reg_{k}.npz');m=dict(np.load(f'map_{k}.npz'));d=load(k);Q=z['Q'];ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
NF=11248;NA=14062                       # skin; skin + inside of the lips + eye sockets
tr=lambda q:np.concatenate([q[:,[0,1,2]],q[q[:,3]>=0][:,[0,2,3]]])
T=tr(Q[:14034]);Tf=tr(Q[:11144])
w=np.random.default_rng(seed).normal(0,1,100)*.95 if seed else np.zeros(100)
EXTRA=dict(a.split('=')for a in sys.argv[6:])
G=(z['n']+np.tensordot(w,z['I'],1))
for e,v in EXTRA.items():
    x_=z[e] if e in z else np.array([l.split()[1:4] for l in open('/home/user/ict-vgl/ict-facekit/FaceXModel/'+e+'.obj') if l.startswith('v ')],float)-z['n'];G=G+float(v)*x_
S=(G/100-r['ca'])*r['s']+r['cb']         # the invented face, in the game's place and size
S0=(z['n']/100-r['ca'])*r['s']+r['cb']
R=np.vstack([r['P'],S0[NF:]])            # the old face, at the finer mesh
E=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(NA,NA));A=(A+A.T).tocsr();dg=np.asarray(A.sum(1)).ravel();Mn=(sp.diags(1/np.maximum(dg,1))@A).tocsr();L=Mn-sp.eye(NA)
def spread(free_w,D):                    # smooth in-between of what is fixed
    W=sp.diags(free_w);lu=sl.splu((W+.6*(L.T@L)+1e-7*sp.eye(NA)).tocsc());return np.stack([lu.solve(free_w*D[:,q]) for q in range(D.shape[1])],1)
# iron the old head's flat facets out of skull and neck
Rs=R.copy()
for _ in range(25):Rs[:NA]=Rs[:NA]+.5*(Mn@Rs[:NA]-Rs[:NA]);Rs[:NA]=Rs[:NA]-.52*(Mn@Rs[:NA]-Rs[:NA])
idx=np.arange(NA);y=Rs[:NA,1];zz=Rs[:NA,2]
neck=(idx>=6706)&(idx<NF)&(y<1.525)
im=cv2.imread(f'/home/user/work/site0/tex/{k}_head.jpg');uv0=np.where(R[:NF,:1]>=0,m['uR'],m['uL']);
skull=np.zeros(NA,bool);skull[:NF]=(idx[:NF]>=6706)&(y[:NF]>1.735)
D=(Rs-S)[:NA];cons=np.zeros(NA);cons[neck]=1;D2=D.copy()
face=(idx<6706);cons[face]=1;D2[face]=0
cons[skull]=.6;D2[skull]=D[skull]*hv
F=spread(cons,D2);F[face]=0 if False else F[face]
P=S.copy();P[:NA]+=F
if amt<1:                                # part old face, part new one
    D3=(Rs-P)[:NA]
    lip=np.arange(NA)>=NF;c=np.ones(NA);c[lip]=0;P[:NA]+=(1-amt)*spread(c,D3)
CUT=lambda p:1.572-.62*np.clip(p[...,2]+.02,0,.075)       # height of the line where the open-necked body's own skin takes over: high at the back, low in front
if k=='customer':
    onto=1-ss(m['surf'][:,1]-CUT(m['surf']),.012,.045);onto[:6706]=0;P[:NF]+=(m['surf']-P[:NF])*onto[:,None]
# eyes and lashes go where the lids went
rim=np.unique(T[(T>=NF+2046).any(1)]);rim=rim[rim<NF]
def lidshift(side):
    q=rim[(S[rim,0]>0)==(side>0)];return (P[q]-S[q]).mean(0)
eyeL,eyeR=np.arange(21451,22221),np.arange(23021,23791)
sh={1:lidshift(1),-1:lidshift(-1)};print('eye shift mm',{a:np.round(b*1000,1) for a,b in sh.items()})
for v,s in((eyeL,1),(eyeR,-1)):P[v]+=sh[s]
la=np.arange(25351,26719);sd=np.where(S[la,0]>0,1,-1);from scipy.spatial import cKDTree
near=cKDTree(S[:NF]).query(S[la])[1];P[la]+=(P[:NF]-S[:NF])[near]
# ---- bones
names=[str(x) for x in m['names']];nm=len(names);names+=sorted({b for i in np.unique(d['tri'][np.char.find(d['part'],'head')>=0]) for b,_ in d['w'][i]}-set(names));wt=np.zeros((NA,len(names)));wt[:NF,:nm]=m['w'];c=np.zeros(NA);c[:NF]=1e3
lu=sl.splu((sp.diags(c)-L+1e-9*sp.eye(NA)).tocsc());wt=np.stack([lu.solve(c*wt[:,q]) for q in range(len(names))],1)
wt=np.clip(wt,0,None);wt/=wt.sum(1,keepdims=True)
# ---- the picture: two sides, split at the seam
side=P[T].mean(1)[:,0]>=0
uR=np.vstack([m['uR'],np.zeros((NA-NF,2))]);uL=np.vstack([m['uL'],np.zeros((NA-NF,2))])
DARK=np.array([.085,1-.905]);PINK=np.array([.215+.0,1-.865])  # dark of the mouth; edge of the eye
for u in(uR,uL):
    # behind the lips: the lip's own colour runs into the dark
    lu2=c.copy();q=np.zeros(NA,bool);q[NF:13294]=True
    dist=np.linalg.norm(P[:NA]-P[cKDTree(P[:NF]).query(P[:NA])[1]],axis=1)
    nn=cKDTree(P[:NF]).query(P[:NA])[1]
    u[NF:]=u[nn[NF:]]
used=np.unique(T);key={};vs=[];tri=np.zeros_like(T)
for ti,t in enumerate(T):
    u=uR if side[ti] else uL
    for q in range(3):
        v=t[q];a=(v,round(u[v,0],3),round(u[v,1],3))
        if a not in key:key[a]=len(vs);vs.append((v,u[v,0],u[v,1]))
        tri[ti,q]=key[a]
vs=np.array(vs);vi=vs[:,0].astype(int);UV=vs[:,1:]
def normals(P,T,n):
    N=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);v=np.zeros((n,3))
    for q in range(3):np.add.at(v,T[:,q],N)
    return v/(np.linalg.norm(v,axis=1,keepdims=True)+1e-15)
NM=normals(P,T,len(P));nk=ss(1.53-P[:NF,1],0,.02)[:,None]*(idx[:NF,None]>=6706);nk=np.maximum(nk,onto[:,None]) if k=='customer' else nk;NM[:NF]=NM[:NF]*(1-nk)+m['nrm']*nk;NM/=np.linalg.norm(NM,axis=1,keepdims=True)+1e-15
# neck: what lies beyond the old head's own edge goes; the old neck stays underneath
drop=np.zeros(len(P),bool);drop[:NF]=(r['dist']>.0022)&(P[:NF,1]<1.56)&(idx[:NF]>=6706)
bnd=trimesh.Trimesh(d['pos'],d['tri'][np.char.find(d['part'],'head')>=0],process=False);from collections import Counter
_,iw=np.unique(np.round(d['pos'],5),axis=0,return_inverse=True);iw=iw.ravel();ct=Counter(tuple(sorted(x)) for t in iw[d['tri'][np.char.find(d['part'],'head')>=0]] for x in(t[[0,1]],t[[1,2]],t[[2,0]]));be=np.array([a for a,q in ct.items() if q==1]);first=np.unique(iw,return_index=True)[1];A0,B0=d['pos'][first[be[:,0]]],d['pos'][first[be[:,1]]];lowb=(A0[:,1]<1.56)&(B0[:,1]<1.56);A0,B0=A0[lowb],B0[lowb]
def toedge(q):
    ab=B0-A0;t=np.clip(((q[:,None]-A0)*ab).sum(2)/(ab*ab).sum(1),0,1);return np.linalg.norm(q[:,None]-A0-t[...,None]*ab,axis=2).min(1)
lo_=np.where((P[:NF,1]<1.56)&(idx[:NF]>=6706))[0];drop[lo_]|=(toedge(m['surf'][lo_])<.0003)
P[:NF]+=NM[:NF]*.0004*nk
om=trimesh.Trimesh(d['pos'],d['tri'][np.char.find(d['part'],'head')>=0],process=False);q_=np.where((P[:NF,1]<1.55)&(idx[:NF]>=6706)&(P[:NF,2]<.01)&(np.abs(P[:NF,0])>.05))[0];drop[q_]|=om.nearest.on_surface(P[q_])[1]>.0025;print('neck points off the old surface',int(drop[q_].sum()),'of',len(q_))
tri0=tri.copy();ed=np.linalg.norm(P[T]-P[np.roll(T,1,1)],axis=2).max(1);ed0=np.linalg.norm(S[T]-S[np.roll(T,1,1)],axis=2).max(1);ok=~drop[T].any(1)&~((P[T][:,:,1].min(1)<1.56)&(T>=6706).all(1)&((ed>2.2*ed0)|(ed0>2.5*ed)));from scipy.sparse.csgraph import connected_components as _cc
t_=T[ok];g_=sp.coo_matrix((np.ones(2*len(t_)),(np.r_[t_[:,0],t_[:,1]],np.r_[t_[:,1],t_[:,2]])),(NA,NA));lb_=_cc(g_,False)[1];big=np.bincount(lb_[t_[:,0]]).argmax();ok&=(lb_[T[:,0]]==big)|(T[:,0]>=NF)|(P[T][:,:,1].min(1)>1.56);tri=tri[ok]
if k=='customer':
    low_=(T>=6706).all(1)&(T<NF).all(1)&(P[T][:,:,1].min(1)<1.62);ok=~low_|((P[T][:,:,1]>=CUT(P[T])).all(1)&(ed<=1.8*ed0));tri=np.array(tri0)[ok]
# ---- how much open sky each point sees: soft shadow in lids, nostrils, ears, under the chin
eyT=np.vstack([tr(Q[21496:22296]),tr(Q[23094:23894])]);occ=trimesh.Trimesh(P,np.vstack([T[ok],eyT]),process=False)
rng=np.random.default_rng(1);K=96;h=rng.random((K,2));rr=np.sqrt(h[:,0]);ph=h[:,1]*2*np.pi;loc=np.stack([rr*np.cos(ph),rr*np.sin(ph),np.sqrt(1-h[:,0])],1)
def ao(idx_,N,far=.07):
    n=N[idx_];a=np.where(np.abs(n[:,:1])<.8,[[1,0,0]],[[0,1,0]]);t=np.cross(a,n);t/=np.linalg.norm(t,axis=1,keepdims=True);b=np.cross(n,t)
    dr=(loc[None,:,0,None]*t[:,None]+loc[None,:,1,None]*b[:,None]+loc[None,:,2,None]*n[:,None]);o=np.repeat(P[idx_]+n*.0004,K,0);hit=np.zeros(len(o))
    lo,ry,_=occ.ray.intersects_location(o,dr.reshape(-1,3),multiple_hits=False);dd=np.linalg.norm(lo-o[ry],axis=1);hit[ry]=np.clip(1-dd/far,0,1)**.5;return 1-hit.reshape(-1,K).mean(1)
uq,iv=np.unique(vi,return_inverse=True);aos=ao(uq,NM)[iv]
parts=[]
def add(name,P_,N_,U_,W_,A_,T_):
    top=np.argsort(-W_,1)[:,:4];tw=np.take_along_axis(W_,top,1);tw/=tw.sum(1,keepdims=True);q=np.round(tw*255).astype(int);q[:,0]+=255-q.sum(1)
    use,inv=np.unique(T_,return_inverse=True);T2=inv.reshape(T_.shape);parts.append((name,P_[use],N_[use],U_[use],top[use],q[use],A_[use],T2));print(name,len(use),'points',len(T2),'triangles')
# the old mouth inside, teeth and tongue, moved with the lips; and the old neck
inv0=np.char.find(d['part'],'head')>=0;TT=d['tri'][inv0];u=d['uv'][TT].mean(1);x=u[:,0];yy=1-u[:,1];inner=~outer(d)&~((x>.195)&(yy>.83));low=0*(d['pos'][TT][:,:,1].max(1)<1.545)&~((x<.36)&(yy>.59))
lipv=np.array([5702,5708,5711,6207,6213,6216,5695,6200]);ls=(P[lipv]-r['P'][lipv]).mean(0);print('lips moved mm',np.round(ls*1000,1))
OP=d['pos'].copy();on=normals(OP,TT,len(OP));iv_=np.unique(TT[inner]);OP[iv_]+=ls;OP[iv_,2]-=.0015
OW=np.zeros((len(OP),len(names)))
for i in np.unique(TT):
    for b,v in d['w'][i]:OW[i,names.index(b)]+=v
OA=np.ones(len(OP));old_=TT[inner]
if k=='customer':
    o2=outer(d)&(OP[TT][:,:,1]<CUT(OP[TT])+.012).any(1)&(OP[TT][:,:,1].max(1)<1.60);q=np.unique(TT[o2]);OP[q]-=on[q]*(.0005*ss(OP[q,1]-CUT(OP[q]),-.002,.004))[:,None];old_=np.vstack([old_,TT[o2]]);print('old neck',int(o2.sum()))
OA[iv_]=np.clip((OP[iv_,2]-.05)/.05,0,1)*.45
nb=len(vi);TA=np.vstack([tri,old_+nb])
add('head',np.vstack([P[vi],OP]),np.vstack([NM[vi],on]),np.vstack([UV,d['uv']]),np.vstack([wt[vi],OW]),np.concatenate([aos,OA]),TA)
# eyes: place in the eye's own picture = angle from straight ahead
ev=np.concatenate([eyeL,eyeR]);EN=normals(P,eyT,len(P));U=np.zeros((len(P),2));W=np.zeros((len(P),len(names)));AO=np.ones(len(P));ctr={}
for v,s in((eyeL,1),(eyeR,-1)):
    back=P[v][P[v][:,2]<np.percentile(P[v][:,2],60)];q=np.c_[2*back,np.ones(len(back))];sol=np.linalg.lstsq(q,(back**2).sum(1),rcond=None)[0];C=sol[:3];rad=np.sqrt(sol[3]+C@C);ctr[s]=C;dr=P[v]-C;dr/=np.linalg.norm(dr,axis=1,keepdims=True);th=np.arccos(np.clip(dr[:,2],-1,1));pp=np.arctan2(dr[:,1],dr[:,0]);rr=np.minimum(th/1.6,.99)*.5;U[v]=np.c_[.5+rr*np.cos(pp),.5+rr*np.sin(pp)];W[v,names.index('Bip01_LEye' if s>0 else 'Bip01_REye')]=1;print('eye',np.round(C,4),'radius',rad)
AO[ev]=ao(ev,EN,.02);add('eyes',P,EN,U,W,AO,eyT)
# lashes: along the strip and from root to tip
lt=tr(Q[25304:26384]);QT=z['QT'][25304:26384];LU=np.zeros((len(P),2))
par={int(a):int(a) for a in la}
def fd(x):
    while par[x]!=x:x=par[x]
    return x
for a in Q[25304:26384]:
    for b in a[1:]:
        if b>=0:par[fd(int(a[0]))]=fd(int(b))
vtv=np.zeros((len(P),2))
for a,b in zip(Q[25304:26384],QT):
    for q in range(4):
        if a[q]>=0:vtv[a[q]]=z['vt'][b[q]]
tree=cKDTree(P[:NF]);sets={}
for v in la:sets.setdefault(fd(int(v)),[]).append(int(v))
for q in sets.values():
    q=np.array(q);t=vtv[q,1];t=(t-t.min())/(t.max()-t.min()+1e-9);dd=tree.query(P[q])[0]
    if dd[t>.8].mean()<dd[t<.2].mean():t=1-t
    al=vtv[q,0];print('lash',len(q),'root to lid mm',round(dd[t<.2].mean()*1000,2),'tip',round(dd[t>.8].mean()*1000,2),'ext',np.ptp(P[q],0).round(4));LU[q]=np.c_[(al-al.min())/(al.max()-al.min()),t]
lw=np.zeros((len(P),len(names)));lw[la]=wt[tree.query(P[la])[1]];LN=np.zeros_like(P);LN[la]=NM[tree.query(P[la])[1]]
add('lashes',P,LN,LU,lw,np.ones(len(P)),lt)
# ---- file
import json
head={'bones':names,'eyes':{'L':ctr[1].tolist(),'R':ctr[-1].tolist()},'parts':[]};blob=b''
for n_,p,nr,u,ji,jw,a,t in parts:
    lo,hi=p.min(0),p.max(0);b=[np.round((p-lo)/(hi-lo)*65535).astype('<u2'),np.c_[np.round(nr*127),np.round(a*127)].astype('i1'),np.round(np.clip(u,0,1)*65535).astype('<u2'),ji.astype('u1'),jw.astype('u1'),t.astype('<u2')]
    o={'name':n_,'n':len(p),'t':len(t),'lo':lo.tolist(),'hi':hi.tolist(),'at':[]}
    assert len(p)<65536
    for x in b:
        while len(blob)%4:blob+=b'\0'
        o['at'].append(len(blob));blob+=x.tobytes()
    head['parts'].append(o)
hj=json.dumps(head).encode();hj+=b' '*(-len(hj)%4);open(f'/tmp/cn/site/models/{ident}_face.bin','wb').write(struct.pack('<I',len(hj))+hj+blob);print('bytes',4+len(hj)+len(blob))
np.savez(f'out_{ident}.npz',P=P,T=T[ok])
