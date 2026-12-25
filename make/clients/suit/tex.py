# pictures of the man in the suit, made from Microsoft Rocketbox (MIT) pictures only. python3 tex.py CONV_DIR OUT_TEX_DIR
import sys,json,cv2,numpy as np
A,B=sys.argv[1:3];N=2048;rng=np.random.default_rng(7);W=[cv2.IMWRITE_JPEG_QUALITY,90]
rd=lambda n:cv2.imread(f'{A}/{n}.png').astype(np.float32)
def bl(a,s):
    if s<9:return cv2.GaussianBlur(a,(0,0),s)
    return cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N),interpolation=cv2.INTER_LINEAR)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)/N
def rect(a,b,c,d):return(X>=a)&(X<=c)&(Y>=b)&(Y<=d)
def poly(pts,f):
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.fillPoly(m,[np.int32([[1024+s*x,y]for x,y in pts])],255)
    m=m.astype(np.float32)/255;return bl(m,f)if f else m
def ell(x,y,a,b,f,ang=0):
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.ellipse(m,(int(1024+s*x),int(y)),(int(a),int(b)),s*ang,0,360,255,-1)
    return bl(m.astype(np.float32)/255,f)
TAN=(-26,7.5,7.5)  # sun-browned: L, a, b in OpenCV's float Lab
def tan(im,k=1.):
    lab=cv2.cvtColor(np.clip(im/255,0,1),cv2.COLOR_BGR2Lab);L=lab[...,0]
    lab[...,0]=np.maximum(0,L+TAN[0]*.62*k*np.clip(L/70,0,1));lab[...,1]=lab[...,1]*(1-.1*k)+TAN[1]*.55*k;lab[...,2]=lab[...,2]*(1-.1*k)+TAN[2]*.55*k
    return cv2.cvtColor(lab,cv2.COLOR_Lab2BGR)*255
# ---------- suit ----------
im=rd('b03_body_color');l=im@np.float32([.114,.587,.299]);far=bl(l,30)
hands=rect(0,.822,.25,1)|rect(.75,.822,1,1)
tie=(rect(.355,.845,.62,1)&(np.abs(im[...,0]-im[...,2])>6))|rect(.385,.865,.595,.94)|rect(.50,.92,.60,1)
shirt=np.zeros((N,N),bool)
for r in((.27,.11,.385,.31),(.615,.11,.73,.31),(.30,.38,.39,.56),(.61,.38,.70,.56),(.44,.42,.56,.625)):shirt|=rect(*r)
shirt&=l>66;shirt=cv2.morphologyEx(shirt.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25)))>0
r=np.clip(l/np.maximum(far,6),.35,2.4)[...,None]
cloth=np.float32([30,25,23])*r**1.25           # near-black with a breath of blue, the folds of the photographed cloth kept
out=cloth
s=np.clip(l/205,0,1.12)[...,None];out=np.where(shirt[...,None],np.float32([238,240,240])*np.clip(s,0,1)**.8,out)
rib=.5+.5*np.sin((X+Y)*N*.9);t=(np.float32([15,14,14])*(1+.45*rib[...,None]));out=np.where(tie[...,None],t,out)
shoe=(rect(.21,.85,.395,1)|rect(.605,.85,.795,1))&~tie&~hands;out=np.where(shoe[...,None],im*.75,out)
out=np.where(hands[...,None],tan(im*np.float32([.95,.96,.98]),1.25),out)
# shade under the new lapels
o=json.load(open(A+'/outline.json'));m=np.zeros((N,N),np.uint8)
for c in o:
    p=[q for q in c if q]
    for a,b in zip(p,p[1:]):
        if abs(a[0]-b[0])+abs(a[1]-b[1])<.03:cv2.line(m,(int(a[0]*N),int((1-a[1])*N)),(int(b[0]*N),int((1-b[1])*N)),255,9,cv2.LINE_AA)
