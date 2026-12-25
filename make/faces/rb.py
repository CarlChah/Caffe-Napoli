import json,numpy as np,cv2
def load(k):
    d=json.load(open(f'/tmp/cn/{k}.json'));d['pos']=np.array(d['pos']).reshape(-1,3);d['uv']=np.array(d['uv']).reshape(-1,2);d['tri']=np.array(d['tri']).reshape(-1,3);d['part']=np.array(d['part']);return d
def raster(P,T,attr,W,H,view):
    """z buffer: view(P)->x,y (pixels),depth(bigger=nearer). returns tri id and barycentrics"""
    x,y,z=view(P);zb=np.full((H,W),-1e9);tid=np.full((H,W),-1);bc=np.zeros((H,W,3))
    for i,(a,b,c) in enumerate(T):
        X=x[[a,b,c]];Y=y[[a,b,c]];x0,x1=int(max(0,np.floor(X.min()))),int(min(W-1,np.ceil(X.max())));y0,y1=int(max(0,np.floor(Y.min()))),int(min(H-1,np.ceil(Y.max())))
        if x0>x1 or y0>y1:continue
        d=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
        if abs(d)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/d;l1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/d;l2=1-l0-l1
        dz=l0*z[a]+l1*z[b]+l2*z[c];s=zb[y0:y1+1,x0:x1+1];m=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)&(dz>s)
        s[m]=dz[m];tid[y0:y1+1,x0:x1+1][m]=i;bc[y0:y1+1,x0:x1+1][m]=np.stack([l0,l1,l2],-1)[m]
    return tid,bc

def outer(d):
    """which triangles of the old head are skin (the largest piece in the picture); the rest is the inside of the mouth and the eyes"""
    import scipy.sparse as sp
    from scipy.sparse.csgraph import connected_components
    h=np.char.find(d['part'],'head')>=0;T=d['tri'][h];_,i=np.unique(np.round(np.c_[d['pos'],d['uv']],5),axis=0,return_inverse=True);i=i.ravel();t=i[T];n=i.max()+1
    l=connected_components(sp.coo_matrix((np.ones(2*len(t)),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(n,n)),False)[1][t[:,0]];b=np.bincount(l);print('pieces',b[b>0]);return l==b.argmax()
