import sys;sys.path.insert(0,'/tmp/cn/fit')
from rb import *
import mediapipe as mp
from mediapipe.tasks import python as T;from mediapipe.tasks.python import vision
L=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=T.BaseOptions(model_asset_path='/tmp/cn/fit/fl.task'),min_face_detection_confidence=.2))
def det(img):
    r=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(img[...,::-1])));h,w=img.shape[:2]
    return np.array([[p.x*w,p.y*h] for p in r.face_landmarks[0]])
def lift(xy,tid,bc,P,T):
    """pixels on a picture -> points on the mesh (nan if beside it)"""
    o=np.full((len(xy),3),np.nan);h,w=tid.shape
    for i,(x,y) in enumerate(np.round(xy).astype(int)):
        if 0<=x<w and 0<=y<h and tid[y,x]>=0:o[i]=bc[y,x]@P[T[tid[y,x]]]
    return o
def draw(img,xy,f):
    a=img.copy();[cv2.circle(a,(int(x),int(y)),2,(0,255,0),-1) for x,y in xy];cv2.imwrite(f,a)
if __name__=='__main__':
    z=np.load('ict.npz');n=z['n'];Q=z['Q']
    tr=lambda q:np.concatenate([q[:,[0,1,2]],q[q[:,3]>=0][:,[0,2,3]]])
    skin=tr(Q[:11144]);eye=tr(Q[21496:24692]);A=np.concatenate([skin,eye]);col=np.zeros((len(A),3));col[:len(skin)]=(130,155,205);
    ev=np.arange(len(n));iris=((ev>=22221)&(ev<23021))|((ev>=23791)&(ev<24591));e0=len(skin);col[e0:]=235;ii=iris[A[e0:]].all(1);col[e0:][ii]=(40,60,90)
    # lips a little redder: by the 68 landmarks
    S=36;V=lambda P:(P[:,0]*S+500,(10.5-P[:,1])*S+80,P[:,2]);tid,bc=raster(n,A,None,1000,1100,V);m=tid>=0
    N=np.cross(n[A[:,1]]-n[A[:,0]],n[A[:,2]]-n[A[:,0]]);vn=np.zeros_like(n)
    for k in range(3):np.add.at(vn,A[:,k],N)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9;nn=np.einsum('ijk,ijkl->ijl',bc,vn[A[np.maximum(tid,0)]]);sh=np.clip(nn@np.array([.15,.45,.88]),0,1)*.85+.15
    img=(col[np.maximum(tid,0)]*sh[...,None]);
    lm=[1225,1888,1052,367,1719,1722,2199,1447,966,3661,4390,3927,3924,2608,3272,4088,3443,268,493,1914,2044,1401,3615,4240,4114,2734,2509,978,4527,4942,4857,1140,2075,1147,4269,3360,1507,1542,1537,1528,1518,1511,3742,3751,3756,3721,3725,3732,5708,5695,2081,0,4275,6200,6213,6346,6461,5518,5957,5841,5702,5711,5533,6216,6207,6470,5517,5966]
    x,y,_=V(n[lm]);mk=np.zeros(img.shape[:2],np.uint8);cv2.fillPoly(mk,[np.int32(np.stack([x[48:60],y[48:60]],1))],255);mk=cv2.GaussianBlur(mk,(0,0),2)[...,None]/255.;img=img*(1-mk*np.array([.45,.45,.1]))
    for a in(slice(17,22),slice(22,27)):
        b=np.zeros(img.shape[:2],np.uint8);cv2.polylines(b,[np.int32(np.stack([x[a],y[a]],1))],False,255,14);b=cv2.GaussianBlur(b,(0,0),3)[...,None]/255.;img*=1-.7*b
    img[~m]=90;img=np.uint8(np.clip(img,0,255));xy=det(img);draw(img,xy,'ict_det.png');ip=lift(xy,tid,bc,n,A);print('ict missing',np.isnan(ip[:,0]).sum())
    res={'ict':ip,'ict_tri':np.array([A[tid[int(round(y)),int(round(x))]] for x,y in xy]),'ict_bc':np.array([bc[int(round(y)),int(round(x))] for x,y in xy])}
    for k in('barista','customer'):
        d=load(k);h=np.char.find(d['part'],'head')>=0;TT=d['tri'][h];f=np.load(k+'_front.npz');im=cv2.imread(k+'_front.png');xy=det(im);draw(im,xy,k+'_det.png');res[k]=lift(xy,f['tid'],f['bc'],d['pos'],TT);print(k,np.isnan(res[k][:,0]).sum())
    np.savez('lm.npz',**res)
