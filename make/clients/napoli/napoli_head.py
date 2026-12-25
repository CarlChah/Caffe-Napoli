# customer: black buzz cut, about 40, olive skin, neck tattoos. python3 customer_head.py ORIGINAL_TEX_DIR OUT_TEX_DIR (needs pos.npy, tattoo.png beside it)
import os,sys,cv2,numpy as np
A,B=sys.argv[1:3];N=2048;S=1.024;rng=np.random.default_rng(4)
im=cv2.imread(A+'/customer_head.jpg').astype(np.float32);orig=im.copy();nm=cv2.resize(cv2.imread(A+'/customer_head_n.jpg'),(N,N)).astype(np.float32)
def poly(pts,f):  # points on one half: distance from the middle line, height; mirrored
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.fillPoly(m,[np.int32([[(1000+s*x)*S,y*S]for x,y in pts])],255)
    m=m.astype(np.float32)/255;return cv2.GaussianBlur(m,(0,0),f)if f else m
def ell(x,y,a,b,f):
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.ellipse(m,(int((1000+s*x)*S),int(y*S)),(int(a*S),int(b*S)),0,0,360,255,-1)
    return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),f)
HAIR=[(0,-20),(0,284),(60,287),(130,298),(205,318),(262,352),(284,400),(300,452),(338,496),(383,552),(396,620),(400,700),(440,712),(452,625),(478,592),(540,583),(600,606),(640,660),(652,740),(680,800),(770,850),(880,892),(1060,905),(1060,-20)]
FACE=[(0,250),(140,262),(260,320),(300,430),(400,560),(440,720),(456,850),(560,800),(700,790),(1060,860),(1060,1500),(0,1500)]
BEARD=[(0,722),(60,722),(112,738),(150,800),(205,846),(290,822),(372,762),(395,655),(441,662),(446,800),(430,890),(350,975),(215,1050),(0,1085)]
hair=poly(HAIR,0);lum=im@np.float32([.114,.587,.299])
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s<9 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N),interpolation=cv2.INTER_CUBIC)
# --- skin: fold and wrinkle shading out, pores kept, even colour
keep=np.clip(ell(148,563,74,44,8)+ell(30,705,52,20,6)+ell(0,797,98,38,7)+ell(505,690,118,125,12)+ell(148,498,118,30,8),0,1)
face=poly(FACE,16)*(1-keep)*(1-cv2.dilate(hair,np.ones((9,9))))
lab=cv2.cvtColor(np.clip(im/255,0,1),cv2.COLOR_BGR2Lab);L=lab[...,0]
near=cv2.GaussianBlur(cv2.dilate(hair,np.ones((75,75))),(0,0),9)*(1-ell(505,690,108,112,10));w=np.clip(np.maximum(face,near*(1-hair)),0,1)
def nblur(a,m,s):return bl(a*m,s)/np.maximum(bl(m,s),1e-3)
sk=np.clip(poly(FACE,3)*(1-cv2.dilate(hair,np.ones((71,71))))*(1-ell(505,690,130,125,5)),0,1)
fine=L-bl(L,3.5);low=nblur(L,sk,42);mid=bl(L,3.5)-low;L2=low*.74+.26*57-1.2+.44*mid+.75*fine*(1-.8*near)
a2=nblur(lab[...,1],sk,60)*.66+3.3;b2=nblur(lab[...,2],sk,60)*.70+8.2
lab2=lab.copy();lab2[...,0]=L*(1-w)+L2*w;lab2[...,1]=lab[...,1]*(1-w)+(a2+.25*(lab[...,1]-bl(lab[...,1],8)))*w;lab2[...,2]=lab[...,2]*(1-w)+(b2+.25*(lab[...,2]-bl(lab[...,2],8)))*w
# bags under the eyes a little lighter
lab2[...,0]+=2.5*ell(150,625,70,20,12)*(1-ell(148,563,60,34,5))
ear=ell(505,690,118,125,10)[...,None]*np.float32([0,1,1]);lab2+=ear*np.float32([0,-5.5,1.5])
out=cv2.cvtColor(lab2,cv2.COLOR_Lab2BGR)*255
# --- short dark stubble
bd=poly(BEARD,11)*(1-ell(0,797,92,30,6))
g=np.zeros((N,N),np.uint8);ys,xs=np.where(bd>.05);k=rng.choice(len(ys),46000)
for y,x in zip(ys[k],xs[k]):
    if rng.random()>bd[y,x]:continue
    an=np.pi/2+rng.normal(0,.5)+(x/S-1000)/1000*.6;l=rng.uniform(2.5,6);cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(an)*l)*16),int((y+np.sin(an)*l)*16)),int(rng.uniform(90,230)),1,cv2.LINE_AA,4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.6)
out*=(1-bd[...,None]*np.float32([.36,.39,.43]));out=out*(1-(g*.74)[...,None])+np.float32([16,18,22])*(g*.74)[...,None]
# --- eyebrows, brown and fuller
g=np.zeros((N,N),np.uint8)
for s in(1,-1):
    for i in range(560):
        t=rng.random();x=36+t*180;c=512-17*np.sin(min(1,t/.62)*np.pi/2)+(max(0,t-.62)/.38)**1.5*13;h=(10.5*(1-t**2.2)+2)*min(1,.3+t*3.6)
        y=c+rng.uniform(-h,h);an=(-1.0+t*1.15)+rng.normal(0,.16)-(y-c)/h*.35;l=rng.uniform(11,21)*(1-.35*t)
        p=[(1000+s*x)*S,y*S];q=[p[0]+s*np.cos(an)*l,p[1]+np.sin(an)*l]
        cv2.line(g,tuple(int(v*16)for v in p),tuple(int(v*16)for v in q),int(rng.uniform(120,240)),1,cv2.LINE_AA,4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.7);g=np.clip(g*.80+.22*cv2.GaussianBlur(g,(0,0),6),0,.85)[...,None]
