# Pictures for the man in the tank top.   python3 skin.py SOURCE_DIR OUT_TEX_DIR tank.glb   (run body.py first)
# SOURCE_DIR holds the pictures of the Rocketbox figures (MIT) m021, m010, m026 and m110: <name>_<head|body>_<color|normal>.png
import sys,cv2,numpy as np
from glb import load
S,OUT,BODY=sys.argv[1:4];N=2048;K=N/960;rng=np.random.default_rng(7)
rd=lambda n:cv2.imread(f'{S}/{n}.png').astype(np.float32)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s<9 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N),interpolation=cv2.INTER_CUBIC)
lab=lambda a:cv2.cvtColor(np.clip(a/255,0,1),cv2.COLOR_BGR2Lab);bgr=lambda a:cv2.cvtColor(a.astype(np.float32),cv2.COLOR_Lab2BGR)*255
def poly(pts,f=0,mirror=True,c=480):   # points in the 960 grid
    m=np.zeros((N,N),np.uint8)
    for s in((1,-1) if mirror else(1,)):cv2.fillPoly(m,[np.int32([[(c+s*(x-c))*K,y*K]for x,y in pts])],255)
    m=m.astype(np.float32)/255;return bl(m,f) if f else m
def ell(x,y,a,b,f):
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.ellipse(m,(int((480+s*x)*K),int(y*K)),(int(a*K),int(b*K)),0,0,360,255,-1)
    return bl(m.astype(np.float32)/255,f)
