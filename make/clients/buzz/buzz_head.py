# Pictures for the man in the black T-shirt: clean shaven, deep tan, about 40, black buzz cut, the Neapolitan neck tattoos.
#   python3 buzz_head.py HEAD_COLOR.png HEAD_NORMAL.png buzz.glb tattoo.png OUT_TEX_DIR    (pictures of business-male-06, Microsoft Rocketbox, MIT)
import sys,cv2,numpy as np
from glb import load
CO,NO,GLB,TAT,OUT=sys.argv[1:6];N=2048;S=N/1000;rng=np.random.default_rng(6)
TAN=np.float32([47.5,18.5,26.5])   # his skin in Lab
im=cv2.imread(CO).astype(np.float32);nm=cv2.imread(NO).astype(np.float32);orig=im.copy()
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s<9 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N),interpolation=cv2.INTER_CUBIC)
def poly(pts,f=0):   # points in a grid of 1000: distance from the middle line, height; mirrored
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.fillPoly(m,[np.int32([[(500+s*x)*S,y*S]for x,y in pts])],255)
    m=m.astype(np.float32)/255;return bl(m,f) if f else m
def ell(x,y,a,b,f):
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.ellipse(m,(int((500+s*x)*S),int(y*S)),(int(a*S),int(b*S)),0,0,360,255,-1)
    return bl(m.astype(np.float32)/255,f)
# where every point of the picture lies on the head
P=next(p for p in load(GLB)[2] if 'head' in p['mat']);uv=P['TEXCOORD_0']*N;uv=np.stack([uv[:,0],N-uv[:,1]],1);pp=P['POSITION'];pp=np.stack([pp[:,0],pp[:,2],-pp[:,1]],1)/100
pos=np.full((N,N,3),np.nan,np.float32)
for t in P['idx']:
    a,b,c=uv[t];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-6:continue
    q=uv[t];x0,y0=np.maximum(np.floor(q.min(0)-1),0).astype(int);x1,y1=np.minimum(np.ceil(q.max(0)+1),N-1).astype(int);X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
    v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;u=1-v-w;k=(u>-.01)&(v>-.01)&(w>-.01);pos[y0:y1+1,x0:x1+1][k]=(u[...,None]*pp[t[0]]+v[...,None]*pp[t[1]]+w[...,None]*pp[t[2]])[k]
