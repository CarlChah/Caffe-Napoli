# The man in the tank top: his body, made from three figures of the Microsoft Rocketbox library (MIT).
#   python3 body.py SOURCE_DIR customer.glb OUT.glb
# bare arms, chest and head: sports-male-01 (head bent towards male-adult-13, then reshaped); jeans, belt and shoes:
# wood-male-01; the tank top is new: cut out of a smoothed copy of his chest. Bones are those of customer.glb.
import sys,json,struct,re,numpy as np
from scipy.interpolate import RBFInterpolator,LinearNDInterpolator
from scipy.spatial import cKDTree
from glb import load
SRC,SKEL,OUT=sys.argv[1:4]
_,_,A,NA,_=load(SRC+'/sports-male-01.glb');_,_,W,NW,_=load(SRC+'/wood-male-01.glb');_,_,O,NO,_=load(SRC+'/male-adult-13.glb')
J,RAW,_,NC_,_=load(SKEL)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))   # b may be the smaller one
def dense(p,names):
    w=np.zeros((len(p['POSITION']),len(NC_)));ix=np.array([NC_.index(n) for n in names])
    for k in range(4):np.add.at(w,(np.arange(len(w)),ix[p['JOINTS_0'][:,k].astype(int)]),p['WEIGHTS_0'][:,k])
    return w/w.sum(1,keepdims=True)
def part(p,names):return dict(P=p['POSITION'].astype(float),N=p['NORMAL'].astype(float),U=p['TEXCOORD_0'].astype(float),W=dense(p,names),F=p['idx'])
head=part(next(p for p in A if 'head' in p['mat']),NA);body=part(next(p for p in A if 'body' in p['mat']),NA)
low=part(next(p for p in W if 'body' in p['mat']),NW);old=part(next(p for p in O if 'head' in p['mat']),NO)
def keep(m,f):
    F=m['F'][f];u,i=np.unique(F,return_inverse=True);return {k:(m[k][u] if k!='F' else i.reshape(-1,3)) for k in m}
def join(*ms):
    o=0;r={k:[] for k in 'PNUWF'}
    for m in ms:
        for k in 'PNUW':r[k].append(m[k])
        r['F'].append(m['F']+o);o+=len(m['P'])
    return {k:np.concatenate(v) for k,v in r.items()}
def weld(P):
    _,i,inv=np.unique(np.round(P*20000).astype(int),axis=0,return_index=True,return_inverse=True);return i,inv.ravel()
def normals(P,F):
    i,inv=weld(P);G=inv[F];n=np.zeros((len(i),3));c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3):np.add.at(n,G[:,k],c)
    return (n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12))[inv]
def renormal(m,P2):   # keep the modelled shading, turned by however much the surface turned
    a,b=normals(m['P'],m['F']),normals(P2,m['F']);n=m['N']+(b-a);return n/np.linalg.norm(n,axis=1,keepdims=True)

