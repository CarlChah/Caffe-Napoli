# Pictures of the family on the scooter: python3 tex.py ROCKETBOX_PICTURES OUT_TEX_DIR
import cv2,glob,sys,numpy as np
S,OUT=sys.argv[1:3];N=1024;K=N/1000
src=dict(dad='male-adult-08',mum='female-adult-05',girl='female-child-01',boy='male-child-01',boy2='male-child-02')
rd=lambda n,p:cv2.resize(cv2.imread(glob.glob(f'{S}/{src[n]}/*{p}*')[0]),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)
lab=lambda a:cv2.cvtColor(np.clip(a/255,0,1).astype(np.float32),cv2.COLOR_BGR2Lab);bgr=lambda a:np.clip(cv2.cvtColor(a.astype(np.float32),cv2.COLOR_Lab2BGR)*255,0,255)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def poly(P,f=0):
    m=np.zeros((N,N),np.uint8)
    for p in P:cv2.fillPoly(m,[np.int32([[x*K,y*K] for x,y in p])],255)
    m=m.astype(np.float32)/255;return bl(m,f) if f else m
mir=lambda p:[(1000-x,y) for x,y in p]
def ell(x,y,a,b,f,sides=(1,-1)):
    m=np.zeros((N,N),np.float32)
    for s in sides:cv2.ellipse(m,(int((500+s*x)*K),int(y*K)),(int(a*K),int(b*K)),0,0,360,1,-1)
    return bl(m,f)
d=[(500,0),(500,108),(455,143),(430,143),(370,136),(330,138),(325,200),(320,290),(315,372),(290,382),(285,330),(270,298),(235,296),(190,308),(165,370),(160,415),(100,470),(0,490),(0,0)]
HAIR=dict(dad=[d,mir(d)],
 mum=[[(500,0),(500,108),(370,130),(340,200),(300,310),(285,360),(262,345),(248,380),(255,425),(285,480),(370,530),(330,548),(200,560),(100,530),(0,480),(0,0)],[(500,0),(500,108),(560,130),(610,170),(650,240),(690,340),(720,440),(705,490),(710,540),(790,565),(880,560),(900,520),(1000,500),(1000,0)]],
 girl=[[(500,0),(500,122),(440,178),(370,240),(310,312),(280,332),(265,308),(220,306),(200,330),(150,390),(80,410),(0,420),(0,0)],[(500,0),(500,122),(520,130),(590,190),(640,220),(680,290),(700,322),(735,306),(780,306),(800,340),(850,390),(920,420),(1000,420),(1000,0)]],
 boy=[[(500,0),(500,165),(440,185),(380,178),(365,200),(340,290),(320,340),(300,340),(290,312),(260,302),(215,315),(200,370),(195,440),(110,475),(0,480),(0,0)],[(500,0),(500,165),(560,200),(620,205),(645,260),(680,330),(695,335),(700,300),(740,302),(790,315),(800,400),(810,450),(900,470),(1000,485),(1000,0)]])
HAIR['boy2']=[[(500,0),(500,175),(440,200),(385,205),(362,235),(340,290),(320,340),(300,340),(290,312),(260,302),(215,315),(200,370),(195,440),(110,475),(0,480),(0,0)],mir([(500,0),(500,175),(440,200),(385,205),(362,235),(340,290),(320,340),(300,340),(290,312),(260,302),(215,315),(200,370),(195,440),(110,475),(0,480),(0,0)])]
SKIN=dict(dad=(56,17.5,24),mum=(66,15,22),girl=(65,16,23.5),boy=(63,16.5,24),boy2=(63,16.5,24.5))   # sun on all of them
rng=np.random.default_rng(3)
grain=lambda s:(lambda r:r/r.std())(bl(rng.normal(size=(N,N)).astype(np.float32),s))
def strokes(m,n,ang,ln,lo=90,hi=220):
    g=np.zeros((N,N),np.uint8);ys,xs=np.where(m>.05);k=rng.choice(len(ys),n*2);c=0
    for i in k:
        if rng.random()>m[ys[i],xs[i]]:continue
        x,y=xs[i],ys[i];a=ang(x/K,y/K)+rng.normal(0,.25);l=rng.uniform(.6,1.2)*ln*K
        cv2.line(g,(int(x*16),int(y*16)),(int((x+np.cos(a)*l)*16),int((y+np.sin(a)*l)*16)),int(rng.uniform(lo,hi)),1,cv2.LINE_AA,4);c+=1
        if c>=n:break
    return bl(g.astype(np.float32)/255,.45)[...,None]
def skin(im,k,ref):   # the photographed skin moved to a southern tone
    det=dict(dad=1.0,mum=.82).get(k,.78);l=lab(im);m=np.median(l[ref].reshape(-1,3),0);o=l.copy();o[...,0]=SKIN[k][0]+(l[...,0]-m[0])*det;o[...,1:]=np.float32(SKIN[k][1:])+(l[...,1:]-m[1:])*.85;return o
