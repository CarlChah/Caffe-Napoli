# A Rocketbox figure without its pictures and face shapes: python3 slim.py in.glb out.glb   (pictures come from tex.py)
import json,struct,sys,numpy as np
CT={5120:np.int8,5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def read(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
    def acc(i):
        a=j['accessors'][i]
        if 'bufferView' not in a:   # only the points that move are listed
            r=np.zeros((a['count'],NC[a['type']]),CT[a['componentType']]);q=a.get('sparse')
            if q:
                f=lambda d,t,c:np.frombuffer(b,t,q['count']*c,o+j['bufferViews'][d['bufferView']].get('byteOffset',0)+d.get('byteOffset',0)).reshape(-1,c)
                r[f(q['indices'],CT[q['indices']['componentType']],1)[:,0]]=f(q['values'],r.dtype.type,r.shape[1])
            return r
        v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];c=NC[a['type']];z=t().itemsize*c;st=v.get('byteStride') or z
        return np.ndarray((a['count'],z),np.uint8,b,o+v.get('byteOffset',0)+a.get('byteOffset',0),(st,1)).copy().view(t).reshape(a['count'],c)
    return j,acc
class Out:
    def __init__(s):s.b=b'';s.v=[];s.a=[]
    def add(s,x,typ,norm=False,target=None):
        x=np.ascontiguousarray(x);ct=next(k for k,t in CT.items() if t==x.dtype.type);s.v.append({'buffer':0,'byteOffset':len(s.b),'byteLength':x.nbytes,**({'target':target} if target else {})});s.b+=x.tobytes();s.b+=b'\0'*(-len(s.b)%4)
        a={'bufferView':len(s.v)-1,'componentType':ct,'count':len(x),'type':typ}
        if norm:a['normalized']=True
        if typ=='VEC3' and ct==5126:a.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        s.a.append(a);return len(s.a)-1
def prim(o,P,N,UV,J,W,I,mat,blink=None):
    w=np.asarray(W,np.float64);w=w/w.sum(1,keepdims=True)
    at={'POSITION':o.add(np.float32(P),'VEC3',target=34962),'NORMAL':o.add(np.float32(N),'VEC3',target=34962),'TEXCOORD_0':o.add(np.float32(UV),'VEC2',target=34962),'JOINTS_0':o.add(np.uint8(J),'VEC4',target=34962),'WEIGHTS_0':o.add(np.float32(w),'VEC4',target=34962)}
    return {'attributes':at,'indices':o.add(np.uint16(np.asarray(I).reshape(-1,1)),'SCALAR',target=34963),'material':mat,**({'targets':[{'POSITION':o.add(np.float32(blink),'VEC3')}]} if blink is not None else {})}
def write(f,j,o,prims,mats,ibm):
    for n in j['nodes']:n.pop('weights',None)
    m=next(i for i,n in enumerate(j['nodes']) if 'mesh' in n);j['nodes'][m]['mesh']=0
    s=j['skins'][0];s['inverseBindMatrices']=o.add(ibm,'MAT4')
    g={'asset':{'version':'2.0'},'scene':0,'scenes':j['scenes'],'nodes':j['nodes'],'skins':[s],'meshes':[{'primitives':prims}],'materials':[{'name':k} for k in mats],'accessors':o.a,'bufferViews':o.v,'buffers':[{'byteLength':len(o.b)}]}
    t=json.dumps(g,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
    open(f,'wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(t)+len(o.b),len(t),0x4E4F534A)+t+struct.pack('<II',len(o.b),0x004E4942)+o.b)
if __name__=='__main__':   # python3 slim.py in.glb out.glb '{"HB_07_MouthSmile":0.5}'  : a lasting expression, and one shape for blinking
    j,acc=read(sys.argv[1]);mood=json.loads(sys.argv[3]) if len(sys.argv)>3 else {};o=Out();pr=[];mats=[m['name'] for m in j['materials']];ibm=acc(j['skins'][0]['inverseBindMatrices'])
    for m in j['meshes']:
        T=(m.get('extras') or {}).get('targetNames') or m['primitives'][0]['extras']['targetNames']
        for p in m['primitives']:
            a=p['attributes'];P=acc(a['POSITION']).astype(float);head='head' in mats[p['material']]
            if head:
                for k,w in mood.items():P+=w*acc(p['targets'][T.index(k)]['POSITION'])
            if 'opacity' in mats[p['material']]:continue
            pr.append(prim(o,P,acc(a['NORMAL']),acc(a['TEXCOORD_0'])*[1,-1]+[0,1],acc(a['JOINTS_0']),acc(a['WEIGHTS_0']).astype(float),acc(p['indices']).reshape(-1,3),p['material'],acc(p['targets'][T.index('AU_45_Blink')]['POSITION']) if head else None))
    write(sys.argv[2],j,o,pr,mats,ibm);print(sys.argv[2],len(o.b))
