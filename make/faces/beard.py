# Short beard for the barista. python3 beard.py IN_TEX_DIR OUT_TEX_DIR [strength 0..1, default 1]
# Paints on barista_head.jpg and barista_head_n.jpg, any version of them. Always start from pictures WITHOUT the beard.
import sys,cv2,numpy as np
A,B=sys.argv[1:3];K=float(sys.argv[3]) if len(sys.argv)>3 else 1.;N=2048;S=N/1932;CX=965.5;rng=np.random.default_rng(7)
im=cv2.imread(A+'/barista_head.jpg');nm=cv2.imread(A+'/barista_head_n.jpg');assert im is not None and nm is not None
q=im.shape[0];im=cv2.resize(im,(N,N)).astype(np.float32) if q!=N else im.astype(np.float32);nq=nm.shape[0]
def poly(pts,f):  # points on one half: distance from the middle of the face, height; mirrored
    m=np.zeros((N,N),np.uint8)
    for s in(1,-1):cv2.fillPoly(m,[np.int32([[(CX+s*x)*S,y*S]for x,y in pts])],255)
    return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),f*S)
# sideburn, cheek line, moustache; then back under the jaw to a neck line just below it
BEARD=[(0,712),(50,712),(92,726),(122,762),(150,806),(215,822),(290,790),(345,735),(376,668),(392,628),(408,632),(409,700),(419,790),(420,868),(380,930),(290,975),(170,1003),(0,1012)]
LIPS=[(0,741),(28,739),(62,750),(108,772),(106,786),(66,806),(30,815),(0,816)]
SIDE=[(24,824),(62,817),(76,838),(52,862),(26,850)]          # the barer spots beside the tuft under the lip
FULL=[(0,722),(60,722),(112,745),(150,812),(240,850),(340,800),(400,700),(425,800),(405,880),(300,945),(0,975)]
m=poly(BEARD,11)*(1-poly(LIPS,3.2));full=poly(FULL,24)
dens=m*(.55+.45*full)*(1-.55*poly(SIDE,9))*(1-.35*poly([(0,700),(9,700),(9,742),(0,742)],4))
patch=cv2.resize(rng.random((40,40),np.float32),(N,N),interpolation=cv2.INTER_CUBIC);dens=np.clip(dens*(.84+.3*patch),0,1)
def hairs(n,l0,l1,v0,v1,seed):
    r=np.random.default_rng(seed);g=np.zeros((N,N),np.uint8);ys,xs=np.where(dens>.04);k=r.choice(len(ys),n)
    for y,x in zip(ys[k],xs[k]):
        if r.random()>dens[y,x]:continue
        X=x/S-CX;Y=y/S;side=np.sign(X);a=abs(X)
        # moustache falls outwards, cheeks fall down and a little back, chin straight down
        lean=(.95*min(1,a/45) if Y<765 and a<125 else .30*min(1,a/200))
        an=np.pi/2-side*lean+r.normal(0,.27);l=r.uniform(l0,l1)*(.6+.4*dens[y,x]);bend=side*r.normal(.10,.2)
        p=np.array([x,y],float);pts=[p.copy()]
        for i in range(3):p=p+np.array([np.cos(an),np.sin(an)])*l/3;pts.append(p.copy());an-=bend/2
        cv2.polylines(g,[np.int32(np.array(pts)*16)],False,int(r.uniform(v0,v1)),1,cv2.LINE_AA,4)
    return cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.55)
dark=hairs(40000,4.5,9.5,80,230,1);light=hairs(7000,4,8,60,170,2)
D=(dens*K)[...,None]
out=im*(1-D*np.float32([.30,.36,.42]))                                        # shadow of the hair on the skin
g=np.clip(dark*.76*K,0,1)[...,None];out=out*(1-g)+np.float32([17,21,27])*g      # the dark brown of his hair (BGR)
g=np.clip(light*.45*K,0,1)[...,None];out=out*(1-g)+np.float32([52,68,88])*g     # a few lighter brown ones
out=np.clip(out,0,255).astype(np.uint8);out=out if q==N else cv2.resize(out,(q,q),interpolation=cv2.INTER_AREA)
cv2.imwrite(B+'/barista_head.jpg',out,[1,90])
# relief: each hair stands up a little
h=cv2.resize(cv2.GaussianBlur(dark+.6*light,(0,0),.7),(nq,nq),interpolation=cv2.INTER_AREA)
gx=cv2.Sobel(h,cv2.CV_32F,1,0)*16*K;gy=cv2.Sobel(h,cv2.CV_32F,0,1)*16*K
n=nm.astype(np.float32);n[...,2]-=np.clip(gx,-45,45);n[...,1]+=np.clip(gy,-45,45)
cv2.imwrite(B+'/barista_head_n.jpg',np.clip(n,0,255).astype(np.uint8),[1,90])