# ---------------------------------------------------------------- the head: two men mixed, then an invented face
def face(m):
    P=m['P'].copy();u=m['U'];skin=(u[:,1]<.60)&(P[:,1]>1.50)
    uo,k=np.unique(np.round(old['U'],5),axis=0,return_index=True);sel=uo[:,1]<.70
    q=LinearNDInterpolator(uo[sel],old['P'][k][sel])(u);ok=skin&~np.isnan(q[:,0])
    d=np.where(ok[:,None],np.nan_to_num(q)-P,0);l=np.linalg.norm(d,axis=1);d*=(ss(P[:,1],1.545,1.60)*(l<.03)*.45)[:,None]
    # eyes and ears stay where the eyeballs and bones are
    d*=(1-.85*np.exp(-(((abs(P[:,0])-.032)/.022)**2)-((P[:,1]-1.685)/.014)**2)*(P[:,2]>.05))[:,None]
    i,inv=weld(P);c=np.zeros((len(i),3));n=np.zeros(len(i));np.add.at(c,inv,d);np.add.at(n,inv,1);P+=(c/n[:,None])[inv]
    x,y,z=P.T;X=abs(x);sg=np.sign(x);g=lambda a,b,s:np.exp(-((a-b)/s)**2);D=np.zeros_like(P);f=ss(z,.02,.07)*skin
    # hollow cheeks, wide jaw, long hooked nose, heavy brow, hanging corners and loose skin under the chin
    hol=g(X,.056,.018)*g(y,1.628,.020)*ss(z,.02,.06)*skin;D[:,0]-=sg*.0045*hol;D[:,2]-=.0045*hol
    jaw=g(X,.058,.022)*g(y,1.592,.020)*ss(z,-.01,.04)*skin;D[:,0]+=sg*.0040*jaw;D[:,1]-=.002*jaw
    nose=np.exp(-(X/.016)**2)*ss(y,1.632,1.645)*(1-ss(y,1.675,1.695))*ss(z,.10,.12)*skin;D[:,2]+=.0055*nose;D[:,1]-=.0035*nose
    wing=g(X,.016,.008)*g(y,1.646,.010)*ss(z,.09,.11)*skin;D[:,0]+=sg*.0032*wing
    D[:,2]+=.0030*g(X,.026,.020)*g(y,1.708,.009)*f
    bag=g(X,.034,.015)*g(y,1.664,.007)*f;D[:,2]+=.0018*bag
    jow=g(X,.036,.014)*g(y,1.585,.013)*f;D[:,1]-=.0035*jow;D[:,2]+=.0015*jow
    lid=g(X,.032,.013)*g(y,1.6945,.0045)*f;D[:,1]-=.0024*lid;D[:,2]+=.0006*lid   # half-lowered upper lids
    chin=np.exp(-(X/.02)**2)*g(y,1.572,.014)*f;D[:,2]+=.0035*chin
    m['N']=renormal(m,P+D);m['P']=P+D
face(head)

# ---------------------------------------------------------------- jeans, belt and shoes
u,v=low['U'].T;F=low['F'];shoe=((u>.222)&(u<.42)|(u>.58)&(u<.778))&(v>.70)&((u<.33)|(u>.67)|(v>.79));leg=((u<.31)|(u>.69))&(v<.4602)
legs=keep(low,(leg|shoe)[F].all(1)&(low['P'][F][:,:,1].max(1)<1.06)&(low['P'][F][:,:,1].min(1)<1.05)&(abs(low['P'][F][:,:,0]).max(1)<.24))

# ---------------------------------------------------------------- skin that shows: arms, and what the tank top leaves free
u,v=body['U'].T;F=body['F'];tors=(u>.32)&(u<.68)&(v<.81);arm=~tors&(v>.4602)&(body['P'][:,1]>.6)&(abs(body['P'][:,0])>.13)
arms=keep(body,arm[F].all(1));torso=keep(body,tors[F].all(1))
hu=head['U'];cp=(head['P'][:,1]<1.522)&(hu[:,1]<.95)&(hu[:,1]>.38);chest=keep(head,cp[head['F']].all(1));headonly=keep(head,~cp[head['F']].all(1))

# neckline and arm holes, as signed distances in metres: below zero is cloth
def cut(P):
    x,y,z=P.T;X=abs(x);front=ss(z,-.045,-.015)
    yn=1.355*front+1.425*(1-front);W=.096;h=1.495-yn;t=np.clip((1.495-y)/h,0,None);q=((X/W)**2.4+t**2.4)**(1/2.4);neck=np.where(q<1,(1-q)*np.where(t>0,h*.8,W),-(q-1)*W)
    a=.170-.040*ss(y,1.25,1.40)+.012*ss(y,1.43,1.50);dx,dy=X-a,y-1.236;hole=np.where((dx>0)&(dy>0),np.minimum(dx,dy*1.2),-np.hypot(np.minimum(dx,0),np.minimum(dy,0)))
    return neck,hole
CLOTH=lambda P:np.maximum(*cut(P))