def noise(s,seed):
    r=np.random.default_rng(seed).normal(size=(N//4,N//4)).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),s/4);return cv2.resize(r/r.std(),(N,N),interpolation=cv2.INTER_CUBIC)
TAN=np.float32([41.5,21.5,24.5])
def tan(im,mean,mott,det=1.25,wide=.05):   # deep brown skin: the photographed pores stay, the paleness goes
    m=1-cv2.dilate((im.max(-1)<14).astype(np.uint8),np.ones((9,9))).astype(np.float32);l=lab(im);l=l*m[...,None]+mean*(1-m[...,None]);bm=np.maximum(bl(m,38),1e-3);lo=np.stack([bl((l[...,i]-mean[i])*m,38)/bm*m+mean[i] for i in range(3)],-1);d=l-lo;o=TAN+(lo-mean)*(np.asarray(wide,np.float32)[...,None]*np.float32([1,.85,.75]))+d*np.float32([det,.8,.7])
    o[...,0]+=mott*(1.1*noise(26,1)+.9*noise(9,2));o[...,1]+=mott*.8*noise(40,3);return o
HAIR=[(480,-10),(480,119),(520,122),(562,136),(600,158),(622,200),(638,262),(640,322),(647,356),(664,358),(674,336),(684,306),(696,290),(742,283),(768,315),(782,372),(800,398),(830,412),(880,400),(962,388),(962,-10)]

# ---------------------------------------------------------------- head
A,B=rd('m021_head_color'),rd('m010_head_color');nA=rd('m021_head_normal');nB=rd('m010_head_normal')
sk=lab(A)[int(500*K):int(560*K),int(430*K):int(530*K)].reshape(-1,3);mean=np.median(sk,0)
fm=poly([(480,128),(560,142),(604,172),(628,240),(646,330),(690,372),(700,410),(640,470),(560,500),(480,505)],12)
fm*=(1-ell(68,270,34,15,5))    # the eyelids of the model itself
la,lb=lab(A),lab(B);w=fm[...,None];mB=np.median(lb[int(330*K):int(370*K),int(560*K):int(600*K)].reshape(-1,3),0)
mix=bgr(la*(1-w)+(lb-mB+mean)*w)
L=tan(mix,mean,1.3,1.45,.05+.50*poly([(480,-10),(700,-10),(700,410),(600,470),(480,490)],25))
# creases, drawn as a height map: forehead, frown, crow's feet, bags, cheeks, mouth, neck
H=np.zeros((N,N),np.float32)
def crease(pts,wd,dp,jit=0,both=True):
    global H
    for s in((1,-1) if both else(1,)):
        p=np.float32([[480+s*(x-480)+rng.normal(0,jit),y+rng.normal(0,jit)] for x,y in pts])*K;t=np.linspace(0,1,len(p));tt=np.linspace(0,1,90)
        q=np.stack([np.interp(tt,t,p[:,i]) for i in(0,1)],1);q=np.stack([cv2.GaussianBlur(np.pad(q[:,i],20,mode='reflect',reflect_type='odd').reshape(-1,1).astype(np.float32),(1,31),1,sigmaY=6).ravel()[20:-20] for i in(0,1)],1)
        m=np.zeros((N,N),np.float32)
        for k in range(89):
            f=np.sin(np.pi*min(1,max(.02,(k+.5)/89)))**.6;cv2.line(m,tuple(int(v*16)for v in q[k]),tuple(int(v*16)for v in q[k+1]),float(f),max(1,int(wd*K*(.5+.5*f))),cv2.LINE_AA,4)
        x0,y0=np.maximum(q.min(0)-60,0).astype(int);x1,y1=np.minimum(q.max(0)+60,N).astype(int);c=m[y0:y1,x0:x1]
        H[y0:y1,x0:x1]-=dp*cv2.GaussianBlur(c,(0,0),wd*K*.42);H[y0:y1,x0:x1]+=dp*.42*cv2.GaussianBlur(c,(0,0),wd*K*1.5)
for y,a,d in((158,58,1.1),(174,78,1.5),(191,86,1.7),(208,74,1.2)):crease([(480-a,y+6),(480-a*.5,y-1+rng.normal(0,2)),(480,y+3),(480+a*.5,y-1+rng.normal(0,2)),(480+a,y+6)],2.6,d*2.2,1.2,False)
crease([(471,222),(469,236),(472,250)],2.4,3.2,.5);crease([(462,226),(459,240)],2,1.6,.4)
for dy,l,d in((-16,34,2.2),(-7,42,2.8),(3,44,3.0),(13,38,2.4),(23,30,1.7)):crease([(590,268+dy*.35),(590+l*.5,268+dy*.9),(590+l,266+dy*1.7)],1.9,d,.7)
crease([(516,284),(534,297),(556,300),(580,290)],2.6,3.0,.5);crease([(520,292),(540,308),(566,311),(596,298)],3.0,2.4,.6);crease([(526,303),(548,320),(580,320)],2.4,1.4,.6)
crease([(510,325),(526,345),(541,370),(549,396),(546,418)],4.2,5.6,.6);crease([(541,392),(546,410),(538,430)],3,2.6,.5)
crease([(566,330),(578,356),(582,388),(572,420)],3.0,2.4,1.0);crease([(590,322),(606,352),(612,386),(600,424)],2.8,2.0,1.0);crease([(618,336),(630,364),(630,396)],2.4,1.5,1.0)
for i in range(26):
    x,y=rng.uniform(560,640),rng.uniform(325,430);an=rng.normal(1.35,.35);l=rng.uniform(9,24);crease([(x,y),(x+np.cos(an)*l*.5+rng.normal(0,1),y+np.sin(an)*l*.5),(x+np.cos(an)*l,y+np.sin(an)*l)],1.5,rng.uniform(.6,1.3),.5)
crease([(455,424),(480,419),(505,424)],3.2,3.4,.6,False)
for x in range(-5,6):crease([(480+x*8.4,372+abs(x)*.6),(480+x*8.8,379+abs(x)*.5)],1.3,.8,.3,False)
for y,a,d in((492,120,2.0),(516,150,2.8),(541,140,2.2),(566,110,1.6)):crease([(480-a,y-16),(480-a*.5,y+rng.normal(0,3)),(480,y+5),(480+a*.5,y+rng.normal(0,3)),(480+a,y-16)],3.2,d,2,False)
for i in range(44):
    x,y=rng.uniform(300,660),rng.uniform(476,590);l=rng.uniform(14,40);crease([(x,y),(x+l*.5,y+rng.normal(0,3)),(x+l,y+rng.normal(0,4))],1.5,rng.uniform(.5,1.1),.6,False)
hair=poly(HAIR);H*=1-bl(hair,5)
L[...,0]+=np.clip(H,-9,3)*1.75;L[...,1]+=np.clip(-H,0,6)*.35
L[...,0]-=3.2*ell(68,298,30,12,9)+9*ell(240,338,38,64,14)+8*ell(68,268,40,17,7);L[...,1]+=3*ell(240,338,38,64,14);L[...,1]+=2.6*ell(0,322,30,34,14)+2.0*ell(112,320,42,26,18)+1.5*ell(0,180,80,40,20)    # sun on nose, cheeks and forehead
out=bgr(L)
lip=ell(0,389,46,12,5)[...,None];out=out*(1-lip*.22)+np.float32([62,66,112])*lip*.22
def strokes(gen,n):
    g=np.zeros((N,N),np.uint8)
    for _ in range(n):
        r=gen()
        if r:cv2.line(g,(int(r[0]*K*16),int(r[1]*K*16)),(int(r[2]*K*16),int(r[3]*K*16)),int(r[4]),1,cv2.LINE_AA,4)
    return cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.65)[...,None]
beard=poly([(480,350),(512,352),(540,372),(556,408),(610,398),(648,335),(662,340),(655,410),(610,462),(540,492),(480,498)],11)*(1-ell(0,389,45,10,4))
def bd(lo,hi):
    def f():
        x,y=rng.uniform(300,660),rng.uniform(340,500)
        if rng.random()>beard[int(y*K),int(x*K)]:return
        a=np.pi/2+rng.normal(0,.5)+(x-480)/480*.6;l=rng.uniform(1.4,3.4);return x,y,x+np.cos(a)*l,y+np.sin(a)*l,rng.uniform(lo,hi)
    return f
out*=(1-.12*beard)[...,None];g=strokes(bd(90,220),17000)*.45;out=out*(1-g)+np.float32([26,28,34])*g;g=strokes(bd(90,230),5200)*.5;out=out*(1-g)+np.float32([150,156,162])*g
br=poly([(500,252),(520,238),(552,228),(584,234),(600,252),(584,247),(552,243),(520,252)],3)
old=out.copy()
def brow():
    s=rng.choice([1,-1]);t=rng.random();x=18+t*98;c=247-15*np.sin(min(1,t/.6)*np.pi/2)+max(0,t-.6)**1.5*46;h=(6.2*(1-t**2)+1.5)*min(1,.5+t*3);y=c+rng.uniform(-h,h);a=-1+t*1.2+rng.normal(0,.22);l=rng.uniform(6,12)*(1-.3*t);return 480+s*x,y,480+s*(x+np.cos(a)*l),y+np.sin(a)*l,rng.uniform(90,215)
out*=(1-.35*br)[...,None];g=np.clip(strokes(brow,760),0,.85);out=out*(1-g)+np.float32([20,23,28])*g;g=strokes(brow,130)*.6;out=out*(1-g)+np.float32([140,146,152])*g
# hair: his own photographed strands, nearly black, greying at the temples
lum=mix@np.float32([.114,.587,.299]);d=lum-bl(lum,12);d/=np.sqrt(np.maximum(bl(d*d,30),0))+4;t=np.clip(.36+.24*d,0,1)[...,None];hc=np.float32([12,13,16])*(1-t)+np.float32([66,70,76])*t
tm=poly([(622,215),(700,190),(790,250),(800,380),(700,330),(640,325)],22);gy=np.clip(tm*(d>.35)*rng.uniform(.3,1,(N,N)).astype(np.float32),0,1)[...,None]*.55;hc=hc*(1-gy)+np.float32([132,136,140])*gy
e=cv2.morphologyEx((hair>.5).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3)));ys,xs=np.where(e);m=cv2.GaussianBlur(hair,(0,0),7);gx,gy_=cv2.Sobel(m,cv2.CV_32F,1,0,ksize=5),cv2.Sobel(m,cv2.CV_32F,0,1,ksize=5);g=np.zeros((N,N),np.uint8)
for k in rng.choice(len(ys),3000):
    y,x=ys[k],xs[k];a=np.arctan2(-gy_[y,x],-gx[y,x])+rng.normal(0,.7);l=rng.uniform(4,15);cv2.line(g,(int(x),int(y)),(int(x+np.cos(a)*l),int(y+np.sin(a)*l)),int(rng.uniform(80,210)),1,cv2.LINE_AA)
