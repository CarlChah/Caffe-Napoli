# tex/beach_*.jpg: old tanned skin, white hair, wrinkles, tattoo. Works from two Rocketbox heads and one body (MIT); no photograph of a real client is read
import cv2,numpy as np,sys
from scipy.spatial import cKDTree
OUT='/tmp/w/new/tex/';N=2048;rng=np.random.default_rng(7)
rd=lambda f:cv2.imread(f).astype(np.float32)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s<8 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N),interpolation=cv2.INTER_LINEAR)
ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1));S=N/1000
pos={k:cv2.resize(np.nan_to_num(np.load(f'/tmp/w/make/pos_{k}.npy')[...,:3],nan=-9),(N,N),interpolation=cv2.INTER_NEAREST) for k in('head','body')}
ok={k:pos[k][...,1]>-5 for k in pos}
def fillpos(p,m):
    _,l=cv2.distanceTransformWithLabels((~m).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(m);t=np.zeros((l.max()+1,3),np.float32);t[l[ys,xs]]=p[ys,xs];return t[l]
pos={k:fillpos(pos[k],ok[k]) for k in pos}
def poly(pts,f=0,mirror=True):
    m=np.zeros((N,N),np.uint8)
    for s in((1,-1) if mirror else(1,)):cv2.fillPoly(m,[np.int32([[(500+s*x)*S if mirror else x*S,y*S] for x,y in pts])],255)
    m=m.astype(np.float32)/255;return bl(m,f*S) if f else m
Lab=lambda a:cv2.cvtColor(np.clip(a/255,0,1),cv2.COLOR_BGR2Lab);Bgr=lambda a:np.clip(cv2.cvtColor(a.astype(np.float32),cv2.COLOR_Lab2BGR),0,1)*255
TAN=np.float32([35.5,19.0,25.5])
# distance to the join of the two pictures, so both get exactly the same colour there
hv=pos['head'][ok['head']][::23];bv=pos['body'][ok['body']][::23]
th=cKDTree(hv);tb=cKDTree(bv)
def join(k,t):
    q=cv2.resize(pos[k],(256,256),interpolation=cv2.INTER_NEAREST).reshape(-1,3);d,_=t.query(q);return cv2.resize(d.reshape(256,256).astype(np.float32),(N,N),interpolation=cv2.INTER_LINEAR)
near={'head':np.exp(-(join('head',tb)/.030)**2),'body':np.exp(-(join('body',th)/.030)**2)}
# strokes: a groove is drawn into a height picture
def groove(H,pts,w,d,wob=1.2):
    pts=np.float32(pts)*S;n=max(8,int(np.linalg.norm(np.diff(pts,axis=0),axis=1).sum()/3));t=np.linspace(0,len(pts)-1,n);x=np.interp(t,range(len(pts)),pts[:,0]);y=np.interp(t,range(len(pts)),pts[:,1])
    k=np.hanning(9);k/=k.sum();x=np.convolve(np.pad(x,4,'edge'),k,'valid');y=np.convolve(np.pad(y,4,'edge'),k,'valid');w1=np.cumsum(rng.normal(0,.35,n));w1-=np.linspace(w1[0],w1[-1],n);y=y+np.clip(w1,-3,3)*wob
    L=np.zeros((N,N),np.uint8);u=np.linspace(0,1,n);f=np.sin(np.pi*np.clip(u*.94+.03,0,1))**.6
    for i in range(n-1):cv2.line(L,(int(x[i]*16),int(y[i]*16)),(int(x[i+1]*16),int(y[i+1]*16)),int(255*f[i]),max(1,int(w)),cv2.LINE_AA,4)
    a=L.astype(np.float32)/255;r=int(w*S*4+20);x0,x1,y0,y1=int(max(x.min()-r,0)),int(min(x.max()+r,N)),int(max(y.min()-r,0)),int(min(y.max()+r,N));c=a[y0:y1,x0:x1]
    s=w*.7+1;H[y0:y1,x0:x1]-=d*(cv2.GaussianBlur(c,(0,0),s)*2.2-.75*cv2.GaussianBlur(c,(0,0),s*2.6)*2.2)
def both(H,pts,w,d,**k):
    for s in(1,-1):groove(H,[(500+s*(x-500),y+rng.normal(0,1.2)) for x,y in pts],w*rng.uniform(.9,1.1),d*rng.uniform(.85,1.12),**k)
def leather(seed,sc=1.):   # tiny crossed lines of sun-worn skin, and pores
    r=np.random.default_rng(seed);o=np.zeros((N,N),np.float32)
    for a in(25,-35,80):
        n=r.normal(0,1,(N//2,N//2)).astype(np.float32);l=13;k=np.zeros((l,l),np.float32);c=l//2;cv2.line(k,(int(c-c*np.cos(np.radians(a))),int(c-c*np.sin(np.radians(a)))),(int(c+c*np.cos(np.radians(a))),int(c+c*np.sin(np.radians(a)))),1,1);k/=k.sum();o+=cv2.resize(cv2.GaussianBlur(cv2.filter2D(n,-1,k,borderType=cv2.BORDER_WRAP),(0,0),.7),(N,N),interpolation=cv2.INTER_CUBIC)
    return o/o.std()*sc
def nmap(base,H,k,soft,keep):
    n=base-np.float32([255,128,128]);n=bl(n,soft)*keep+ (n-bl(n,soft))*.55 if soft else n;gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8*k;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8*k
    n[...,2]+=-gx*127;n[...,1]+=GREEN*gy*127;v=n/127;v[...,0]=np.sqrt(np.clip(1-v[...,1]**2-v[...,2]**2,.05,1));l=np.linalg.norm(v,axis=2,keepdims=True);return cv2.resize(np.clip(v/l*127.5+127.5,0,255),(1024,1024),interpolation=cv2.INTER_AREA)
GREEN=1.  # +1: green points up in the picture
def tone(img,keep_low,det,mask_near,extra=0):
    a=Lab(img);out=np.empty_like(a)
    for c in range(3):
        l=bl(a[...,c],26);m=TAN[c]+(l-np.median(l[sel]))*keep_low*(1-mask_near)+extra*(c==0);out[...,c]=m+(a[...,c]-l)*det*(1-.6*mask_near)
    return out
def spots(lab,k,n,where):   # sun spots and freckles
    ys,xs=np.where(where);q=rng.choice(len(ys),n);g=np.zeros((N,N),np.float32)
    for y,x in zip(ys[q],xs[q]):
        r=rng.gamma(2.2,.75)+.9;cv2.ellipse(g,(int(x),int(y)),(int(r+1),int(r*rng.uniform(.6,1)+1)),rng.uniform(0,180),0,360,float(rng.uniform(.2,.8)),-1,cv2.LINE_AA)
    g=cv2.GaussianBlur(g,(0,0),1.1);lab[...,0]-=k*g;lab[...,2]+=2.0*g;lab[...,1]+=1.2*g
def tattoo(k):
    T=cv2.imread('/tmp/w/make/tattoo.png',0).astype(np.float32)/255;h,w=T.shape;p=pos[k];front=(p[...,2]>.03)&(abs(p[...,0])<.13)&(p[...,1]>1.28)&(p[...,1]<1.43)&ok[k]
    u=((p[...,0]+.100)/.200*w).astype(np.float32);v=((1.3625-p[...,1]-.055*p[...,0])/.0628*h).astype(np.float32);t=cv2.remap(T,u,v,cv2.INTER_LINEAR,borderValue=0)*front;return cv2.GaussianBlur(t,(0,0),1.4)
# ================= body
nb=rd('/tmp/rb/m021_body_normal.png');b=rd('/tmp/rb/m021_body_color.png');P=pos['body'];X,Y,Z=P[...,0],P[...,1],P[...,2];sel=ok['body']&(Y>1.0)&(Y<1.4)&(abs(X)<.18)
trunk=((Y>.72)&(Y<.985)&(abs(X)<.3)).astype(np.float32);LEG=(np.abs(np.arange(N)/S-500)>200)[None,:]&(np.arange(N)/S<200)[:,None];cloth=((Y>.77)&(abs(X)<.3))&LEG
# hands and feet of the maker carry gloves and socks in no place here: bare already
c=b.copy();c[cloth]=np.median(b[sel],0);lab=tone(c,.50,1.15,near['body'])
belly=ss((Y-.95)/.04)*ss((1.27-Y)/.06)*(abs(X)<.25);lw=bl(lab[...,0],22);lab[...,0]-=(lw-TAN[0])*.75*belly   # no painted stomach muscles under a round belly
H=np.zeros((N,N),np.float32);lea=leather(1);H+=lea*.95
# soft folds: over the belly, under the chest, elbows, knees, neck of the shoulder
for y,w,d in((770,4,5),(757,2,3),(712,1.6,2.4),(690,1.4,2)):groove(H,[(395,y+4),(450,y),(500,y+3),(550,y),(605,y+4)],w,d)
both(H,[(506,634),(530,640),(570,648),(610,638),(640,620)],3.0,9)
for i in range(70):
    x=rng.uniform(350,650);y=rng.uniform(575,760);a=rng.normal(0,.35);l=rng.uniform(8,30);groove(H,[(x,y),(x+np.cos(a)*l,y+np.sin(a)*l)],1.,1.6)
for i in range(60):
    x=rng.uniform(380,620);y=rng.uniform(130,330);a=rng.normal(0,.5);l=rng.uniform(8,28);groove(H,[(x,y),(x+np.cos(a)*l,y+np.sin(a)*l)],1.,1.6)
for i in range(16):
    x=rng.uniform(395,605);y=rng.uniform(655,745);groove(H,[(x-rng.uniform(12,45),y+rng.normal(0,5)),(x,y),(x+rng.uniform(12,45),y+rng.normal(0,5))],1.,1.5)
for i in range(26):  # fine creases from the arm pits and over the breastbone
    s=rng.choice([-1,1]);x=500+s*rng.uniform(4,120);y=rng.uniform(572,612);groove(H,[(x,y),(x+s*rng.uniform(5,18),y+rng.uniform(14,34))],1.,1.3)
sh=np.clip(H-bl(H,6),-8,8);lab[...,0]+=np.clip(sh,-6,3)*.85
big=cv2.resize(cv2.GaussianBlur(rng.normal(0,1,(256,256)).astype(np.float32),(0,0),5),(N,N),interpolation=cv2.INTER_CUBIC);big/=big.std();lab[...,0]+=big*1.1*(1-near['body']);lab[...,1]+=big*.7*(1-near['body'])
# more sun on shoulders, forearms and chest; palms and soles stay paler
sun=ss((Y-1.25)/.2)*(1-near['body'])*.0;lab[...,0]-=1.5*ss((abs(X)-.40)/.1)*(abs(X)<.60)+sun
lab[...,0]-=1.6*ss((.70-Y)/.1)*ss((Y-.1)/.1)*-1
# white hair on chest and forearms
g=np.zeros((N,N),np.uint8)
def hairs(n,box,an0,l0,a0,a1,spread=.7,den=None):
    for _ in range(n):
        x=rng.uniform(box[0],box[2])*S;y=rng.uniform(box[1],box[3])*S
        if den and rng.random()>den(x/S,y/S):continue
        a=an0(x/S,y/S)+rng.normal(0,spread);l=rng.uniform(.5,1)*l0;q=rng.normal(0,.5);m=(x+np.cos(a)*l*.5,y+np.sin(a)*l*.5);e=(m[0]+np.cos(a+q)*l*.5,m[1]+np.sin(a+q)*l*.5);cv2.polylines(g,[np.int32([[x*16,y*16],[m[0]*16,m[1]*16],[e[0]*16,e[1]*16]])],False,int(rng.uniform(a0,a1)),1,cv2.LINE_AA,4)
hairs(800,(420,565,580,680),lambda x,y:np.pi/2+(500-x)/90,24,35,95,.6,lambda x,y:np.exp(-((x-500)/42)**2)*np.exp(-((y-615)/55)**2))
for s in(0,1):hairs(1500,(60,680,240,850) if s==0 else (760,680,940,850),lambda x,y:np.pi/2+(.5 if s==0 else -.5),16,40,130,.4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.6)
spots(lab,5.,1500,ok['body']&(Y>.98));out=Bgr(lab);lum=1-.0*g
out=out*(1-g[...,None]*.50)+np.float32([170,190,204])*g[...,None]*.50
# nails, lips of the picture keep their own light; under the shorts: dark lining
ln=ss((Y-.742)/.02)*ss((.962-Y)/.01)*(abs(X)<.3);out=out*(1-ln[...,None])+np.float32([52,34,20])*ln[...,None]
t=tattoo('body')*(.80+.10*np.clip(lea,-1.5,1.5));t=np.clip(t,0,1)[...,None]*np.clip(.82+.20*cv2.resize(cv2.GaussianBlur(np.random.default_rng(9).normal(0,1,(512,512)).astype(np.float32),(0,0),3),(N,N))*4,.60,.95)[...,None];out=out*(1-t)+(out*np.float32([.40,.32,.18])+np.float32([20,17,9]))*t
cv2.imwrite(OUT+'beach_body.jpg',out.clip(0,255).astype(np.uint8),[1,84]);cv2.imwrite(OUT+'beach_body_n.jpg',nmap(nb,H,.12,9,(.80-.62*belly)[...,None]).astype(np.uint8),[1,88])
# ================= head
new=rd('/tmp/rb/m021_head_color.png');old=cv2.resize(rd('/mnt/project-files/caffe-napoli-head/original-tex/customer_head.jpg'),(N,N));nn=rd('/tmp/rb/m021_head_normal.png');on=cv2.resize(rd('/mnt/project-files/caffe-napoli-head/original-tex/customer_head_n.jpg'),(N,N))
P=pos['head'];X,Y,Z=P[...,0],P[...,1],P[...,2];xx,yy=np.meshgrid(np.arange(N)/S,np.arange(N)/S)
lim=np.interp(abs(xx-500),[0,170,230,280,500],[640,630,560,500,500]);w=ss((lim-yy)/35+.5)
inner=((yy>600)&(xx<365)&(yy>np.interp(xx,[0,130,220,365],[600,640,730,830])));w=w*(1-inner)
sel=ok['head']&(yy>280)&(yy<440)&(abs(xx-500)<200)
LN=lambda im,q:(lambda a:a-np.median(a[q],0))(Lab(im));sN=ok['head']&(yy>620)&(yy<800)&(abs(xx-500)<130)
mix=LN(old,sel)*w[...,None]+LN(new,sN)*(1-w[...,None])
HAIR=[(0,-20),(0,128),(35,133),(85,143),(120,165),(143,190),(152,215),(168,243),(192,275),(199,310),(201,345),(219,342),(226,312),(239,295),(270,291),(301,302),(321,330),(327,370),(341,398),(385,421),(440,440),(530,446),(530,-20)]
hair=poly(HAIR);det=np.empty_like(mix);lowk=(.55,.35,.35)
for c_ in range(3):
    m=mix[...,c_];l=bl(m,26);det[...,c_]=TAN[c_]+l*lowk[c_]*(1-.75*ss((yy-590)/60))*(1-near['head'])*(1-.8*bl(hair,14))+(m-l)*(1.10 if c_==0 else .8)*(1-.6*near['head'])
lab=det
# lips: thin, brownish
lip=poly([(0,395),(20,392),(45,400),(55,405),(35,415),(0,418)],3);lab[...,0]-=2.*lip;lab[...,1]-=3*lip;lab[...,2]-=3*lip
H=np.zeros((N,N),np.float32);lea=leather(2);H+=lea*.6*(1-inner)
for y,a,w_,d in((163,72,1.8,7),(179,96,2.4,10),(196,104,2.6,11),(213,92,2.0,8),(226,60,1.4,5)):
    groove(H,[(500-a,y+7),(500-a*.55,y-3),(500-a*.2,y+3),(500,y+4.5),(500+a*.25,y+2),(500+a*.6,y-3),(500+a*rng.uniform(.9,1.05),y+7)],w_,d,wob=1.6)
both(H,[(489,266),(486,250),(488,232)],2.2,11);both(H,[(477,262),(470,250),(468,240)],1.4,5)               # frown
for dy,ex,ey,d in((0,372,262,6),(3,366,276,7),(6,366,292,7),(9,372,308,6),(12,380,322,4)):both(H,[(394,281+dy),((394+ex)/2,(281+dy+ey)/2-2),(ex,ey)],1.3,d)   # crow's feet
for r,d,w_ in((22,8,1.8),(31,7,2.2),(39,4,1.6)):both(H,[(400,286+r*.35),(418,283+r*.9),(440,286+r),(462,284+r*.85),(476,276+r*.6)],w_,d)                      # below the eyes
both(H,[(405,266),(425,257),(448,256),(466,266)],1.8,6)
both(H,[(466,340),(450,358),(438,380),(431,402),(430,420)],3.2,13);both(H,[(452,408),(445,424),(441,444),(443,462)],2.2,9)                                     # nose to mouth, mouth to chin
for x0,y0,x1,y1,d in((400,345,392,415,6),(382,350,372,430,6),(362,362,350,440,5),(412,372,408,430,4),(342,372,334,440,4)):both(H,[(x0,y0),((x0+x1)/2-4,(y0+y1)/2),(x1,y1)],1.5,d)
both(H,[(500,441),(480,443),(465,450)],2.2,7)
for i in range(13):x=rng.uniform(456,544);groove(H,[(x,376),(x+(500-x)*.05,392)],1.,3.2)                       # above the lip
for y,d,w_ in((540,8,2.4),(566,10,2.8),(597,8,2.4),(628,5,2.0)):groove(H,[(330,y-16),(400,y-3),(455,y+6),(500,y+3),(545,y+6),(600,y-3),(670,y-16)],w_,d,wob=2)      # neck
for i in range(46):
    s=rng.choice([-1,1]);x=500+s*rng.uniform(15,150);y=rng.uniform(520,820);groove(H,[(x,y),(x+s*rng.uniform(-6,14),y+rng.uniform(16,46))],1.,1.8)
for i in range(60):
    s=rng.choice([-1,1]);x=500+s*rng.uniform(60,190);y=rng.uniform(320,450);a=rng.uniform(-.5,.5)+np.pi/2;l=rng.uniform(8,22);groove(H,[(x,y),(x+np.cos(a)*l,y+np.sin(a)*l)],1.,1.8)
H*=1.32*(1-bl(hair,3));sh=np.clip(H-bl(H,7),-12,8);lab[...,0]+=np.clip(sh,-12,4)*1.05;lab[...,1]+=np.clip(-sh,0,10)*.22
fore=np.exp(-((xx-500)/90)**2)*np.exp(-((yy-190)/40)**2)+np.exp(-((xx-500)/22)**2)*np.exp(-((yy-325)/28)**2)+np.exp(-((abs(xx-500)-75)/35)**2)*np.exp(-((yy-335)/28)**2);lab[...,0]-=1.6*fore;lab[...,1]+=2.6*fore
spots(lab,6.,900,ok['head']&(hair<.5)&~inner&(yy<930));out=Bgr(lab)
# white stubble
g=np.zeros((N,N),np.uint8);bd=poly([(0,362),(30,362),(58,372),(78,405),(105,425),(150,415),(190,385),(200,350),(220,350),(222,400),(205,455),(165,500),(100,535),(0,548)],10)*(1-poly([(0,388),(58,398),(58,412),(30,424),(0,426)],3));ys,xs=np.where(bd>.05);q=rng.choice(len(ys),16000)
for y,x in zip(ys[q],xs[q]):
    if rng.random()<bd[y,x]:
        a=np.pi/2+rng.normal(0,.5);l=rng.uniform(2.5,5.5);cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(a)*l)*16),int((y+np.sin(a)*l)*16)),int(rng.uniform(80,220)),1,cv2.LINE_AA,4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.6)[...,None]*.50;out=out*(1-g)+np.float32([188,200,206])*g
