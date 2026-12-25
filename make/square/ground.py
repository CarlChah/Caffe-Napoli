# paving pictures for the square: asphalt, fan-laid setts, small pavers. python3 ground.py <out folder>
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G
o=sys.argv[1];r=np.random.default_rng(5);N=1024
def fb(s,seed=0):
    a=np.random.default_rng(seed).normal(size=(N,N)).astype('f4');a=G(a,s,mode='wrap');return a/a.std()
def norm(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx*gx+gy*gy+1);return np.stack([(-gx/l+1)*127.5,(gy/l+1)*127.5,(1/l+1)*127.5],-1).clip(0,255).astype('uint8')
def save(a,n,q=86):Image.fromarray(a.clip(0,255).astype('uint8')).save(o+'/'+n,quality=q)
# asphalt, 5 m wide: grey stones in dark tar
f1,f2,f3,f4=fb(.8,1),fb(2.2,2),fb(30,3),fb(90,4)
v=.262+.034*f1+.016*f2+.010*f3+.010*f4+.10*(f1>2.1)
save(np.stack([v*1.0,v*1.005,v*1.03],-1)*255,'asphalt.jpg');save(norm(f1*.5+f2*.4,.5),'asphalt_n.jpg',84)
def stones(draw,name,tint,joint,bev):
    S=2;idm=Image.new('I',(N*S,N*S),0);d=ImageDraw.Draw(idm);n=draw(d,N*S);ida=np.array(idm)
    m=Image.fromarray(((ida>0)*255).astype('uint8')).resize((N,N),Image.LANCZOS);m=np.asarray(m).astype('f4')/255;idl=ida[::S,::S]
    cols=r.normal(size=(n+1,)).astype('f4');cc=r.normal(size=(n+1,)).astype('f4');c=G(cols[idl],1.0,mode='wrap');w=G(cc[idl],1.0,mode='wrap')
    k=G(m,bev,mode='wrap');h=np.clip(k*1.7-.55,0,1)
    v=(tint*(1+.13*c+.05*f2+.05*f1+.05*f3))*(.62+.38*h);v=v*m+joint*(1-m)*(1+.2*f1)
    save(np.stack([v*(1.0+.018*w),v,v*(1.03-.02*w)],-1)*255,name+'.jpg');save(norm(G(h,1,mode='wrap')*5+f1*.10+f2*.16,.75),name+'_n.jpg',84)
def poly(d,p,i,S):
    for dx in(-S,0,S):
        for dy in(-S,0,S):
            q=[(x+dx,y+dy) for x,y in p]
            if max(x for x,_ in q)>0 and min(x for x,_ in q)<S and max(y for _,y in q)>0 and min(y for _,y in q)<S:d.polygon(q,fill=i)
def fans(d,S):
    # segment arcs laid one over the other, 4 across a 4 m picture
    n=0;W=S/4;rows=36;st=S/rows
    for a in range(4):
        for b in range(-9,rows):
            pts=[]
            K=9
            for k in range(K):
                j=.0045*S;t0,t1=[(-1+2*(k+e)/K)*.78 for e in(0,1)];R=W*.71;g=j/R/2
                y=lambda t,rr:(b+.5)*st-rr*np.cos(t)+R
                n+=1;e=st-j;w=r.normal(size=8)*S*.0009
                P=[(a*W+W/2+R*np.sin(t0+g)+w[0],(b*st)-(R*np.cos(t0+g)-R*np.cos(.78))+w[1]),(a*W+W/2+R*np.sin(t1-g)+w[2],(b*st)-(R*np.cos(t1-g)-R*np.cos(.78))+w[3]),(a*W+W/2+R*np.sin(t1-g)+w[4],(b*st)+e-(R*np.cos(t1-g)-R*np.cos(.78))+w[5]),(a*W+W/2+R*np.sin(t0+g)+w[6],(b*st)+e-(R*np.cos(t0+g)-R*np.cos(.78))+w[7])]
                if b>=0:poly(d,P,n,S)
    return n
stones(fans,'setts',.315,.17,3.2)
def rows(d,S):
    n=0;R=20;st=S/R
    for b in range(R):
        K=10;off=(b%2)*.5+r.normal()*.05
        for k in range(K):
            n+=1;j=.0042*S;w=r.normal(size=4)*S*.0006;x0=(k+off)*S/K+j/2+w[0];x1=(k+1+off)*S/K-j/2+w[1];y0=b*st+j/2+w[2];y1=(b+1)*st-j/2+w[3];poly(d,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],n,S)
    return n
stones(rows,'pavers',.40,.23,2.6)
