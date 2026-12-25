# buzz.glb: his own head (business-male-06 of Microsoft Rocketbox, MIT, reshaped later in clients/buzz-head.js) and the hands of customer.glb, on the bones of customer.glb
#   python3 build_glb.py business-male-06.glb customer.glb OUT.glb
import sys,json,struct,numpy as np
from glb import load
SRC,SKEL,OUT=sys.argv[1:4]
_,_,A,NA,_=load(SRC);J,RAW,C,NC,_=load(SKEL)
def dense(p,names):
    w=np.zeros((len(p['POSITION']),len(NC)));ix=np.array([NC.index(n) for n in names])
    for k in range(4):np.add.at(w,(np.arange(len(w)),ix[p['JOINTS_0'][:,k].astype(int)]),p['WEIGHTS_0'][:,k])
    return w/w.sum(1,keepdims=True)
def used(m):
    u,i=np.unique(m['F'],return_inverse=True);return {k:(m[k][u] if k!='F' else i.reshape(-1,3)) for k in m}
q=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
h=next(p for p in A if 'head' in p['mat']);U=h['TEXCOORD_0'].astype(float)
head=used(dict(P=q(h['POSITION'].astype(float))*100,N=q(h['NORMAL'].astype(float)),U=np.stack([U[:,0],1-U[:,1]],1),W=dense(h,NA),F=h['idx']))
# the edge of the neck points inwards in the original, which drew a pale line above the collar: turned outwards
R=head['P']*[1,1,0]+[0,-.5,0];R/=np.linalg.norm(R,axis=1,keepdims=True);low=(head['P'][:,2]<156.5)&((head['N']*R).sum(1)<0);head['N'][low]=R[low]+[0,0,.15];print('edge points turned',low.sum())
b=[p for p in C if 'body' in p['mat']];F=np.concatenate([p['idx'] for p in b]);p=b[0]
u=p['TEXCOORD_0'].astype(float);x,y=u[:,0],1-u[:,1];ok=(y>.845)&(((x>.75)&(x<.965))|((x<.25)&(x>.035))|((y>.87)&((x>.75)|(x<.25))));F=F[ok[F].all(1)&(abs(p['POSITION'][F][:,:,0]).min(1)>30)]
hand=used(dict(P=p['POSITION'].astype(float),N=p['NORMAL'].astype(float),U=u,W=dense(p,NC),F=F))
buf=bytearray();views=[];acc=[]
def add(a,t,ct,target=None,mm=False):
    while len(buf)%4:buf.append(0)
    views.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,**({'target':target} if target else {})));buf.extend(a.tobytes());acc.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=t,**({'min':a.min(0).tolist(),'max':a.max(0).tolist()} if mm else {})));return len(acc)-1
s=J['skins'][0];_o=20+struct.unpack('<I',RAW[12:16])[0]+8;ia=J['accessors'][s['inverseBindMatrices']];iv=J['bufferViews'][ia['bufferView']]
ibm=add(np.frombuffer(RAW,np.float32,count=ia['count']*16,offset=_o+iv.get('byteOffset',0)+ia.get('byteOffset',0)).reshape(-1,16),'MAT4',5126)
pr=[];prims=[('buzz_head',head),('buzz_body',hand)]
for name,m in prims:
    w=m['W'];ji=np.argsort(-w,1)[:,:4];wt=np.take_along_axis(w,ji,1);wt=(wt/wt.sum(1,keepdims=True)).astype(np.float32);ji=np.where(wt>0,ji,0);N=m['N']/np.linalg.norm(m['N'],axis=1,keepdims=True)
    pr.append(dict(material=len(pr),attributes=dict(POSITION=add(m['P'].astype(np.float32),'VEC3',5126,34962,True),NORMAL=add(N.astype(np.float32),'VEC3',5126,34962),TEXCOORD_0=add(m['U'].astype(np.float32),'VEC2',5126,34962),JOINTS_0=add(ji.astype(np.uint8),'VEC4',5121,34962),WEIGHTS_0=add(wt,'VEC4',5126,34962)),indices=add(m['F'].reshape(-1,1).astype(np.uint16),'SCALAR',5123,34963)));print(name,len(m['P']),'points',len(m['F']),'triangles')
def clean(n):
    n=dict(n);n.pop('extras',None)
    if 'mesh' in n:n['name']='buzz'
    return n
out=dict(asset=dict(version='2.0',generator='build_glb.py'),scene=0,scenes=J['scenes'],nodes=[clean(n) for n in J['nodes']],meshes=[dict(primitives=pr)],materials=[dict(name=n,pbrMetallicRoughness={}) for n,_ in prims],skins=[dict(joints=s['joints'],inverseBindMatrices=ibm,**({'skeleton':s['skeleton']} if 'skeleton' in s else {}))],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
js=json.dumps(out,separators=(',',':')).encode();js+=b' '*(-len(js)%4);buf+=b'\0'*(-len(buf)%4);out['buffers'][0]['byteLength']=len(buf)
open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf);print(OUT,28+len(js)+len(buf))