# eyebrows: grey-white, bushy
g=np.zeros((N,N),np.uint8);dk=np.zeros((N,N),np.uint8)
for s in(1,-1):
    for i in range(300):
        t_=rng.random();x=24+t_*88;c0=256-11*np.sin(min(1,t_/.62)*np.pi/2)+(max(0,t_-.62)/.38)**1.5*10;h=(5.*(1-t_**2.4)+1.2)*min(1,.5+t_*3);y=c0+rng.uniform(-h,h);a=(-1.0+t_*1.2)+rng.normal(0,.28);l=rng.uniform(10,24)*(1-.3*t_);p0=((500+s*x)*S,y*S);p1=(p0[0]+s*np.cos(a)*l,p0[1]+np.sin(a)*l);cv2.line(g if i%4 else dk,tuple(int(v*16) for v in p0),tuple(int(v*16) for v in p1),int(rng.uniform(110,235)),1,cv2.LINE_AA,4)
for m,col,o_ in((dk,[70,86,104],.6),(g,[196,208,214],.8)):m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),.7)[...,None]*o_;out=out*(1-m)+np.float32(col)*m
# hair: white, a little yellow, scalp shows faintly through
lum=old@np.float32([.114,.587,.299]);d=lum-bl(lum,9);d/=np.sqrt(np.maximum(bl(d*d,30),0))+3;t=np.clip(.52+.24*d,0,1)[...,None];wh=np.float32([84,106,122])*(1-t)+np.float32([178,204,216])*t
ed=np.zeros((N,N),np.uint8);e=cv2.morphologyEx((hair>.5).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3)));ys,xs=np.where(e);q=rng.choice(len(ys),2600);m=cv2.GaussianBlur(hair,(0,0),7);gx=cv2.Sobel(m,cv2.CV_32F,1,0,ksize=5);gy=cv2.Sobel(m,cv2.CV_32F,0,1,ksize=5)
for y,x in zip(ys[q],xs[q]):
    v=-np.float32([gx[y,x],gy[y,x]]);v/=np.linalg.norm(v)+1e-6;a=np.arctan2(v[1],v[0])+rng.normal(0,.7);l=rng.uniform(4,17);cv2.line(ed,(int(x),int(y)),(int(x+np.cos(a)*l),int(y+np.sin(a)*l)),int(rng.uniform(90,220)),1,cv2.LINE_AA)
