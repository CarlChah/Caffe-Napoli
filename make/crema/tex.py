# crema pictures: colour (3 looks) and one data picture: R height, G where the foam comes first
import numpy as np
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc
from PIL import Image
N=1024;rs=np.random.default_rng(5);y,x=np.mgrid[0:N,0:N].astype('f4');u=(x-N/2)/(N/2);v=(y-N/2)/(N/2);r=np.hypot(u,v);a=np.arctan2(v,u)
def n(s):
 k=max(1,int(s/4));m=N//k;q=G(rs.standard_normal((m,m)).astype('f4'),s/k,mode='wrap');q/=q.std()
 return q if k==1 else np.asarray(Image.fromarray(q).resize((N,N),Image.BICUBIC))
def warp(q,dx,dy):return mc(q,[(y+dy)%(N-1),(x+dx)%(N-1)],order=1)
S=lambda e0,e1,t:(lambda k:k*k*(3-2*k))(np.clip((t-e0)/(e1-e0),0,1))
hexc=lambda h:np.array([int(h[i:i+2],16)for i in(1,3,5)],'f4')
def ramp(t,stops):
 t=np.clip(t,0,1);xs=[s[0]for s in stops];c=np.array([hexc(s[1])for s in stops]);return np.stack([np.interp(t,xs,c[:,i])for i in range(3)],-1)
w1,w2,w3,w4=n(130),n(130),n(38),n(38)
# threads pulled round by the two streams: noise smeared along a curl
st=n(5)*.7+n(11);px,py=x.copy(),y.copy();acc=np.zeros_like(x);f=n(210)*2.6
gy,gx=np.gradient(f);swx=gy*60-v*.55;swy=-gx*60+u*.55;l=np.hypot(swx,swy)+.25;swx/=l;swy/=l
for sgn in(1,-1):
 px,py=x.copy(),y.copy()
 for i in range(22):
  ix=np.clip(px,0,N-1);iy=np.clip(py,0,N-1);acc+=mc(st,[iy,ix],order=1);px+=sgn*2.6*mc(swx,[iy,ix],order=1);py+=sgn*2.6*mc(swy,[iy,ix],order=1)
acc=(acc-acc.mean())/acc.std()
fine=n(3.2);ac2=np.zeros_like(x)
for sgn in(1,-1):
 px,py=x.copy(),y.copy()
 for i in range(16):
  ix=np.clip(px,0,N-1);iy=np.clip(py,0,N-1);ac2+=mc(fine,[iy,ix],order=1);px+=sgn*1.9*mc(swx,[iy,ix],order=1);py+=sgn*1.9*mc(swy,[iy,ix],order=1)
ac2=(ac2-ac2.mean())/ac2.std()
# tiger: flecks and short stripes that lean one way and bend slowly, no whirls
th=.9+n(280)*.55-np.clip(v,-1,1)*.8;tx=np.cos(th);ty=np.sin(th);f1=n(4.5)*.6+n(8)*.8;ac3=np.zeros_like(x)
for sgn in(1,-1):
 px,py=x.copy(),y.copy()
 for i in range(14):
  ix=np.clip(px,0,N-1);iy=np.clip(py,0,N-1);ac3+=mc(f1,[iy,ix],order=1);px+=sgn*2.4*mc(tx,[iy,ix],order=1);py+=sgn*2.4*mc(ty,[iy,ix],order=1)
ac3=(ac3-ac3.mean())/ac3.std()
grain=n(1.2)*.5+n(2.6)*.6+n(6)*.35;big=w1*.6+w3*.4
edge=S(.86,.99,r)
def bubbles(img,h,cnt,lo,hi,rim,light,dark):
 for _ in range(cnt):
  t=rs.random()*6.283;q=(1-rs.random()**2.4*.13-.015)if rs.random()<rim else np.sqrt(rs.random())*.93
  R=lo+(hi-lo)*rs.random()**3;cx=N/2+np.cos(t)*q*N/2;cy=N/2+np.sin(t)*q*N/2;b=int(R+3);X0,Y0=int(cx)-b,int(cy)-b
  if X0<0 or Y0<0 or X0+2*b>N or Y0+2*b>N:continue
  sl=np.s_[Y0:Y0+2*b,X0:X0+2*b];d=np.hypot(x[sl]-cx,y[sl]-cy)/R;ring=np.exp(-((d-.9)/.28)**2)[...,None];ins=(S(1,.6,d)*.35)[...,None]
  img[sl]=img[sl]*(1-ring*.45)+dark*ring*.45;img[sl]=img[sl]*(1-ins)+light*ins;h[sl]+=np.sqrt(np.clip(1-d*d,0,1))*1.6