hm=np.clip(np.maximum(cv2.GaussianBlur(cv2.erode(hair,np.ones((9,9))),(0,0),5),g/255*.7),0,1)[...,None];out=out*(1-hm)+hc*hm
def island(pts,mir=False):return poly(pts,0,mir)[...,None]
rest=island([(0,585),(130,585),(165,770),(345,800),(345,962),(0,962)]);A2=A.copy()
# brown eyes
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);r=np.hypot(xx-252*K,yy-895*K)/K;iris=np.clip((18.5-r)/2,0,1)*np.clip((r-6)/1.5,0,1);li=(A@np.float32([.114,.587,.299]))[...,None]/255
A2=A2*(1-iris[...,None])+np.clip(np.float32([30,62,105])*(li*2.1+.12),0,255)*iris[...,None];sc=(np.clip((60-r)/4,0,1)*np.clip((r-18)/2,0,1))[...,None];A2=A2*(1-sc)+A2*np.float32([.80,.88,.95])*sc
out=out*(1-rest)+A2*rest
C=rd('m021_body_color');nC=rd('m021_body_normal')
# the skin of chest and back gets a corner of this picture: from (x,y) = .325,.20 to .735,.68, at 3/4 size
X0,Y0,X1,Y1=[int(round(q*N)) for q in(.722,.665,.9995,.9995)];ma=np.float32([[1/.75,0,(.325-.735/.75)*N],[0,1/.72,(.20-.68/.72)*N]])
Ct=bgr(tan(C,np.median(lab(C)[int(150*K):int(280*K),int(420*K):int(540*K)].reshape(-1,3),0),1.3))
def corner(dst,src):
    q=cv2.warpAffine(src,ma,(N,N),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP);dst[Y0:Y1,X0:X1]=q[Y0:Y1,X0:X1]