bad=~np.isfinite(pos[...,0]);dist,lb=cv2.distanceTransformWithLabels(bad.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ok=np.where(~bad);at=np.zeros((lb.max()+1,2),int);at[lb[ok]]=np.stack(ok,1);pos=pos[at[lb][...,0],at[lb][...,1]]
PX,PY,PZ=pos[...,0],pos[...,1],pos[...,2]
isl=np.ones((N,N),np.float32);isl[int(760*S):]=0;isl[int(590*S):,:int(150*S)]=0;isl[int(700*S):,:int(220*S)]=0
# ---- hairline of the buzz cut, and the longer hair of the photo that has to go
HAIR=[(0,-10),(0,117),(10,120),(20,126),(30,132),(40,137),(50,141),(62,146),(80,151),(100,157),(116,164),(132,178),(145,204),(152,232),(168,262),(186,290),(197,318),(203,346),(214,346),(217,316),(226,296),(248,287),(282,291),(310,308),(328,344),(350,374),(390,398),(440,412),(520,416),(520,-10)]
hair=poly(HAIR)
lab=cv2.cvtColor(np.clip(im/255,0,1),cv2.COLOR_BGR2Lab);L=lab[...,0]
FACE=poly([(0,150),(110,175),(135,215),(150,262),(178,310),(200,360),(230,430),(300,440),(500,450),(500,600),(0,760)])
feat=np.clip(ell(68,280,40,18,5)+ell(66,252,62,16,5)+ell(0,350,26,10,5)+ell(0,400,56,18,6)+ell(255,350,55,68,6),0,1)
old=((bl(L,3)<46)&(FACE<.5)|(hair>.5)).astype(np.uint8);old|=(ell(112,177,20,15,1)>.5).astype(np.uint8);old=cv2.dilate(old,np.ones((23,23))).astype(np.float32)*(1-ell(255,355,48,56,3))*(1-poly([(0,240),(130,240),(150,310),(0,330)],3));old=np.clip(bl(old,5),0,1)
sk=np.clip(1-old,0,1)*(1-feat)*(dist<2)*isl
def nblur(a,m,s):return bl(a*m,s)/np.maximum(bl(m,s),2e-3)
mean=np.array([np.median(lab[...,i][sk>.9]) for i in range(3)]);print('photo skin',mean)
# ---- tan: pores and moles of the photo stay, the colour goes to a deep brown, a little redder where the sun hits
o=lab.copy()
for i,(wide,mid,fine) in enumerate(((.55,.95,1.25),(.45,.7,.8),(.35,.7,.8))):
    lo=nblur(lab[...,i],sk,60);lo=np.where(bl(sk,60)>.02,lo,mean[i]);md=bl(lab[...,i],4)-lo;fi=lab[...,i]-bl(lab[...,i],4)
    if i==0:md=np.where(md<0,md*(.80+.35*feat),md)
    o[...,i]=TAN[i]+(lo-mean[i])*wide+md*mid*(1-old)+fi*fine*(1-old)
# skin where the longer hair was: pores from the forehead
fp=(L-bl(L,4))[int(170*S):int(225*S),int(440*S):int(560*S)];fp=np.tile(np.block([[fp,fp[:,::-1]],[fp[::-1],fp[::-1,::-1]]]),(12,6))[:N,:N]
if fp.shape!=(N,N):fp=np.pad(fp,((0,N-fp.shape[0]),(0,N-fp.shape[1])),mode='wrap')
o[...,0]+=fp*1.2*old
def noise(s,seed):
    r=np.random.default_rng(seed).normal(size=(N//4,N//4)).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),s/4);return cv2.resize(r/r.std(),(N,N),interpolation=cv2.INTER_CUBIC)
o[...,0]+=.7*noise(28,1)+.6*noise(9,2);o[...,1]+=.7*noise(40,3)
sun=np.clip(ell(0,315,30,34,14)+.9*ell(105,322,44,26,18)+.6*ell(0,180,80,34,20),0,1);o[...,1]+=2.6*sun;o[...,0]-=1.2*sun
shave=poly([(0,372),(50,366),(75,395),(110,410),(170,390),(200,350),(212,370),(212,430),(170,480),(100,515),(0,530)],14)*(1-ell(0,400,52,14,5));o[...,1]-=.9*shave;o[...,2]-=1.4*shave;o[...,0]-=1.3*shave   # freshly shaved, nothing more
# ---- lines of a man of 40, as a height map that shades the picture and the relief
H=np.zeros((N,N),np.float32)
def crease(pts,wd,dp,jit=0,both=True):
    global H
    for s in((1,-1) if both else(1,)):
        p=np.float32([[500+s*(x-500)+rng.normal(0,jit),y+rng.normal(0,jit)] for x,y in pts])*S;t=np.linspace(0,1,len(p));tt=np.linspace(0,1,90)
        q=np.stack([np.interp(tt,t,p[:,i]) for i in(0,1)],1);q=np.stack([cv2.GaussianBlur(np.pad(q[:,i],20,mode='reflect',reflect_type='odd').reshape(-1,1).astype(np.float32),(1,31),1,sigmaY=6).ravel()[20:-20] for i in(0,1)],1)
        m=np.zeros((N,N),np.float32)
        for k in range(89):
            f=np.sin(np.pi*min(1,max(.02,(k+.5)/89)))**.6;cv2.line(m,tuple(int(v*16)for v in q[k]),tuple(int(v*16)for v in q[k+1]),float(f),max(1,int(wd*S*(.5+.5*f))),cv2.LINE_AA,4)
        H-=dp*cv2.GaussianBlur(m,(0,0),wd*S*.42);H+=dp*.42*cv2.GaussianBlur(m,(0,0),wd*S*1.5)
for y,a,d in((178,56,1.0),(196,76,1.5),(214,70,1.2)):crease([(500-a,y+5),(500-a*.5,y-1+rng.normal(0,2)),(500,y+3),(500+a*.5,y-1+rng.normal(0,2)),(500+a,y+5)],2.4,d*1.5,1.2,False)
crease([(492,238),(490,250),(492,262)],2.2,2.3,.5)
for dy,l,d in((-12,30,1.6),(-2,38,2.1),(8,34,1.8),(17,26,1.2)):crease([(606,281+dy*.35),(606+l*.5,281+dy*.9),(606+l,280+dy*1.7)],1.8,d,.7)
crease([(530,297),(548,309),(572,312),(596,302)],2.6,2.4,.5);crease([(536,306),(556,320),(584,321)],2.6,1.3,.6)
crease([(527,338),(541,354),(556,376),(564,400),(561,420)],4.0,3.2,.6);crease([(556,404),(560,420),(553,436)],2.8,1.6,.5)
crease([(474,434),(500,429),(526,434)],3.2,2.4,.6,False)
for y,a,d in((520,120,1.6),(546,150,1.9),(572,140,1.4)):crease([(500-a,y-14),(500-a*.5,y+rng.normal(0,3)),(500,y+5),(500+a*.5,y+rng.normal(0,3)),(500+a,y-14)],3.0,d,2,False)
H*=1-bl(hair,5);o[...,0]+=np.clip(H,-9,3)*1.9;o[...,1]+=np.clip(-H,0,6)*.35
o[...,0]-=2.5*ell(68,304,30,10,8)
out=cv2.cvtColor(o.astype(np.float32),cv2.COLOR_Lab2BGR)*255
def strokes(gen,n,blur=.6):
    g=np.zeros((N,N),np.uint8)
    for _ in range(n):
        r=gen()
        if r:cv2.line(g,(int(r[0]*S*16),int(r[1]*S*16)),(int(r[2]*S*16),int(r[3]*S*16)),int(r[4]),1,cv2.LINE_AA,4)
    return cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),blur)[...,None]
# ---- thick black eyebrows, over his own
def brow():
    s=rng.choice([1,-1]);t=rng.random();x=24+t*92;c=257-13*np.sin(min(1,t/.6)*np.pi/2)+max(0,t-.6)**1.4*62;h=(6.6*(1-t**2)+1.6)*min(1,.45+t*3);y=c+rng.uniform(-h,h);a=-1+t*1.15+rng.normal(0,.2);l=rng.uniform(6,12)*(1-.3*t);return 500+s*x,y,500+s*(x+np.cos(a)*l),y+np.sin(a)*l,rng.uniform(110,235)
g=np.clip(strokes(brow,680),0,.88);out=out*(1-g)+np.float32([15,16,20])*g
# ---- the buzz cut: a sharp black line, a few millimetres long, the skin just showing through, shorter at the sides and the nape
fade=np.maximum(.50+.50*ss(PY,1.668,1.745),ss(PZ,.05,.08)*(PY>1.70));edge=cv2.GaussianBlur(cv2.erode(hair,np.ones((5,5))),(0,0),3.2)
g=np.zeros((N,N),np.uint8);ys,xs=np.where(cv2.dilate(hair,np.ones((7,7)))>.5);k=rng.choice(len(ys),260000)
r1,r2,r3=rng.random(len(k)),rng.normal(0,.5,len(k)),rng.uniform(3,7,len(k));r4=rng.uniform(110,255,len(k))
for i,(y,x) in enumerate(zip(ys[k],xs[k])):
    if r1[i]>edge[y,x]*(.40+.60*fade[y,x])+.02:continue
    an=np.pi/2+(.55 if x>N/2 else -.55)+r2[i];cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(an)*r3[i])*16),int((y+np.sin(an)*r3[i])*16)),int(r4[i]),1,cv2.LINE_AA,4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.55);tone=np.clip(edge*fade*.72+g*.52*(.55+.45*fade),0,.955)[...,None];out=out*(1-tone)+np.float32([15,15,17])*tone;fuzz=g*edge