hm=np.clip(np.maximum(cv2.GaussianBlur(cv2.erode(hair,np.ones((9,9))),(0,0),5),ed/255*.8),0,1)[...,None]*.94;out=out*(1-hm)+wh*hm
i_=cv2.GaussianBlur(inner.astype(np.float32),(0,0),1.5)[...,None];out=out*(1-i_)+new*i_*np.float32([.74,.80,.84])
eye=(lambda m:cv2.GaussianBlur(m,(0,0),2))(cv2.ellipse(cv2.ellipse(np.zeros((N,N),np.float32),(int(434*S),int(284*S)),(int(24*S),int(10*S)),0,0,360,1,-1),(int(566*S),int(284*S)),(int(24*S),int(10*S)),0,0,360,1,-1))[...,None];out=out*(1-eye*.8)+old*.75*eye*.8
t=np.clip(tattoo('head')*.95,0,1)[...,None]*.80;out=out*(1-t)+(out*np.float32([.40,.32,.18])+np.float32([20,17,9]))*t
cv2.imwrite(OUT+'beach_head.jpg',out.clip(0,255).astype(np.uint8),[1,88])
w3=w[...,None];nx=on*w3+nn*(1-w3);keep=nmap(nx,H,.13,0,1);cv2.imwrite(OUT+'beach_head_n.jpg',keep.astype(np.uint8),[1,88])
