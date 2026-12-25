# quick pictures: textured, lit from the front side. prev.render(P,T,uvs per corner,img,view)
import sys;sys.path.insert(0,'/tmp/cn/fit')
from rb import *
def render(P,T,UV,im,ang=0,W=420,H=520,S=1900,cy=1.665,clay=False,N=None):
    c,s=np.cos(ang),np.sin(ang);x=P[:,0]*c-P[:,2]*s;zz=P[:,0]*s+P[:,2]*c;V=lambda _:(x*S+W/2+(ang!=0)*np.sin(ang)*30,(cy-P[:,1])*S+H/2,zz)
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);keep=(fn[:,0]*s+fn[:,2]*c)>0;K=T[keep];U=UV[keep]
    if N is None:
        _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();vn=np.zeros((inv.max()+1,3))
        for q in range(3):np.add.at(vn,inv[T[:,q]],fn)
        N=(vn/(np.linalg.norm(vn,axis=1,keepdims=True)+1e-15))[inv]
    tid,bc=raster(P,K,None,W,H,V);m=tid>=0;t=np.maximum(tid,0);nn=np.einsum('ijk,ijkl->ijl',bc,N[K[t]]);lx=np.array([.45*c+.75*s,.5,.75*c-.45*s]);lx/=np.linalg.norm(lx);sh=np.clip(nn@lx,0,1)*.85+.3
    if clay:img=sh[...,None]*np.array([150,165,190.])
    else:uv=np.einsum('ijk,ijkl->ijl',bc,U[t]);h=im.shape[0];img=cv2.remap(im,np.float32(uv[...,0]*h),np.float32((1-uv[...,1])*h),1)*sh[...,None]*1.1
    img=np.uint8(np.clip(img,0,255));img[~m]=70;return img
def uvc(T,P,mp):
    """place in the picture for each corner, by the side the triangle lies on"""
    r=P[T].mean(1)[:,0]>=0;return np.where(r[:,None,None],mp['uR'][T],mp['uL'][T])