# one closed chest out of the torso and the piece that belongs to the head; its picture coordinates follow the torso's
T=torso;fr=(T['P'][:,2]>.0)&(T['P'][:,1]>1.15)&(T['U'][:,1]>.47);i=np.unique(np.round(T['P'][fr]*1e4),axis=0,return_index=True)[1]
rb=RBFInterpolator(T['P'][fr][i],T['U'][fr][i],smoothing=1e-7);C=keep(chest,(chest['P'][chest['F']][:,:,1].max(1)<1.50)&(chest['P'][chest['F']][:,:,2].min(1)>-.03));C=dict(C);C['U']=rb(C['P'])
kt=cKDTree(T['P']);dd,ii=kt.query(C['P']);C['P']=np.where((dd<.0035)[:,None],T['P'][ii],C['P']);print('joined',(dd<.0035).sum())
S=join(T,C);S=keep(S,np.ones(len(S['F']),bool))
P,W_=S['P'],S['W'];i,inv=weld(P);Fw=inv[S['F']];Uc=S['U'][S['F']];Pw,Ww=P[i],W_[i]
ok=(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2]);Fw,Uc=Fw[ok],Uc[ok]
def halve(P,W,F,U):
    e={};PP=list(P);WW=list(W)
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in e:e[k]=len(PP);PP.append((P[a]+P[b])/2);WW.append((W[a]+W[b])/2)
        return e[k]
    f2,u2=[],[]
    for (a,b,c),(p,q,r) in zip(F,U):
        x,y,z=mid(a,b),mid(b,c),mid(c,a);pq,qr,rp=(p+q)/2,(q+r)/2,(r+p)/2;f2+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)];u2+=[(p,pq,rp),(pq,q,qr),(rp,qr,r),(pq,qr,rp)]
    return np.array(PP),np.array(WW),np.array(f2),np.array(u2)
def relax(P,F,n,lam,fix=None):
    e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);cnt=np.zeros(len(P));np.add.at(cnt,e.ravel(),1)
    for _ in range(n):
        for l in (lam,-lam*1.04):
            s=np.zeros_like(P);np.add.at(s,e[:,0],P[e[:,1]]);np.add.at(s,e[:,1],P[e[:,0]]);d=(s/np.maximum(cnt,1)[:,None]-P)*l
            if fix is not None:d[fix]=0
            P=P+d
    return P
def rim(F):
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);k,c=np.unique(np.sort(e,1),axis=0,return_counts=True);return k[c==1]
skinP=Pw.copy();Pt,Wt,Ft,Ut=halve(Pw,Ww,Fw,Uc);fx=np.unique(rim(Ft));Pt=relax(Pt,Ft,26,.55,fx);Pt,Wt,Ft,Ut=halve(Pt,Wt,Ft,Ut);fx=np.unique(rim(Ft));Pt=relax(Pt,Ft,14,.55,fx)
# cotton spans the hollow of the breastbone instead of following it
e=np.unique(np.sort(np.concatenate([Ft[:,[0,1]],Ft[:,[1,2]],Ft[:,[2,0]]]),1),axis=0);cnt=np.zeros(len(Pt));np.add.at(cnt,e.ravel(),1)
x,y,z=Pt.T;span=np.exp(-(x/.135)**6)*np.exp(-((y-1.28)/.10)**6)*(z>0)*(cnt>0)
for _ in range(90):
    q=np.zeros_like(Pt);np.add.at(q,e[:,0],Pt[e[:,1]]);np.add.at(q,e[:,1],Pt[e[:,0]]);Pt=Pt+(q/np.maximum(cnt,1)[:,None]-Pt)*(span*.6)[:,None]
Pt[:,2]+=.004*span
# near its edges the cloth is kept clear of the skin; further in there is no skin left under it
n=normals(Pt,Ft)
if ((n*(Pt-Pt.mean(0))).sum(1)).mean()<0:raise SystemExit('normals point in')
x,y,z=Pt.T;off=.0035+.0035*ss(y,1.36,1.18)+.0125*ss(y,1.155,1.075)*ss(y,1.022,1.05)
a=np.arctan2(x,z);fold=(.0030*np.sin(y*120+2.2*np.sin(a*2+.6)+1.2*np.sin(a*5))+.0018*np.sin(y*75-a*3.1))*ss(y,1.21,1.10)*ss(y,1.02,1.05)
off=off+fold-.0035*ss(y,1.035,1.0)
Ps=Pt+n*off[:,None]
_P0=Ps.copy();kt=cKDTree(Pw);nn=normals(Pw,Fw);dd,ii=kt.query(Ps,k=4)
for k in [0,1,2,3]*2:
    h=((Ps-Pw[ii[:,k]])*nn[ii[:,k]]).sum(1);Ps+=nn[ii[:,k]]*(np.clip(.0030-h,0,.005)*(dd[:,k]<.022)*(Ps[:,1]>1.05)*ss(CLOTH(Ps),-.032,-.016))[:,None]