def save(name,img):Image.fromarray(np.clip(img,0,255).astype('uint8')).save(f'/tmp/cn/site/tex/crema/{name}.jpg',quality=90)
h=grain*.55+acc*.25
looks={}
# A monk's habit: dark red-brown, glowing amber where the foam is thicker
t=.40+big*.13+acc*.035+grain*.022+(u*.10+v*.16)-edge*.05
A=ramp(t,[(0,'#220d05'),(.3,'#391a09'),(.55,'#522b0e'),(.8,'#6f4116'),(1,'#875621')])
# B hazelnut: even, thick, a darker ring near the wall
t=.60+big*.07+acc*.030+grain*.030-.24*np.exp(-((r-.88)/.07)**2)+edge*.02
B=ramp(t,[(0,'#48260d'),(.3,'#653a14'),(.6,'#835222'),(.8,'#976735'),(1,'#a87a47')])
# C tiger: dark, with hazelnut threads
fl=G(rs.standard_normal((N,N)).astype('f4'),2.2);fl/=fl.std()
m=S(-.8,3.3,ac3*.9+big*.7+n(6)*.35);m2=S(1.5,2.8,fl+big*.5)*.35
t=.27+np.clip(m+m2*(.3+m),0,1)*.47+big*.06+grain*.03
C=ramp(t,[(0,'#2a1107'),(.25,'#45200b'),(.5,'#5f3512'),(.8,'#7d5023'),(1,'#956833')])
for k,img,c in(('monk',A,170),('hazel',B,150),('tiger',C,170)):
 bubbles(img,h if k=='monk' else h.copy(),c,2,7,.8,hexc('#c08a48'),hexc('#3a1b08'))
 for _ in range(26): # pinholes, the dark dots left by popped bubbles
  q=np.sqrt(rs.random())*.85;t=rs.random()*6.283;d=np.hypot(x-N/2-np.cos(t)*q*N/2,y-N/2-np.sin(t)*q*N/2);img*=(1-.6*np.exp(-(d/(1.3+rs.random()*1.4))**2))[...,None]
 save(k,img)
g=big*.5+acc*.55+n(14)*.25;d=np.stack([128+h*26,128+g*42,128+0*g],-1);Image.fromarray(np.clip(d,0,255).astype('uint8')).save('/tmp/cn/site/tex/crema/data.png')
# the film left on the wall: u goes round, v goes up (0 = at the coffee)
W,H=2048,256;X,Yy=np.meshgrid(np.arange(W)/W*2*np.pi,np.arange(H)/H)
top=.66+.13*np.sin(X*2+1)+.08*np.sin(X*3+2.2)+.05*np.sin(X*7)+.02*np.sin(X*17+1);q=G(rs.standard_normal((H,W)).astype('f4'),(1.1,4),mode='wrap');q/=q.std();q2=G(rs.standard_normal((H,W)).astype('f4'),(4,15),mode='wrap');q2/=q2.std()
dd=top-Yy;al=S(0,.035,dd)*.97;foam=S(.55,0,dd/top*0+Yy/top)
c=ramp(.50+q2*.13+foam*S(-.2,1.5,q+q2*.5)*.36-.3*S(.06,0,dd),[(0,'#4c2809'),(.4,'#704413'),(.65,'#87591e'),(1,'#bd935a')])
Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype('uint8')[::-1]).save('/tmp/cn/site/tex/crema/film.webp',quality=90)