m=np.clip(bl(m.astype(np.float32)/255,7)*1.6,0,1)[...,None]*(~shirt[...,None]);out=out*(1-.72*m)
cv2.imwrite(B+'/suit_body.jpg',np.clip(out,0,255).astype(np.uint8),W)
nm=rd('b03_body_normal');cv2.imwrite(B+'/suit_body_n.jpg',cv2.resize(nm,(1024,1024),interpolation=cv2.INTER_AREA),W)
# ---------- head: bald scalp of one invented man, weathered face of another, put together ----------
a=rd('b04_head_color');b=rd('b07_head_color')
FACE=[(0,330),(150,330),(255,372),(300,430),(330,520),(345,640),(352,800),(330,900),(230,985),(0,1010)]
f=poly(FACE,22)
la,lb=[cv2.cvtColor(q/255,cv2.COLOR_BGR2Lab)for q in(a,b)]
# same colour first, then the lines of the older skin
for c in range(3):
    d=bl(la[...,c],60)-bl(lb[...,c],60);lb[...,c]+=d*(1-.35*(c==0))
fine=lb[...,0]-bl(lb[...,0],14);wr=np.clip(fine,-40,3);lb[...,0]+=.55*wr*(1-ell(148,590,70,40,10))   # deeper lines
lab=la*(1-f[...,None])+lb*f[...,None]
frown=ell(26,480,22,62,9);k=la[...,0]-bl(la[...,0],10);lab[...,0]+=.7*np.clip(k,-30,2)*frown
def fold(p,w,amp):   # a soft skin fold: shade on one side, light on the other
    g=np.zeros((N,N),np.float32)
    for s in(1,-1):
        q=np.float32([[1024+s*x,y]for x,y in p]);t=np.linspace(0,1,60);n=len(p)-1
        pts=np.stack([np.interp(t*n,range(n+1),q[:,i])for i in(0,1)],1)
        for i in range(59):cv2.line(g,tuple(int(v*8)for v in pts[i]),tuple(int(v*8)for v in pts[i+1]),float(np.sin(np.pi*min(1,.12+i/64))),3,cv2.LINE_AA,3)
    d=bl(g,w);d/=d.max();u=bl(g,w*3);u/=u.max();lab[...,0]+=amp*(-d+.35*u);return d
F=[([(76,690),(110,722),(142,770),(158,830),(154,880)],7,8),([(60,632),(105,652),(160,650),(205,628)],6,4),([(118,800),(130,840),(120,885)],7,5),([(20,455),(24,500),(20,530)],5,4),([(200,560),(235,552),(262,535)],5,3),([(200,585),(238,592),(270,600)],5,3),([(205,700),(226,770),(226,850)],10,5)]
relief=np.zeros((N,N),np.float32)
for p,w,k in F:relief+=fold(p,w,k)*k/13
# sun spots and uneven tan on the scalp
spots=np.zeros((N,N),np.float32)
for _ in range(120):
    x=rng.integers(150,1900);y=rng.integers(20,430);cv2.ellipse(spots,(int(x),int(y)),(int(rng.uniform(3,13)),int(rng.uniform(3,9))),rng.uniform(0,180),0,360,float(rng.uniform(.2,.9)),-1,cv2.LINE_AA)
spots=bl(spots,2.6);lab[...,0]-=9*spots;lab[...,1]+=2*spots;lab[...,2]+=4*spots
mot=bl(rng.normal(0,1,(N,N)).astype(np.float32),18);mot/=mot.std();lab[...,0]+=1.3*mot;lab[...,1]+=1.1*mot
out=tan(cv2.cvtColor(lab,cv2.COLOR_Lab2BGR)*255)
# grey lips less pink
lp=ell(0,770,120,34,9)[...,None];lx=cv2.cvtColor(np.clip(out/255,0,1),cv2.COLOR_BGR2Lab);lx[...,1]-=5*lp[...,0];lx[...,0]-=2*lp[...,0];out=cv2.cvtColor(lx,cv2.COLOR_Lab2BGR)*255
def strokes(n,pick,col,gain,soft=.55):
    global out
    g=np.zeros((N,N),np.uint8)
    for _ in range(n):
        q=pick()
        if q is None:continue
        x,y,an,L,v,th=q;cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(an)*L)*16),int((y+np.sin(an)*L)*16)),int(v),th,cv2.LINE_AA,4)
    g=np.clip(cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),soft)*gain,0,1)[...,None];out=out*(1-g)+np.float32(col)*g;return g