_D=Ps-_P0
for _ in range(14):
    q=np.zeros_like(_D);np.add.at(q,e[:,0],_D[e[:,1]]);np.add.at(q,e[:,1],_D[e[:,0]]);_D=.5*_D+.5*q/np.maximum(cnt,1)[:,None]
Ps=_P0+_D*1.35
# clip along the neckline, arm holes and the hem inside the belt
def clip(P,W,F,U,f):
    PP=list(P);WW=list(W);e={};f2,u2=[],[]
    def at(a,b,ua,ub):
        t=f[a]/(f[a]-f[b]);k=(min(a,b),max(a,b))
        if k not in e:e[k]=len(PP);PP.append(P[a]+(P[b]-P[a])*t);WW.append(W[a]+(W[b]-W[a])*t)
        return e[k],ua+(ub-ua)*t
    for T_,uv in zip(F,U):
        o=[]
        for k in range(3):
            a,b=T_[k],T_[(k+1)%3];ua,ub=uv[k],uv[(k+1)%3]
            if f[a]<=0:o.append((a,ua))
            if (f[a]<0)!=(f[b]<0) and f[a]!=0 and f[b]!=0:o.append(at(a,b,ua,ub))
        for k in range(1,len(o)-1):f2.append((o[0][0],o[k][0],o[k+1][0]));u2.append((o[0][1],o[k][1],o[k+1][1]))
    return np.array(PP),np.array(WW),np.array(f2),np.array(u2)
# triangles that would leave splinters are avoided by moving points that nearly touch the line onto it
def snap(P,F,fun,r=.0022):
    for _ in range(3):
        f=fun(P);g=np.stack([(fun(P+e)-f)/1e-4 for e in np.eye(3)*1e-4],1);g/=np.maximum((g*g).sum(1,keepdims=True),.05);m=abs(f)<r;P=P.copy();P[m]-=(g*f[:,None])[m]
    f=fun(P);f[abs(f)<2e-4]=0;return P,f
for fun in (lambda P:cut(P)[0],lambda P:cut(P)[1]):
    Ps,f=snap(Ps,Ft,fun);Ps,Wt,Ft,Ut=clip(Ps,Wt,Ft,Ut,f)
f=np.where(Ps[:,1]<1.0,1.0-Ps[:,1],-1.);Ps,Wt,Ft,Ut=clip(Ps,Wt,Ft,Ut,1.036-Ps[:,1])
# the hem runs on down inside the belt
_T=legs['P'][legs['F']];_T=_T[(_T[:,:,1].max(1)>.92)]
def waist(t,yy):   # how far out the inside of the jeans is in that direction
    best=9
    for dt in(-.09,0,.09):
        d=np.array([np.sin(t+dt),0,np.cos(t+dt)]);y=yy
        while y>.90:
            o=np.array([0,y,.02]);e1,e2=_T[:,1]-_T[:,0],_T[:,2]-_T[:,0];h=np.cross(d,e2);det=(e1*h).sum(1);det=np.where(abs(det)<1e-12,1e-12,det);sv=o-_T[:,0];u=(sv*h).sum(1)/det;q=np.cross(sv,e1);v=(q@d)/det;r=(e2*q).sum(1)/det;k=(u>=0)&(v>=0)&(u+v<=1)&(r>.05)
            if k.any():best=min(best,r[k].min());break
            y-=.006
    return best
