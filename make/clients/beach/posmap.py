# where on the resting body each point of the two pictures lies: pos_<part>.npy (N,N,3), NaN outside
import numpy as np,sys;from base import *
def raster(T,V,I,N):
    out=np.full((N,N,V.shape[1]),np.nan,np.float32)
    for t in I:
        p=T[t]*N-.5;x0,y0=np.floor(p.min(0)).astype(int);x1,y1=np.ceil(p.max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,N-1),min(y1,N-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));(ax,ay),(bx,by),(cx,cy)=p;d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(d)<1e-9:continue
        u=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d;v=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d;w=1-u-v;m=(u>-.02)&(v>-.02)&(w>-.02)
        out[Y[m],X[m]]=u[m,None]*V[t[0]]+v[m,None]*V[t[1]]+w[m,None]*V[t[2]]
    return out
if __name__=='__main__':
    o,_=parts()
    for k,p in o.items():
        print(k,p['P'].min(0),p['P'].max(0),p['T'].min(0),p['T'].max(0));r=raster(p['T'],np.c_[p['P'],p['N']],p['I'],1024);np.save(f'pos_{k}.npy',r)