# the ring of short hair left at the sides and back: distance from the middle, height
RING=[(372,470),(420,452),(520,440),(660,400),(820,372),(1030,360),(1030,800),(940,812),(820,790),(700,735),(650,640),(622,585),(560,556),(470,560),(438,600),(424,665),(404,690),(392,640),(378,560)]
hm=poly(RING,0);ragged=bl(rng.normal(0,1,(N,N)).astype(np.float32),5);ragged/=ragged.std();soft=np.clip(bl(hm,40)*1.5-.25+.07*ragged,0,1)
out*=(1-.50*soft)[...,None];lx=cv2.cvtColor(np.clip(out/255,0,1),cv2.COLOR_BGR2Lab);lx[...,1:]*=(1-.45*soft)[...,None];out=cv2.cvtColor(lx,cv2.COLOR_Lab2BGR)*255
ys,xs=np.where(soft>.04)
def hair(lo,hi):
    def f():
        i=rng.integers(len(ys));x,y=xs[i],ys[i]
        if rng.random()>soft[y,x]:return None
        s=1 if x>1024 else-1;an=np.pi/2-s*(.62-.4*np.clip((y-450)/400,0,1))+rng.normal(0,.26);return x,y,an,rng.uniform(4,11)*(.5+.5*soft[y,x]),rng.uniform(lo,hi)*(.45+.55*soft[y,x]),1
    return f
hg=strokes(42000,hair(70,220),(20,20,23),.85);strokes(6000,hair(40,150),(104,106,112),.6)
# eyebrows, dark and heavy, a few grey
def brow():
    t=rng.random();c=505-24*np.sin(min(1,t/.6)*np.pi/2)+max(0,t-.6)*46;h=(8.5*(1-t**2)+2.5)*min(1,.35+t*4);y=c+rng.uniform(-h,h);s=rng.choice([1,-1]);an=-1.05+1.25*t+rng.normal(0,.2);x=52+t*176
    return 1024+s*x,y,(an if s>0 else np.pi-an),rng.uniform(10,20)*(1-.3*t),rng.uniform(70,190),1
bw=ell(140,500,84,9,7,4);out*=(1-.45*bw)[...,None]
strokes(1500,brow,(20,22,27),.95);strokes(70,brow,(120,124,130),.6)
# close-shaved beard shadow
bd=poly([(0,735),(70,728),(150,800),(230,850),(330,790),(372,730),(392,740),(392,860),(330,960),(210,1040),(0,1060)],26)*(1-ell(0,768,112,30,6));by,bx=np.where(bd>.1)
def stub():
    i=rng.integers(len(by));x,y=bx[i],by[i];return(x,y,np.pi/2+rng.normal(0,.5),rng.uniform(1.5,4),rng.uniform(60,210),1)if rng.random()<bd[y,x]else None
out*=(1-.10*bd-.34*ell(0,716,100,24,14))[...,None];strokes(15000,stub,(52,52,56),.42)
# lower part of the picture (mouth, eyes) stays as it was
keep=((X*N<760)&(Y*N>np.maximum(1205,1205+(X*N-240)*.80))).astype(np.float32);keep=keep[...,None];out=out*(1-keep)+a*keep
cv2.imwrite(B+'/suit_head.jpg',np.clip(out,0,255).astype(np.uint8),W)
# relief: older skin in the face, folds pressed in, hair a little rough
na=rd('b04_head_normal');nb=rd('b07_head_normal');n0=np.float32([255,128,128])
nose=ell(0,650,95,95,16)+ell(0,768,130,40,14);g=(f*(1-.75*np.clip(nose,0,1)))[...,None];n=na*(1-g)+nb*g
h=-relief*7+hg[...,0]*1.1-bl(hg[...,0],5)*1.1
gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/2;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/2;n[...,2]-=gx*62;n[...,1]+=gy*62
det=n-bl(n,6);n=n+det*.45*f[...,None];n=n*(1-keep)+na*keep
cv2.imwrite(B+'/suit_head_n.jpg',cv2.resize(np.clip(n,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),W)