def nrm(n,p,size,name):cv2.imwrite(f'{OUT}/{name}_{"head" if "head" in p else "body"}_n.jpg',cv2.resize(rd(n,p),(size,size),interpolation=cv2.INTER_AREA),[1,90])
box=lambda x0,y0,x1,y1:(slice(int(y0*K),int(y1*K)),slice(int(x0*K),int(x1*K)))
for k in src:
    A=rd(k,'head_color');own=A
    if k=='boy2':A=rd('girl','head_color');A=cv2.warpAffine(A,np.float32([[1,0,0],[0,1,4*K]]),(N,N),borderMode=cv2.BORDER_REPLICATE)
    L=skin(A,k,box(400,430,600,470) if k!='dad' else box(420,170,580,215))
    if k=='boy2':   # his own ears and neck, brought to the same tone
        o=lab(own);lo=np.stack([bl(o[...,i],30) for i in range(3)],-1);q=np.float32(SKIN[k])+(o-lo)*np.float32([1.3,.6,.6])+(lo-lo[box(300,600,700,640)].mean((0,1)))*.35
        w=poly([[(190,285),(300,285),(300,440),(190,440)],mir([(190,285),(300,285),(300,440),(190,440)])],9)[...,None];w=np.maximum(w,poly([[(0,520),(1000,520),(1000,800),(0,800)]],14)[...,None]);L=L*(1-w)+q*w
    # blood under the skin: nose, cheeks, ears; darker round the eyes
    L[...,1]+=2.4*ell(0,350,34,26,14)+2.6*ell(125,350,48,38,20)+3*ell(265,350,45,70,12);L[...,0]-=2.2*ell(125,345,50,40,22)+(3 if k=='dad' else 1)*ell(68,282,46,24,8);L[...,0]+=.8*grain(1.0)+.7*grain(7);L[...,1]+=.6*grain(12)
    if k in('girl','boy2'):   # freckles
        fr=np.zeros((N,N),np.float32)
        for _ in range(150):
            x=500+rng.normal(0,75);y=335+rng.normal(0,20)
            if abs(x-500)>8:cv2.circle(fr,(int(x*K*16),int(y*K*16)),int(rng.uniform(1,1.9)*16),float(rng.uniform(.3,1)),-1,cv2.LINE_AA,4)
        fr=bl(fr,.6);L[...,0]-=5*fr;L[...,1]+=2*fr
    if k=='dad':
        b=poly([[(500,352),(458,354),(430,374),(405,418),(345,412),(318,345),(296,375),(300,440),(350,490),(430,512),(500,515)],mir([(500,352),(458,354),(430,374),(405,418),(345,412),(318,345),(296,375),(300,440),(350,490),(430,512),(500,515)])],16)*(1-ell(0,405,50,14,4,(1,)))
        L[...,0]-=7*b;L[...,1]-=2.5*b;L[...,2]-=5*b
    if k in('mum','girl'):L[...,1]+=(5 if k=='mum' else 2)*ell(0,404,46,14,4,(1,))
    out=bgr(L)
    if k=='dad':g=strokes(b,12000,lambda x,y:1.57+(x-500)/500*.6,3.2)*.62;out=out*(1-g)+np.float32([24,28,36])*g
    # eyebrows, hair by hair
    t0=dict(dad=(.72,.95),mum=(.42,.6),girl=(.36,.42),boy=(.45,.55),boy2=(.42,.5))[k];yb=dict(dad=248,mum=247,girl=246,boy=248,boy2=252)[k];br=np.zeros((N,N),np.float32)
    for s in(1,-1):
        p=[(500+s*(28+u*88),yb+4-15*np.sin(min(1,u/.62)*1.57)+max(0,u-.62)**1.4*42) for u in np.linspace(0,1,14)]
        for a,b2,u in zip(p,p[1:],np.linspace(0,1,13)):cv2.line(br,(int(a[0]*K),int(a[1]*K)),(int(b2[0]*K),int(b2[1]*K)),1,max(2,int((11*(1-u**2)+4)*t0[0]*K)),cv2.LINE_AA)
    br=bl(br,1.6);g=strokes(br,int(900*t0[0]),lambda x,y:(-.75 if x>500 else -2.39)+(abs(x-500)-28)/88*(1.1 if x>500 else -1.1),9)*t0[1];g=np.clip(g+br[...,None]*.22*t0[1],0,.92);hb=np.float32([24,30,40]);out=out*(1-g)+hb*g
    # hair: the photographed strands in a dark southern brown
    hc=HAIR[k];hm=poly(hc,3);H=rd('boy' if k=='boy2' else k,'head_color');lum=H@np.float32([.114,.587,.299])
    if k=='girl':hm=np.maximum(hm,poly([[(545,690),(700,655),(840,640),(1000,610),(1000,1000),(545,1000)]],0));pink=np.clip((lab(H)[...,1]-lab(H)[...,2]*.55-2)/4,0,1);pink=bl(pink,1.5);hm*=1-pink*poly([[(545,690),(700,655),(840,640),(1000,610),(1000,1000),(545,1000)],[(0,150),(75,150),(75,260),(0,260)],mir([(0,150),(75,150),(75,260),(0,260)])],2)
    d0=lum-bl(lum,14);d0/=np.sqrt(bl(d0*d0,26)+9);t=np.clip(.40+.22*d0,0,1.2)[...,None];lo,hi=dict(dad=((10,13,18),(44,56,74)),mum=((9,11,15),(40,50,68)),girl=((16,25,40),(62,92,132)),boy=((10,14,21),(46,62,86)),boy2=((14,21,33),(58,82,114)))[k];hh=np.float32(lo)*(1-t)+np.float32(hi)*t
    if k in('dad','girl'):   # skin shows through where hair is short or thin
        thin=poly([[(0,190),(330,190),(330,500),(0,500)],mir([(0,190),(330,190),(330,500),(0,500)])],30) if k=='dad' else 0*lum;hm*=1-.30*thin*np.clip(.6-d0*.5,0,1)
    h3=hm[...,None];rest=poly([[(0,640),(145,640),(165,800),(350,830),(350,1000),(0,1000)]],0)[...,None];out=out*(1-h3)+hh*h3
    # brown eyes
    I=own.copy();yy,xx=np.mgrid[0:N,0:N].astype(np.float32);r=np.hypot(xx-262.5*K,yy-932*K)/K;li=(I@np.float32([.114,.587,.299]))[...,None]/255;ir=(np.clip((19.5-r)/2,0,1)*np.clip((r-6)/1.5,0,1))[...,None];I=I*(1-ir)+np.clip(np.float32([34,66,112])*(li*1.9+.14),0,255)*ir
    out=out*(1-rest)+I*rest
    cv2.imwrite(f'{OUT}/fam_{k}_head.jpg',np.clip(out,0,255),[1,90]);nrm('girl' if k=='boy2' and 0 else k,'head_normal',1024 if k in('dad','mum') else 512,'fam_'+k)
    # ---- clothes and hands
    B=rd(k,'body_color');l=lab(B)
    hands=dict(dad=None,mum=None,girl=[[(0,0),(170,0),(170,270),(0,270)]],boy=[[(0,830),(235,830),(235,1000),(0,1000)]],boy2=[[(0,230),(310,230),(310,432),(0,432)],[(0,560),(262,560),(262,720),(210,860),(210,1000),(0,1000)]])[k]
    if hands:
        hm=poly(hands+[mir(p) for p in hands],1.5);sk=(l[...,2]>9)&(l[...,1]>4) if k!='boy2' else (l[...,0]>3);sk=bl(((hm>.5)&sk).astype(np.float32),1.2)
        if k=='boy2':sk*=1-bl(((np.abs(l[...,1])<4)&(np.abs(l[...,2])<5)).astype(np.float32),2)
        sel=sk>.8;lo=np.stack([bl(l[...,i],40) for i in range(3)],-1) if k=='boy2' else np.median(l[sel],0);q=np.float32(SKIN[k])*np.float32([.97,1,1])+(l-lo)*np.float32([1.25,.7,.7]);
        if k=='boy2':q+= (lo-np.median(l[sel],0))*.3
        l=l*(1-sk[...,None])+q*sk[...,None]
    else:
        sk=((l[...,1]>8)&(l[...,2]>12)&(l[...,0]>35)).astype(np.float32)*poly([[(0,0),(300,0),(300,1000),(0,1000)],[(700,0),(1000,0),(1000,1000),(700,1000)]])
        if k=='mum':sk*=poly([[(0,0),(1000,0),(1000,285),(0,285)]])
        sk=bl(cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((5,5))),1.2);md=np.median(l[sk>.8],0);q=np.float32(SKIN[k])*np.float32([.97,1,1])+(l-md)*np.float32([1.1,.85,.85]);l=l*(1-sk[...,None])+q*sk[...,None]
    cl=(1-np.clip(sk,0,1))[...,None];tone=dict(dad=(1,1),mum=(.97,.82),girl=(1.02,.74),boy=(.95,.72),boy2=(1.04,.82))[k];l2=l*np.float32([tone[0],tone[1],tone[1]]);
    if k=='girl':mg=np.clip((l[...,1]-30)/20,0,1);l2[...,2]=l2[...,2]*(1-mg)+(l2[...,2]+34)*mg;l2[...,0]+=6*mg   # raspberry instead of magenta
    det=l2[...,0]-bl(l2[...,0],9);l2[...,0]+=.55*det+.5*grain(.8);l=l*(1-cl)+l2*cl
    cv2.imwrite(f'{OUT}/fam_{k}_body.jpg',bgr(l),[1,89]);nrm(k,'body_normal',1024 if k in('dad','mum') else 768,'fam_'+k)
import json;json.dump(HAIR,open(OUT+'/../hairlines.json','w'))