out=out*(1-g)+np.float32([15,17,21])*g
# --- buzz cut: a few millimetres of black hair, skin showing through a little, faded at the sides and nape
here=os.path.dirname(os.path.abspath(__file__));pos=np.load(here+'/pos.npy');bad=~np.isfinite(pos[...,0])
# beyond the edge of the skin the nearest skin goes on, or the seam at the back shows as a line
_,lb=cv2.distanceTransformWithLabels(bad.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ok=np.where(~bad);at=np.zeros((lb.max()+1,2),int);at[lb[ok]]=np.stack(ok,1)
raw=pos;pos=pos[at[lb][...,0],at[lb][...,1]];Y=pos[...,1];Z=pos[...,2]
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
fade=.42+.58*ss(Y,1.655,1.742);fade=np.maximum(fade,ss(Z,.055,.080)*(Y>1.72))
edge=cv2.GaussianBlur(cv2.erode(hair,np.ones((5,5))),(0,0),4.5)
# the skin under the old grey hair is taken from the forehead
under=np.float32(cv2.cvtColor(np.float32([[[50,10,14]]]),cv2.COLOR_Lab2BGR)[0,0]*255)
hz=np.clip(cv2.GaussianBlur(cv2.dilate(hair,np.ones((13,13))),(0,0),6),0,1)[...,None];out=out*(1-hz)+under*hz
g=np.zeros((N,N),np.uint8);ys,xs=np.where(cv2.dilate(hair,np.ones((9,9)))>.5);k=rng.choice(len(ys),230000)
m=np.nan_to_num(pos);
for y,x in zip(ys[k],xs[k]):
    if rng.random()>edge[y,x]*(.35+.65*fade[y,x])+.03:continue
    an=np.pi/2+(1.1 if x>N/2 else -1.1)*(x!=0)*.5+rng.normal(0,.5);l=rng.uniform(3,7);cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(an)*l)*16),int((y+np.sin(an)*l)*16)),int(rng.uniform(110,255)),1,cv2.LINE_AA,4)
g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.55);tone=np.clip(edge*fade*.75+g*.50*(.5+.5*fade),0,.95)[...,None]
out=out*(1-tone)+np.float32([19,20,23])*tone;hairfuzz=g*edge
# --- brown eyes
yy,xx=np.mgrid[0:N,0:N];rr=np.hypot(xx-540,yy-1910);ir=np.clip((36-rr)/4,0,1)[...,None];gl=im.mean(2,keepdims=True)
orig=orig*(1-ir)+ir*np.where(gl>175,orig,gl*np.float32([.26,.46,.80])*.95)
# --- tattoos, laid round the neck like a sleeve
t=cv2.imread(here+'/tattoo.png',-1).astype(np.float32);t=cv2.GaussianBlur(np.dstack([t[...,:3]*t[...,3:]/255,t[...,3:]]),(0,0),1.1)
X=np.nan_to_num(pos[...,0]);u=np.arctan2(X,Z-.004)*62;v=(1.65-np.nan_to_num(pos[...,1]))*1000
tt=cv2.remap(t,np.float32((u+195)*8),np.float32(v*8),cv2.INTER_LINEAR,borderValue=(0,0,0,0))
skin=(Y<1.635)&(cv2.distanceTransform(bad.astype(np.uint8),cv2.DIST_L2,5)<14);skin[:760]=False;skin=skin.astype(np.float32)*(1-hair)*(1-np.clip(bd*3,0,1))*(1-ell(505,690,104,108,3))
front=(np.abs(xx/S-1000)<440)&(Y>1.557);skin[front]=0;skin=cv2.GaussianBlur(skin,(0,0),1)[...,None]
al=tt[...,3:]/255*skin;ink=tt[...,:3]/np.maximum(tt[...,3:]/255,1e-3)
old=.80;out=out*(1-al*old)+(ink*.9+np.float32([14,16,12]))*al*old   # ink sits in the skin, a little softened
# copy the texture border: above the scalp outline the photo is streaked, tint it too
isl=np.ones((N,N),np.float32);isl[1440:]=0;isl[1200:,:300]=0;isl=isl[...,None];out=out*isl+orig*(1-isl)
cv2.imwrite(B+'/napoli_head.jpg',np.clip(out,0,255).astype(np.uint8),[1,90])
# --- relief: folds flattened, pores kept
f=np.clip(poly(FACE,16)*(1-.85*np.clip(keep-ell(148,498,118,30,8),0,1))*(1-hair),0,1)[...,None]
n0=np.float32([255,128,128]);d=nm-n0;fi=d-bl(d,4);lo=bl(d,45);md=bl(d,4)-lo
f=f*isl;r=n0+d*(1-f)+(fi*.8+md*.48+lo*.55)*f;hn=hairfuzz-cv2.GaussianBlur(hairfuzz,(0,0),3);hh=hair[...,None];r=r*(1-hh)+(n0+lo*.8)*hh;r[...,2]+=cv2.Sobel(hn,cv2.CV_32F,1,0)*16*hair;r[...,1]+=cv2.Sobel(hn,cv2.CV_32F,0,1)*16*hair
cv2.imwrite(B+'/napoli_head_n.jpg',cv2.resize(np.clip(r,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[1,90])