corner(out,Ct);cv2.imwrite(OUT+'/tank_head.jpg',np.clip(out,0,255),[1,88])
n0=np.float32([255,128,128])
def nmap(h,k):gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*k;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*k;l=1/np.sqrt(gx*gx+gy*gy+1);return np.stack([l*127.5,gy*l*127.5,-gx*l*127.5],-1)-np.float32([127.5,0,0])   # offsets from flat, in B G R order
nm=n0+(nA-n0)*(1-w)+(nB-n0)*1.35*w+nmap(H,1.5);nm=nm*(1-rest)+nA*rest;corner(nm,nC)
cv2.imwrite(OUT+'/tank_head_n.jpg',cv2.resize(np.clip(nm,0,255),(1024,1024),interpolation=cv2.INTER_AREA),[1,90])

# ---------------------------------------------------------------- body: arms, tank top, jeans, belt, shoes
J,nJ=rd('m110_body_color'),rd('m110_body_normal');V,nV=rd('m026_body_color'),rd('m026_body_normal')
legs=poly([(0,0),(312,0),(312,441.5),(0,441.5)],0)
def painted(mat,f):   # where on the sheet a part of the body lies, with a border round it
    p=next(q for q in load(BODY)[2] if q['mat']==mat);uv=p['TEXCOORD_0'].astype(float);uv[:,1]=1-uv[:,1];m=np.zeros((N,N),np.uint8);T=uv[p['idx']];T=T[f(T.mean(1))];cv2.fillPoly(m,[np.int32(t*N) for t in T],1);return m
