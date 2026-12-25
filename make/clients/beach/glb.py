import json,struct,sys
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[20+n+8:];return j,bn
def info(f):
    j,b=load(f);print(f,{k:len(v) for k,v in j.items() if isinstance(v,list)},j.get('extensionsUsed'))
    for m in j['meshes']:
        for p in m['primitives']:print(m['name'],p.get('material'),{k:(j['accessors'][a]['count'],j['accessors'][a]['type'],j['accessors'][a]['componentType']) for k,a in p['attributes'].items()},j['accessors'][p['indices']]['count']//3,len(p.get('targets',[])))
    print(j.get('materials'));print([(i.get('name'),i.get('mimeType'),j['bufferViews'][i['bufferView']]['byteLength']) for i in j.get('images',[])])
    print([n.get('name') for n in j['nodes']][:90]);print([ (n.get('name'),n.get('scale'),n.get('translation'),n.get('rotation')) for n in j['nodes'][:4]]);print(j['scenes'],j.get('skins') and [ {k:v for k,v in s.items() if k!='joints'} for s in j['skins']])
if __name__=='__main__':
    for f in sys.argv[1:]:info(f)
