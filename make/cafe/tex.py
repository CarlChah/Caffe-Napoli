"""Paints the surfaces of the café and the square. python3 tex.py <old sea.jpg> <out folder>. All tiles repeat without a seam."""
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
rg=np.random.default_rng(5);SEA,OUT=sys.argv[1:3]
def noise(h,w,beta=2.,fx=1.,fy=1.,lo=0,hi=1e9):
    y=np.fft.fftfreq(h)[:,None]*h;x=np.fft.rfftfreq(w)[None]*w;r=np.hypot(x*fx,y*fy);r[0,0]=1
    a=r**(-beta/2)*((r>=lo)&(r<=hi));a[0,0]=0
    n=np.fft.irfft2(np.fft.rfft2(rg.standard_normal((h,w)))*a,s=(h,w));return (n/n.std()).astype(np.float32)
def save(a,n,q=88):
    a=np.clip(a*255 if a.dtype!=np.uint8 else a,0,255).astype(np.uint8);Image.fromarray(a).save(f'{OUT}/{n}',quality=q)
def normal(h,k,n,q=88):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(dx*dx+dy*dy+1)
    save(np.stack([-dx/l*.5+.5,dy/l*.5+.5,1/l*.5+.5],-1),n,q)
def rgb(*c):return np.array(c,np.float32)/255
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- floor: 4x4 glazed stoneware tiles, worn grout
N=1024;s=N//4;yy,xx=np.mgrid[0:N,0:N].astype(np.float32);u=xx%s;v=yy%s;e=np.minimum(np.minimum(u,s-1-u),np.minimum(v,s-1-v))+noise(N,N,1.6,lo=30)*.35
g=sm(1.5,3.3,e);bev=sm(2,9,e);tid=(xx//s+4*(yy//s)).astype(int);t0=rg.standard_normal(16)[tid]
cl=noise(N,N,2.4,lo=2);fine=noise(N,N,.8,lo=40);vein=np.exp(-np.abs(noise(N,N,3,lo=3))*14)
c=rgb(224,218,207)*(1+(.022*t0+.026*cl+.012*fine)[...,None])-vein[...,None]*rgb(16,17,18)*.6
gr=rgb(150,142,131)*(1+(.10*noise(N,N,1.5,lo=4)+.05*fine)[...,None]);c=gr*(1-g[...,None])+c*g[...,None]
c*=(1-.10*(1-sm(3,26,e)))[...,None];save(c,'floor.jpg')
r=.30+.035*cl+.02*t0+.05*np.clip(noise(N,N,2.2,lo=3),0,3)*.6;r=r*g+.85*(1-g);save(np.repeat(r[...,None],3,2),'floor_r.jpg',80)
normal(bev*3+.10*noise(N,N,2,lo=8),.55,'floor_n.jpg',85)
# ---- plaster, painted with a roller, and the mottled big wall tiles
p=noise(1024,1024,1.7,lo=6,hi=260);q=noise(1024,1024,2.6,lo=1,hi=20)
save(np.repeat((.968+.007*p+.006*q)[...,None],3,2)*np.array([1,.995,.985]),'plaster.jpg',86)
normal(nd.gaussian_filter(noise(1024,1024,.9,lo=30,hi=210),1.2,mode='wrap'),.16,'plaster_n.jpg',82)
# ---- brushed steel: streaks along x, with cloudy wipe marks
b=noise(1024,1024,.5,fx=.012*64,fy=1.);b=nd.gaussian_filter1d(noise(1024,1024,.25),70,axis=1,mode='wrap');b/=b.std();w=noise(1024,1024,2.8,lo=1,hi=24)
scr=Image.new('L',(1024,1024));d=ImageDraw.Draw(scr)
for i in range(260):
    x,y=rg.random(2)*1024;a=rg.normal(0,.5);l=rg.random()*120+10;d.line([x,y,x+np.cos(a)*l,y+np.sin(a)*l],fill=int(rg.integers(30,130)),width=1)
sc=np.asarray(scr,np.float32)/255
save(np.repeat((.62+.075*b+.07*w+sc*.25)[...,None],3,2),'steel.jpg',86)
# ---- handled chrome and gloss: faint smears and dried drops
w=np.clip(noise(1024,1024,2.4,fx=.6,lo=2,hi=60),0,4)*.030+np.clip(noise(1024,1024,1.6,lo=20),0,4)*.016
im=Image.new('L',(1024,1024));d=ImageDraw.Draw(im)
for i in range(420):
    x,y=rg.random(2)*1024;R=rg.random()**3*8+1;d.ellipse([x-R,y-R,x+R,y+R],outline=int(rg.integers(60,170)))
save(np.repeat((.30+w+np.asarray(im,np.float32)/255*.22)[...,None],3,2),'smudge.jpg',84)
# ---- counter: pale grey quartz, nearly plain, with wipe marks, scratches and one dried ring in the gloss only
sp=noise(1024,1024,.25,lo=60);c=rgb(222,220,220)*(1+(.012*sp+.010*noise(1024,1024,2,lo=2))[...,None])
m=rg.random((1024,1024))>.9965;c[m]*=.90;m=rg.random((1024,1024))>.9975;c[m]*=1.05;save(np.clip(c,0,1),'quartz.jpg',88)
im=Image.new('L',(2048,2048));d=ImageDraw.Draw(im)
for i in range(330):
    x,y=rg.random(2)*2048;a=rg.random()*6.3;l=rg.random()**2*260+20;d.line([x,y,x+np.cos(a)*l,y+np.sin(a)*l],fill=int(rg.integers(25,90)),width=2)
for x,y,R in[(420,700,120),(1500,300,115),(1100,1600,150),(300,1700,118)]:
    for k in range(70):
        a=k/70*6.28+rg.random()*.05
        if rg.random()<.62:d.arc([x-R,y-R,x+R,y+R],np.degrees(a),np.degrees(a)+4,fill=int(rg.integers(60,150)),width=int(rg.integers(2,6)))
sc=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255
wipe=np.clip(noise(1024,1024,2.6,fx=.45,lo=2,hi=40),-2,3)
save(np.repeat((.52+.06*wipe+.03*sp+sc*.45)[...,None],3,2),'quartz_r.jpg',84)
# ---- beech stained walnut: long grain along x with pores
h,w=512,1024;y=np.mgrid[0:h,0:w][0]/h;ph=noise(h,w,3,fx=6,fy=1.,lo=1,hi=40)*.35;ring=.5+.5*np.sin((y*9+ph)*6.283)
gr=nd.gaussian_filter1d(noise(h,w,.3),46,axis=1,mode='wrap');gr/=gr.std();po=nd.gaussian_filter1d((rg.random((h,w))>.994).astype(np.float32),9,axis=1,mode='wrap')*9
c=rgb(196,142,92)*(1-.15*ring[...,None]**2)*(1+.07*gr[...,None])-np.clip(po,0,1)[...,None]*rgb(70,52,38)*.8+noise(h,w,2.4,lo=1,hi=8)[...,None]*.02;save(c,'wood.jpg')
# ---- the paving of Naples: big slabs of Vesuvius lava, chiselled, edges rounded by centuries
N=1024;H=np.zeros((N,N),np.float32);C=np.zeros((N,N,3),np.float32);rows=6;y0=0;hs=[170,171,171,170,171,171]
warp=noise(N,N,2.2,lo=3,hi=40)*2.2;D=np.full((N,N),1e9,np.float32);T=np.zeros((N,N),np.float32)
for i,hh in enumerate(hs):
    cuts=np.sort((np.arange(4)*256+rg.integers(-46,46,4)+(i%2)*128)%N)
    for j in range(4):
        a=cuts[j];wd=(cuts[(j+1)%4]-a)%N;uu=(xx+warp-a)%N;vv=(yy+warp-y0)%N;ins=(uu<wd)&(vv<hh)
        e=np.minimum(np.minimum(uu,wd-uu),np.minimum(vv,hh-vv));D=np.where(ins,e,D);T=np.where(ins,rg.standard_normal(),T)
    y0+=hh
D[D>1e8]=0;ed=sm(1.5,8.5,D);chis=noise(N,N,1.2,fx=.7,lo=22,hi=200);cl=noise(N,N,2.2,lo=3)
c=rgb(126,122,118)*(1+(.10*T+.055*chis+.07*cl)[...,None]);c=c*(.50+.50*ed[...,None]);
wear=sm(.4,1.8,noise(N,N,2.4,lo=2,hi=30));c=c*(1+.10*wear[...,None]);save(c,'paving.jpg')
normal(ed*4+.42*chis+.5*cl,.42,'paving_n.jpg',84)
# ---- yellow tuff: soft volcanic stone in blocks
c0=noise(N,N,1.9,lo=3);pit=sm(1.1,2.2,noise(N,N,1.3,lo=18,hi=160));by=yy%256;bx=(xx+128*((yy//256)%2))%512;e=np.minimum(np.minimum(by,255-by),np.minimum(bx,511-bx))+noise(N,N,1.8,lo=6)*2.2;jn=sm(3,10,e)
bt=rg.standard_normal(16)[((xx+128*((yy//256)%2))//512%2+2*(yy//256)).astype(int)]
c=rgb(206,176,122)*(1+(.055*c0+.05*bt)[...,None]);c=c*(1-.40*pit[...,None]);c=c*jn[...,None]+rgb(168,154,128)*(1-jn[...,None]);save(c,'tufa.jpg',86)
normal(jn*4-pit*3+c0*.7,.38,'tufa_n.jpg',82)
# ---- trunk of a palm: rings of old leaf bases
h,w=512,256;y,x=np.mgrid[0:h,0:w].astype(np.float32);z=noise(h,w,2,lo=2);k=((y+7*np.sin(x/w*6.283*3)+3*z)%32)/32
c=rgb(142,118,92)*(1+.10*z[...,None])*(.50+.55*sm(0,.35,k)[...,None]*(1-.25*k[...,None]));f=nd.gaussian_filter1d(noise(h,w,.2),7,axis=0,mode='wrap');c*=1+.09*f[...,None]/f.std();save(c,'bark.jpg')
# ---- one palm frond: a rib with some seventy pairs of narrow leaflets
W,HH=512,1024;S=2;im=Image.new('RGBA',(W*S,HH*S),(66,96,40,0));d=ImageDraw.Draw(im);cx=W*S/2
for i in range(74):
    t=i/73;y=HH*S*(.97-.93*t);L=W*S*.47*np.sin(np.pi*min(1,.13+t*.86))**.7
    for sd in(-1,1):
        a=np.radians(28+30*t+rg.normal(0,3));l=L*(1+rg.normal(0,.05))
        px,py=cx,y;P=[];m=7
        for k in range(m+1):
            q=k/m;P.append((cx+sd*l*np.cos(a)*q,y-l*np.sin(a)*q+l*.16*q*q))
        wd=8.5*S*(1-.35*t);nx,ny=np.sin(a),np.cos(a)*sd
        prof=[np.sin(np.pi*min(1,.18+.82*k/m))*wd/2+.5 for k in range(m+1)]
        A=[(p[0]+nx*sd*r_,p[1]+abs(ny)*r_) for p,r_ in zip(P,prof)];B=[(p[0]-nx*sd*r_,p[1]-abs(ny)*r_) for p,r_ in zip(P,prof)]
        g=rg.normal(1,.12);br=.72 if sd<0 else 1.
        col=np.array([92,122,52])*g*br;d.polygon(A+B[::-1],fill=(*np.clip(col,0,255).astype(int),255));d.line(P,fill=(*np.clip(col*1.35,0,255).astype(int),255),width=S)
d.line([(cx,HH*S*.999),(cx,HH*S*.04)],fill=(158,150,92,255),width=5*S)
im=im.resize((W,HH),Image.LANCZOS);a=np.asarray(im).copy();bg=a[...,3]<20;a[bg,:3]=(74,100,44);Image.fromarray(a).save(f'{OUT}/frond.webp',quality=84,alpha_quality=90)
# ---- the bay: the sky and mountains of the old picture kept, a clean left edge, the coast under Vesuvius, and real water
o=np.asarray(Image.open(SEA).convert('RGB'),np.float32)/255;h,w=o.shape[:2];hz=747
sky=o[:hz].copy()
# the bit of wall and fence at the left is painted out with sky from its right, mirrored
x1=150;f=np.clip((x1+70-np.arange(x1+70))/90,0,1)[None,:,None];f=f*f*(3-2*f);src=sky[330:,1010:1010+x1+70].copy();sky[330:,:x1+70]=sky[330:,:x1+70]*(1-f)+src*f
# haze towards the horizon and the low coast with its towns
yy=np.arange(hz)[:,None,None];hzc=np.array([.66,.73,.83],np.float32);k=np.clip((yy-560)/(hz-560),0,1)**2*.42;sky=sky*(1-k)+hzc*k
xs=np.arange(w);land=np.zeros(w,np.float32)
for c0,wd,hh in[(450,560,13),(980,420,7),(1750,560,12),(160,260,6)]:land=np.maximum(land,hh*np.exp(-((xs-c0)/wd*1.6)**4))
j=nd.gaussian_filter1d(rg.standard_normal(w),3)*5+nd.gaussian_filter1d(rg.standard_normal(w),22)*12;land=np.where(land>1,np.clip(land+j*.35,2.5,99),0)
for y in range(hz-26,hz):
    m=(hz-y)<=land;q=(hz-y)/26;col=np.array([.40,.50,.62])*(1-.1*q)+.0;sky[y,m]=sky[y,m]*.25+col*.75
for i in range(1500):
    x=int(rg.integers(4,w-6))
    if land[x]<5:continue
    y=hz-1-int(rg.random()**1.6*min(land[x]*1.15,17));ww=int(rg.integers(1,4));hh=int(rg.integers(1,3));col=np.array([.80,.80,.80])*rg.uniform(.78,1.06)*np.array([1,rg.uniform(.93,1),rg.uniform(.86,1)]);sky[y-hh:y,x:x+ww]=sky[y-hh:y,x:x+ww]*.42+col*.58
n=h-hz;Y,X=np.mgrid[0:n,0:w].astype(np.float32);dist=1/(Y/n*.985+.015);dep=Y/n
big=noise(2048,2048,1.5,fx=3.4,lo=14,hi=900);small=noise(2048,2048,1.0,fx=2.6,lo=60)
sx=((X-w/2)*dist*.55*.9);sy=(dist*300);ix=lambda q,m:(q*m).astype(np.int64)%2048
wv=big[ix(sy,1.),ix(sx,1.)]*.6+small[ix(sy,2.3),ix(sx,2.1)]*.5;wv=nd.gaussian_filter(wv,(.6,1.0))*np.clip(.35+dep*1.5,0,1)
swell=noise(n,w,2.4,fx=9,lo=2,hi=90)
far=np.array([.36,.50,.66]);mid=np.array([.115,.265,.44]);nearc=np.array([.055,.175,.31]);t=dep[...,None]**.42;c=far*(1-t)+mid*t;c=c*(1-dep[...,None])+nearc*dep[...,None]
c=c*(1+.20*wv[...,None]+.07*swell[...,None]);glx=np.exp(-((X-w*.60)/(w*.20))**2);gl=np.clip(wv*glx-.95,0,1.4)*.55+np.clip(wv-1.55,0,1)*.35;c=c+gl[...,None]*np.array([1,.98,.92])
out=np.concatenate([sky,np.clip(c,0,1)]);
for bx,by,sz in[(735,hz+3,13),(1180,hz+2,9),(1410,hz+5,16)]:
    im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8));d=ImageDraw.Draw(im);d.polygon([(bx,by),(bx,by-sz),(bx+sz*.45,by)],fill=(244,244,240));d.polygon([(bx-1,by),(bx-1,by-sz*.8),(bx-sz*.3,by)],fill=(226,228,230));d.line([(bx-sz*.4,by+1),(bx+sz*.5,by+1)],fill=(70,76,86));out=np.asarray(im,np.float32)/255
save(out,'sea.jpg',90)
# ---- crust: baked butter dough, darker where it stands up, in fine leaves across
h=512;z=noise(h,h,1.8,fx=.5,fy=2.4,lo=2);z2=noise(h,h,1.2,lo=20);lf=np.abs(nd.gaussian_filter1d(noise(h,h,.6,fx=.35,fy=3.,lo=6),3,axis=0,mode='wrap'));lf/=lf.std()
c=np.ones((h,h,3),np.float32)*(.93+.05*z[...,None]+.035*z2[...,None]-.012*lf[...,None]);c*=np.stack([np.ones((h,h)),.97-.05*np.clip(-z,0,2),.93-.10*np.clip(-z,0,2)],-1);save(c,'crust.jpg')
normal(z*.9+z2*.8+lf*.22,.42,'crust_n.jpg',84)
