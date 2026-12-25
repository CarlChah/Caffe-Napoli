# reads sports-male-01.glb (Microsoft Rocketbox, MIT) into plain arrays in metres, y up, z forward; smooths the body to 4x the triangles
import sys,json;sys.path.insert(0,'/tmp/rb')
from glb import load
import numpy as np
CT={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32};TN={'VEC3':3,'VEC2':2,'VEC4':4,'SCALAR':1,'MAT4':16}
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=TN[a['type']];d=np.dtype(CT[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or n*d.itemsize
    return np.stack([np.frombuffer(b,d,n,o+k*s) for k in range(a['count'])]) if s!=n*d.itemsize else np.frombuffer(b,d,a['count']*n,o).reshape(-1,n).copy()
def weld(P):
    k=np.round(P*1e5).astype(np.int64);_,i=np.unique(k,axis=0,return_inverse=True);return i.ravel()
def normals(P,I,g):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((g.max()+1,3))
    for k in range(3):np.add.at(N,g[I[:,k]],f)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;return N[g]
def parts():
    j,b=load('/tmp/rb/sm01.glb');names=[j['nodes'][n]['name'] for n in j['skins'][0]['joints']];out={}
    for p in j['meshes'][0]['primitives']:
        a=p['attributes'];o={k:acc(j,b,a[q]).astype(np.float64) for k,q in dict(P='POSITION',N='NORMAL',T='TEXCOORD_0',J='JOINTS_0',W='WEIGHTS_0').items()};o['J']=o['J'].astype(int);o['I']=acc(j,b,p['indices']).reshape(-1,3).astype(int);out['head' if p['material']==0 else 'body']=o
    return out,names
def subdivide(o,nj,phong=.75):
    P,N,T,I=o['P'],o['N'],o['T'],o['I'];W=np.zeros((len(P),nj));
    for k in range(4):np.add.at(W,(np.arange(len(P)),o['J'][:,k]),o['W'][:,k])
    e=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]),1);u,inv=np.unique(e,axis=0,return_inverse=True);inv=inv.ravel()
    a,b=u.T;m=(P[a]+P[b])/2;pa=m-N[a]*((m-P[a])*N[a]).sum(1,keepdims=True);pb=m-N[b]*((m-P[b])*N[b]).sum(1,keepdims=True);m2=m*(1-phong)+(pa+pb)/2*phong
    n=N[a]+N[b];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;k=len(P);t=len(I);x,y,z=(inv[q*t:(q+1)*t]+k for q in range(3));i,jj,l=I.T
    return dict(P=np.r_[P,m2],N=np.r_[N,n],T=np.r_[T,(T[a]+T[b])/2],W=np.r_[W,(W[a]+W[b])/2],I=np.r_[np.c_[i,x,z],np.c_[x,jj,y],np.c_[z,y,l],np.c_[x,y,z]])
