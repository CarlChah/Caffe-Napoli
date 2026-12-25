# TUTTO PASSA, drawn by hand-made strokes: uneven serif capitals, like an old needle tattoo
import cv2,numpy as np
W,Hh=2800,700;im=np.zeros((Hh,W),np.uint8);rng=np.random.default_rng(5)
G={'T':[[(0,0),(1,0)],[(.5,0),(.5,1)],[(0,0),(-.02,.14)],[(1,0),(1.02,.14)],[(.32,1),(.68,1)]],'U':[[(.08,0),(.08,.62),(.18,.9),(.45,1),(.72,.9),(.84,.62),(.84,0)],[(-.08,0),(.26,0)],[(.66,0),(1.0,0)]],'O':[[(.5,0),(.18,.12),(.02,.5),(.18,.88),(.5,1),(.82,.88),(.98,.5),(.82,.12),(.5,0)]],'P':[[(.12,0),(.12,1)],[(.0,0),(.55,0),(.82,.1),(.86,.28),(.76,.46),(.5,.54),(.12,.54)],[(-.04,1),(.32,1)]],'A':[[(.5,0),(.08,1)],[(.5,0),(.92,1)],[(.22,.66),(.78,.66)],[(-.08,1),(.24,1)],[(.76,1),(1.08,1)]],'S':[[(.84,.2),(.74,.05),(.45,0),(.18,.08),(.12,.26),(.3,.44),(.64,.54),(.84,.70),(.78,.9),(.5,1),(.2,.95),(.06,.78)],[(.84,.0),(.84,.22)]]}
wd={'T':.92,'U':1.0,'O':1.05,'P':.86,'A':1.05,'S':.84};txt='TUTTO PASSA';h=290;gap=52;tot=sum((wd[c]*h*.74+gap) if c!=' ' else 150 for c in txt)-gap;x=(W-tot)/2
for c in txt:
    if c==' ':x+=150;continue
    cw=wd[c]*h*.74;u=(x+cw/2-W/2)/(W/2);y0=150+60*u*u*0+rng.uniform(-20,20)+46*abs(u)**1.5;hh=h*rng.uniform(.88,1.10);sl=rng.normal(0,.07)+u*.10
    for i,s in enumerate(G[c]):
        s=np.array(s,float);t=np.linspace(0,len(s)-1,60);
        if len(s)>3:
            from scipy.interpolate import CubicSpline;p=CubicSpline(range(len(s)),s)(t)
        else:p=np.c_[np.interp(t,range(len(s)),s[:,0]),np.interp(t,range(len(s)),s[:,1])]
        q=np.c_[x+p[:,0]*cw-(p[:,1]-.5)*hh*sl,y0+p[:,1]*hh]+np.cumsum(rng.normal(0,.5,(60,2)),0);th=(44 if (abs(s[-1][1]-s[0][1])>.4 or len(s)>3) else 32)
        for a,b in zip(q[:-1],q[1:]):cv2.line(im,tuple(int(v) for v in a),tuple(int(v) for v in b),255,int(th*rng.uniform(.74,1.2)),cv2.LINE_AA)
    x+=cw+gap
cv2.imwrite('/tmp/w/make/tattoo.png',cv2.GaussianBlur(im,(0,0),4))