e=[k for k in rim(Ft) if Ps[k].max(0)[1]<1.075];dl={(t[k],t[(k+1)%3]):(uv[k],uv[(k+1)%3]) for t,uv in zip(Ft,Ut) for k in range(3)}
PP=list(Ps);WW=list(Wt);f2=[];u2=[];new={}
for a,b in e:
    if (a,b) not in dl:a,b=b,a
    ua,ub=dl[(a,b)]
    for q in(a,b):
        if q not in new:
            c=[q]
            for yy,g_ in((1.026,.006),(.985,.014),(.945,.030)):c.append(len(PP));t=np.arctan2(Ps[q][0],Ps[q][2]-.02);R=waist(t,yy)-g_;PP.append(np.array([np.sin(t)*R,yy,np.cos(t)*R+.02]));WW.append(Wt[q])
            new[q]=c
    A_,B_=new[a],new[b]
    for h in(0,1,2):f2+=[(B_[h],A_[h],A_[h+1]),(B_[h],A_[h+1],B_[h+1])];u2+=[(ub,ua,ua),(ub,ua,ub)]
print('hem',len(f2),'from',np.array([Ps[k][0][1] for k in e]).min());Ps,Wt=np.array(PP),np.array(WW);Ft=np.concatenate([Ft,np.array(f2)]);Ut=np.concatenate([Ut,np.array(u2)])
# the picture of the cloth: ribs run straight down, front on the lower half of the sheet and back on the upper half
def sheet(P,F):
    x,y,z=[P[:,i][F] for i in range(3)];z=z-.012;f=(z.mean(1)>-.02)[:,None];z=np.where(f,z,-z);th=np.arctan2(x,np.maximum(z,1e-3) if 0 else z)/(np.pi/2)
    th=np.clip(th,-1.12,1.12);k=ss(y,1.36,1.46);u=.5+.150*(th*(1-k)+np.clip(x/.17,-1.1,1.1)*k);d=(1.50-y);return np.stack([u,np.where(f,.475+d*.655,.405-d*.62)],-1)
Ut=sheet(Ps,Ft)
# where it is tucked in, it moves with the trousers
_k=cKDTree(legs['P']).query(Ps,k=3)[1];_b=ss(Ps[:,1],1.10,1.03)[:,None];Wt=Wt*(1-_b)+legs['W'][_k].mean(1)*_b
# sewn edge: the band stands up a little and turns in, so the cloth has a thickness
d=np.where(Ps[:,1]>1.05,CLOTH(Ps),-1);n=normals(Ps,Ft);Ps=Ps+n*(.0014*ss(d,-.0135,-.0105))[:,None]
er=rim(Ft);dirF={}
for t,uv in zip(Ft,Ut):
    for k in range(3):dirF[(t[k],t[(k+1)%3])]=(uv[k],uv[(k+1)%3])
new={};PP=list(Ps);WW=list(Wt);f2=[];u2=[]
for a,b in er:
    if (a,b) not in dirF:a,b=b,a
    if min(Ps[a][1],Ps[b][1])<1.08:continue
    ua,ub=dirF[(a,b)]
    for q in(a,b):
        if q not in new:new[q]=len(PP);PP.append(Ps[q]-n[q]*.0052);WW.append(Wt[q])
    f2+=[(b,a,new[a]),(b,new[a],new[b])];u2+=[(ub,ua,ua),(ub,ua,ub)]
print('rim',len(f2));Pt,Wt=np.array(PP),np.array(WW);Fa=np.concatenate([Ft,np.array(f2)]);Ua=np.concatenate([Ut,np.array(u2)])
Nt=normals(Pt,Fa);Nt[:len(n)]=normals(Ps,Ft)*.8+Nt[:len(n)]*.2
key=np.concatenate([Fa.reshape(-1,1),np.round(Ua.reshape(-1,2)*1e5)],1);_,k,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
g=Fa.reshape(-1)[k];tank=dict(P=Pt[g],N=Nt[g]/np.linalg.norm(Nt[g],axis=1,keepdims=True),U=Ua.reshape(-1,2)[k],W=Wt[g],F=inv.reshape(-1,3))

# skin under the cloth is left out, except a margin along the edges
def bare(m,r=-.020):   # and what lies under the cloth sinks in a little, so it can't come through when he moves
    n=normals(m['P'],m['F']);m=dict(m);d=CLOTH(m['P']);k=keep(m,d[m['F']].max(1)>r);i=keep({**m,'N':n},d[m['F']].max(1)>r)['N'];k['P']=k['P']-i*(.018*ss(-CLOTH(k['P']),.002,.045))[:,None];return k