_a=painted('tank_body',lambda c:c[:,0]>-1);_s=painted('tank_cloth',lambda c:(c[:,1]>.6)&(abs(c[:,0]-.5)>.18));print('arms and shoes overlap',int((_a&_s).sum()))
shoes=(cv2.distanceTransform(1-_s,cv2.DIST_L2,5)<cv2.distanceTransform(1-_a,cv2.DIST_L2,5)).astype(np.float32)*poly([(222,600),(480,600),(480,960),(222,960)],0);cen=poly([(312,0),(480,0),(480,790),(312,790)],0)
# belt and jeans
lj=lab(J);d=lj[...,0]-bl(lj[...,0],60);j=np.stack([27+d*.50+(bl(lj[...,0],60)-45)*.28,1+0*d,-11.5-d*.05],-1);stitch=np.clip((lj[...,2]-8)/14,0,1)*legs;j=j*(1-stitch[...,None])+np.float32([46,12,24])*stitch[...,None]
belt=(poly([(0,0),(312,0),(312,25),(0,25)],0))*(bl(lj[...,1],2)>5);gold=((lj[...,2]>26)&(lj[...,0]>58));bt=np.stack([13+(lj[...,0]-35)*.42,1+0*d,2+0*d],-1);metal=(poly([(214,0),(266,0),(266,27),(214,27)],0,False)>0)&(lj[...,0]>48)&(lj[...,0]>50)
j=np.where((belt>0)[...,None],bt,j);j=np.where(metal[...,None],np.stack([lj[...,0]*1.0+10,0*d,3+0*d],-1),j);out=bgr(j)
ls=lab(J);s2=np.stack([20+(ls[...,0]-38)*.55,(ls[...,1])*.45+1,(ls[...,2])*.42],-1);out=np.where((shoes>0)[...,None],bgr(s2),out)
# arms and hands, with grey-black hair on the forearms left from the photograph
Ca=lab(C);arms=bgr(tan(C,np.median(Ca[int(480*K):int(560*K),int(60*K):int(220*K)].reshape(-1,3),0),1.2,1.5,.12));shoes*=1-cen;isarm=1-np.clip(legs+shoes+cen,0,1);out=np.where((isarm>0)[...,None],arms,out)
# white ribbed cotton
lv=lab(V)[...,0];fd=lv-bl(lv,26);inn=poly([(332,84),(480,84),(480,250),(400,250),(332,225)],8)+poly([(332,640),(400,600),(480,600),(480,770),(332,770)],8);edge=np.abs(cv2.Sobel(bl(lab(V)[...,2],2),cv2.CV_32F,1,0,ksize=5));clean=1-np.clip(bl((edge>18).astype(np.float32),6)*3,0,1);fd=np.clip(fd*inn*clean,-9,7)
HT=np.zeros((N,N),np.float32)
def fold(x,y,dx,dy,r,a):
    n=60;q=[(x+dx*t+rng.normal(0,.0),y+dy*t+dx*.06*np.sin(t*3.1)) for t in np.linspace(0,1,n)];m=np.zeros((N,N),np.float32)
    for k in range(n-1):cv2.line(m,tuple(int(v*K*16)for v in q[k]),tuple(int(v*K*16)for v in q[k+1]),float(np.sin(np.pi*(k+1)/n)),max(1,int(r*K)),cv2.LINE_AA,4)
    global HT;HT+=a*cv2.GaussianBlur(cv2.resize(m,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),r*K/4*.8).repeat(4,0).repeat(4,1)
for i in range(30):fold(rng.uniform(318,560),rng.uniform(655,765),rng.uniform(50,150),rng.normal(0,9),rng.uniform(3,6),rng.choice([-1,1])*rng.uniform(1.5,3.6))   # gathered above the belt, front
for i in range(24):fold(rng.uniform(318,560),rng.uniform(95,175),rng.uniform(50,150),rng.normal(0,9),rng.uniform(3,6),rng.choice([-1,1])*rng.uniform(1.4,3.2))   # and at the back
for s in(1,-1):
    for i in range(9):fold(480+s*rng.uniform(120,160),rng.uniform(560,640),-s*rng.uniform(40,95),rng.uniform(5,45),rng.uniform(3,5.5),rng.choice([-1,1])*rng.uniform(1,2.2))
HT=cv2.GaussianBlur(HT,(0,0),3);rib=np.sin(xx/N*N*2*np.pi/5.2);T=np.stack([90.5+fd*.18+np.clip(HT,-4,3)*1.7+rib*1.0+.7*noise(60,9),.2+0*fd,3.2-np.clip(HT,-4,3)*.25],-1);out=np.where((cen>0)[...,None],bgr(T),out)
cv2.imwrite(OUT+'/tank_body.jpg',np.clip(out,0,255),[1,88])
nm=nC.copy();nm=np.where((legs+shoes>0)[...,None],n0+(nJ-n0)*1.15,nm);nt=n0+(nV-n0)*1.1*(inn*clean)[...,None]+nmap(HT,1.6)+nmap(rib*.6,1.0);nm=np.where((cen>0)[...,None],nt,nm);nm=np.where((isarm>0)[...,None],n0+(nC-n0)*1.0,nm)
cv2.imwrite(OUT+'/tank_body_n.jpg',cv2.resize(np.clip(nm,0,255),(1536,1536),interpolation=cv2.INTER_AREA),[1,88])
