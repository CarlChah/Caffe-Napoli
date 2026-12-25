import sys;sys.path.insert(0,'/tmp/cn/fit')
from rb import *
from concurrent.futures import ProcessPoolExecutor
def grid(img,x0,y0,S,step):
    # labels in millimetres
    h,w=img.shape[:2]
    for i in range(0,w,int(step*S)):cv2.line(img,(i,0),(i,h),(0,255,255),1);cv2.putText(img,str(round((x0+i/S)*1000)),(i+2,12),0,.42,(0,255,255),1)
    for j in range(0,h,int(step*S)):cv2.line(img,(0,j),(w,j),(0,255,255),1);cv2.putText(img,str(round((y0-j/S)*1000)),(2,j+12),0,.42,(0,255,255),1)
def one(k):
    S=9000;W=H=900
    if k=='ict':
        z=np.load('ict.npz');P=z['n']/100;Q=z['Q'][:11144];T=np.concatenate([Q[:,:3],Q[Q[:,3]>=0][:,[0,2,3]]]);P=P.copy();
        ear=P[(P[:,0]>.09)&(P[:,1]>-.05)&(P[:,1]<.06)];print('ict ear',ear.min(0),ear.max(0));c=(ear.min(0)+ear.max(0))/2
    else:
        d=load(k);h=np.char.find(d['part'],'head')>=0;T=d['tri'][h];P=d['pos'];c=np.array([.09,1.665,.0])
    x0=c[2]+.05;y0=c[1]+.05   # looking from +x: screen x = -z
    V=lambda P:((x0-P[:,2])*S,(y0-P[:,1])*S,P[:,0]);tid,bc=raster(P,T[(P[T][:,:,0].max(1)>.03)],None,W,H,V);T2=T[(P[T][:,:,0].max(1)>.03)];m=tid>=0
    N=np.cross(P[T2[:,1]]-P[T2[:,0]],P[T2[:,2]]-P[T2[:,0]]);vn=np.zeros_like(P)
    for q in range(3):np.add.at(vn,T2[:,q],N)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12;nn=np.einsum('ijk,ijkl->ijl',bc,vn[T2[np.maximum(tid,0)]]);sh=np.clip(nn@np.array([.6,.55,.58]),0,1)*.8+.2
    if k=='ict':img=sh[...,None]*np.array([150,170,215.])
    else:
        im=cv2.imread(f'/home/user/work/site0/tex/{k}_head.jpg');uv=np.einsum('ijk,ijkl->ijl',bc,d['uv'][T2[np.maximum(tid,0)]]);img=cv2.remap(im,np.float32(uv[...,0]*2048),np.float32((1-uv[...,1])*2048),1)*(.6+.4*sh[...,None])
    img=np.uint8(np.clip(img,0,255));img[~m]=60
    for i in range(0,W,90):cv2.line(img,(i,0),(i,H),(0,255,255),1);cv2.putText(img,str(round((x0-i/S)*1000)),(i+2,12),0,.45,(255,255,0),1)
    for j in range(0,H,90):cv2.line(img,(0,j),(W,j),(0,255,255),1);cv2.putText(img,str(round((y0-j/S)*1000)),(2,j+12),0,.45,(255,255,0),1)
    cv2.imwrite(k+'_ear.png',img)
if __name__=='__main__':
    with ProcessPoolExecutor(3) as e:list(e.map(one,('ict','barista','customer')))