skin=bare(torso);chest=bare(chest)
chest['N']=chest['N'];skin['U']=np.stack([.735+(skin['U'][:,0]-.325)*.75,.68+(skin['U'][:,1]-.20)*.72],1)  # torso skin has its own corner in the head picture
# a lid inside the neck, for the moments when his head is not drawn
rg=chest['P'][np.unique(rim(weld(chest['P'])[1][chest['F']]))] if 0 else None
hp=head['P'][cp&(head['P'][:,1]>1.495)];th=np.linspace(0,2*np.pi,25)[:-1];lid=dict(P=np.array([[0,1.497,-.012]]+[[.058*np.sin(t),1.490,-.012+.050*np.cos(t)] for t in th]),F=np.array([[0,1+k,1+(k+1)%24] for k in range(24)]))
lid['N']=np.tile([0,1.,0],(25,1));lid['U']=np.tile([.5,.62],(25,1));lid['W']=np.zeros((25,len(NC_)));lid['W'][:,NC_.index('Bip01_Spine2')]=1

# ---------------------------------------------------------------- one file, on the customer's bones
prims=[('tank_head',headonly),('tank_chest',join(chest,skin,lid)),('tank_body',arms),('tank_cloth',join(tank,legs))]
buf=bytearray();views=[];acc=[]
def add(a,t,ct,target=None,mm=False):
    while len(buf)%4:buf.append(0)
    views.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,**({'target':target} if target else {})));buf.extend(a.tobytes());acc.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=t,**({'min':a.min(0).tolist(),'max':a.max(0).tolist()} if mm else {})));return len(acc)-1
s=J['skins'][0];_o=20+struct.unpack('<I',RAW[12:16])[0]+8;ia=J['accessors'][s['inverseBindMatrices']];iv=J['bufferViews'][ia['bufferView']];o=_o+iv.get('byteOffset',0)+ia.get('byteOffset',0)
ibm=add(np.frombuffer(RAW,np.float32,count=ia['count']*16,offset=o).reshape(-1,16),'MAT4',5126)
pr=[]
for name,m in prims:
    q=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1).astype(np.float32);w=m['W'];ji=np.argsort(-w,1)[:,:4];wt=np.take_along_axis(w,ji,1);wt=(wt/wt.sum(1,keepdims=True)).astype(np.float32);ji=np.where(wt>0,ji,0)
    N=m['N']/np.linalg.norm(m['N'],axis=1,keepdims=True)
    pr.append(dict(material=len(pr),attributes=dict(POSITION=add(q(m['P'])*np.float32(100),'VEC3',5126,34962,True),NORMAL=add(q(N),'VEC3',5126,34962),TEXCOORD_0=add(np.stack([m['U'][:,0],1-m['U'][:,1]],1).astype(np.float32),'VEC2',5126,34962),JOINTS_0=add(ji.astype(np.uint8),'VEC4',5121,34962),WEIGHTS_0=add(wt,'VEC4',5126,34962)),indices=add(m['F'].reshape(-1,1).astype(np.uint16),'SCALAR',5123,34963)));print(name,len(m['P']),'points',len(m['F']),'triangles')
def clean(n):n=dict(n);n.pop('extras',None);return n
nodes=[clean(n) for n in J['nodes']]
for n in nodes:
    if 'mesh' in n:n['name']='tank'
out=dict(asset=dict(version='2.0',generator='body.py'),scene=0,scenes=J['scenes'],nodes=nodes,meshes=[dict(primitives=pr)],materials=[dict(name=n,pbrMetallicRoughness={}) for n,_ in prims],skins=[dict(joints=s['joints'],inverseBindMatrices=ibm,**({'skeleton':s['skeleton']} if 'skeleton' in s else {}))],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
js=json.dumps(out,separators=(',',':')).encode();js+=b' '*(-len(js)%4);buf+=b'\0'*(-len(buf)%4)
open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf);print(OUT,28+len(js)+len(buf))
