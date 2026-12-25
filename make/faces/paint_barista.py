# barista's picture: paint_barista.py IN OUT. Skin a little calmer and more olive, forehead lines softer, less painted shading by the mouth
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]).astype(np.float32)/255;N=2048;lab=cv2.cvtColor(im,cv2.COLOR_BGR2Lab);L=lab[...,0]
g=lambda a,s:cv2.GaussianBlur(a,(0,0),s)if s<9 else cv2.resize(g(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),s/4),(N,N),interpolation=cv2.INTER_CUBIC)
def E(x,y,a,b,f):
    m=np.zeros((N,N),np.uint8);cv2.ellipse(m,(int(x),int(y)),(int(a),int(b)),0,0,360,255,-1);return g(m.astype(np.float32)/255,f)
k=N/900
fore=np.clip(E(450*k,165*k,118*k,40*k,16)+E(450*k,212*k,26*k,24*k,10),0,1);by=np.clip(E(398*k,350*k,20*k,42*k,14)+E(502*k,350*k,20*k,42*k,14),0,1)
crow=np.clip(E(328*k,250*k,22*k,30*k,9)+E(572*k,250*k,22*k,30*k,9),0,1)
f1=g(L,1.6);f2=g(L,22);mid=f1-f2;hair=np.clip((38-g(L,6))/16,0,1);hair[1150:]=0
L2=L-mid*(fore*.42+crow*.15)*(1-hair)-mid*by*.35-(f2-g(L,60))*by*.5
for c,base in((1,10.5),(2,16.5)):
    a=lab[...,c];lo=g(a,30);skin=(1-hair);lab[...,c]=a+skin*((lo*.55+.45*base)-lo)-skin*(a-lo)*.25
lab[...,0]=L2-(1-hair)*8.5
dk=np.clip((46-g(lab[...,0],5))/20,0,1);dk[1150:]=0;dk*=1-np.clip(E(450*k,300*k,185*k,150*k,8)+E(450*k,175*k,150*k,45*k,8),0,1);lab[...,1:]*=(1-.6*dk)[...,None];lab[...,0]*=1-.35*dk
lip=E(450*k,363*k,44*k,17*k,9);lab[...,0]+=lip*1.5;lab[...,1]+=lip*3;lab[...,2]+=lip*1
o=cv2.cvtColor(lab,cv2.COLOR_Lab2BGR);isl=np.ones((N,N,1),np.float32);isl=isl[...,0].copy();cv2.fillPoly(isl,[np.int32(np.array([(0,503),(80,533),(145,558),(175,567),(290,632),(330,645),(330,900),(0,900)])*k)],0);isl=isl[...,None];o=o*isl+im*(1-isl)
cv2.imwrite(sys.argv[2],np.uint8(np.clip(o,0,1)*255+.5),[1,91])
