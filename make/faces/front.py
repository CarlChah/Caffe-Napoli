import sys;sys.path.insert(0,'/tmp/cn/fit')
from rb import *
for k,tx in(('barista','barista'),('customer','customer')):
    d=load(k);h=np.char.find(d['part'],'head')>=0;T=d['tri'][h];P=d['pos'];im=cv2.imread(f'/home/user/work/site0/tex/{tx}_head.jpg');N=im.shape[0]
    print(k,P[T].reshape(-1,3).min(0),P[T].reshape(-1,3).max(0),{b:np.round(v,4).tolist() for b,v in d['bone'].items() if 'Eye'==b[-3:] or b.endswith(('Head','Neck','MJaw'))})
    S=4000;cy=1.66;V=lambda P:((P[:,0])*S+500,(cy+.12-P[:,1])*S,P[:,2])
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);tid,bc=raster(P,T,None,1000,1100,V);m=tid>=0;uv=np.einsum('ijk,ijkl->ijl',bc,d['uv'][T[np.maximum(tid,0)]])
    img=cv2.remap(im,np.float32(uv[...,0]*N),np.float32((1-uv[...,1])*N),cv2.INTER_LINEAR);img[~m]=90;cv2.imwrite(f'/tmp/cn/fit/{k}_front.png',img)
    np.savez(f'/tmp/cn/fit/{k}_front.npz',tid=tid,bc=bc)
