import json,numpy as np
N=2048
ms=json.load(open('/tmp/cn/head.json'));P=np.array(ms[0]['p'],np.float32).reshape(-1,3);U=np.array(ms[0]['uv'],np.float32).reshape(-1,2)
pos=np.full((N,N,3),np.nan,np.float32);part=np.full((N,N),-1,np.int8)
# solve only the head skin island (image rows above ~.72)
for mi,m in enumerate(ms):
  if 'head' not in m['n']:continue
  I=np.array(m['ix']).reshape(-1,3)
  for t in I:
    q=np.stack([U[t,0]*N,(1-U[t,1])*N],1);a,b,c=q
    d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-6:continue
    x0,y0=np.floor(q.min(0)-1).astype(int);x1,y1=np.ceil(q.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,N-1);y1=min(y1,N-1)
    X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
    v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;u=1-v-w
    k=(u>-.01)&(v>-.01)&(w>-.01);p=u[...,None]*P[t[0]]+v[...,None]*P[t[1]]+w[...,None]*P[t[2]]
    pos[y0:y1+1,x0:x1+1][k]=p[k];part[y0:y1+1,x0:x1+1][k]=mi
np.save('/tmp/cn/pos.npy',pos);np.save('/tmp/cn/part.npy',part)
