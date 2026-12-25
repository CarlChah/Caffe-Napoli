import numpy as np,json
D='/home/user/ict-vgl/ict-facekit/FaceXModel/'
def V(f):return np.array([l.split()[1:4] for l in open(D+f+'.obj') if l.startswith('v ')],float)
n=V('generic_neutral_mesh');F=[];FT=[];vt=[]
for l in open(D+'generic_neutral_mesh.obj'):
    if l.startswith('f '):q=[x.split('/') for x in l.split()[1:]];F.append([int(x[0])-1 for x in q]);FT.append([int(x[1])-1 for x in q])
    elif l.startswith('vt '):vt.append([float(x) for x in l.split()[1:3]])
Q=np.array([f if len(f)==4 else f+[-1] for f in F]);QT=np.array([f if len(f)==4 else f+[-1] for f in FT])
I=np.stack([V(f'identity{i:03d}')-n for i in range(100)]).astype(np.float32)
np.savez('/tmp/cn/fit/ict.npz',n=n,Q=Q,QT=QT,vt=np.array(vt),I=I,**{e:V(e)-n for e in('jawOpen','eyeBlink_L','eyeBlink_R','mouthSmile_L','mouthSmile_R','browDown_L','browDown_R','mouthPress_L','mouthPress_R','eyeSquint_L','eyeSquint_R')})
print(n.min(0),n.max(0),Q.shape,np.linalg.norm(I,axis=2).mean(1)[:12],np.abs(I).max((1,2))[:5])