# ---- the tattoos, laid round the neck like a sleeve
t=cv2.imread(TAT,-1).astype(np.float32);t=cv2.GaussianBlur(np.dstack([t[...,:3]*t[...,3:]/255,t[...,3:]]),(0,0),1.1)
tt=cv2.remap(t,np.float32((np.arctan2(PX,PZ-.004)*62+195)*8),np.float32((1.65-PY)*8000),cv2.INTER_LINEAR,borderValue=(0,0,0,0))
m=((PY<1.635)&(dist<14)).astype(np.float32);m[:int(372*S)]=0;m*=(1-hair)*(1-ell(255,352,52,62,3));yy,xx=np.mgrid[0:N,0:N];m[(abs(xx/S-500)<215)&(PY>1.557)]=0;m*=isl;m=cv2.GaussianBlur(m,(0,0),1)[...,None]
al=tt[...,3:]/255*m*.86;ink=tt[...,:3]/np.maximum(tt[...,3:]/255,1e-3);out=out*(1-al)+(ink*.80+np.float32([8,9,8]))*al
i3=isl[...,None];out=out*i3+orig*(1-i3)
# ---- dark brown eyes, the white a little warmer and calmer
yy,xx=np.mgrid[0:N,0:N];d=np.hypot(xx/S-263.5,yy/S-932);iris=((d>7.5)*(1-ss(d,16.5,18.5)))[...,None];wh=(ss(d,16.5,18.5)*(1-ss(d,60,75)))[...,None]
out=out*(1-iris)+out*np.float32([.42,.50,.62])*iris;out=out*(1-wh)+out*np.float32([.74,.80,.84])*wh
cv2.imwrite(OUT+'/buzz_head.jpg',np.clip(out,0,255).astype(np.uint8),[1,90])
# ---- relief
n0=np.float32([255,128,128]);d=nm-n0;hh=np.clip(np.maximum(hair,old*isl),0,1)[...,None];lo=bl(d,45);r=n0+d*1.15*(1-hh)+lo*.6*hh
def slope(h,k):return cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)*k,cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)*k
hn=fuzz-cv2.GaussianBlur(fuzz,(0,0),3);a,b=slope(hn,16);r[...,2]+=a*hair;r[...,1]+=b*hair;a,b=slope(cv2.GaussianBlur(H,(0,0),1.5),16*1.6);r[...,2]-=a*isl;r[...,1]+=b*isl
cv2.imwrite(OUT+'/buzz_head_n.jpg',cv2.resize(np.clip(r,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[1,90])
c=out[int(520*S):int(560*S),int(300*S):int(330*S)].reshape(-1,3).mean(0);print('neck colour, r g b',c[::-1].round())
