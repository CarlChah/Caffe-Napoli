import json,struct,numpy as np
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];c=NC[a['type']];st=v.get('byteStride') or t().itemsize*c;off=o+v.get('byteOffset',0)+a.get('byteOffset',0)
        r=np.lib.stride_tricks.as_strided(np.frombuffer(b,np.uint8,offset=off)[:],(a['count'],t().itemsize*c),(st,1)).copy().view(t).reshape(a['count'],c)
        if a.get('normalized'):r=r.astype(np.float32)/np.iinfo(t).max
        return r
    s=j['skins'][0];names=[j['nodes'][k]['name'].replace(' ','_') for k in s['joints']];ibm=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    P=[dict(mat=j['materials'][p['material']]['name'],**{k:acc(v) for k,v in p['attributes'].items()},idx=acc(p['indices']).reshape(-1,3).astype(int)) for m in j['meshes'] for p in m['primitives']]
    return j,b,P,names,ibm
