# models/beach_man.glb: the bare-chested body, aged, with loose swim shorts, on the customer's own skeleton
import numpy as np,json,struct,sys;from base import *
sys.path.insert(0,'/tmp/w/make')
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/w/new/models/beach_man.glb'
o,names=parts();ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1));g=lambda v,m,w:np.exp(-((v-m)/w)**2)
for k in o:o[k]=subdivide(o[k],len(names))
def shape(P):
    x,y,z=P.T.copy();X=abs(x);S=np.sign(x);d=np.zeros((3,len(x)))
    # ---- body: a strong man gone a little soft
    tr=ss((.30-X)/.10)*ss((y-.86)/.06)*ss((1.50-y)/.04);f=ss((z+.01)/.06)
    # a big round belly that starts under the chest and hangs a little over the waistband; broad flanks, back and neck
    up=ss((y-.955)/.075)*ss((1.285-y)/.12);by=np.sqrt(np.clip(1-((y-1.095)/.17)**2,0,1));dome=np.sqrt(np.clip(1-(X/.185)**2,0,1))
    d[2]+=.078*by*up*(.25+.75*dome)*ss((z+.03)/.09)*ss((.24-X)/.05);d[0]+=S*.026*by*up*ss((X-.03)/.10)*ss((.24-X)/.05)
    d[0]+=S*tr*.010*g(y,1.30,.10)*ss((X-.05)/.08);d[2]-=.010*tr*ss((-z-.02)/.05)*g(y,1.22,.16);d[2]+=.006*f*tr*g(y,1.36,.08)
    arm=ss((X-.235)/.04)*ss((.52-X)/.10);ay=1.428-(X-.21)*.93;az=-.022+(X-.21)*.02;d[1]+=(y-ay)*.07*arm;d[2]+=(z-az)*.07*arm
    nk=ss((y-1.485)/.03)*ss((1.60-y)/.03)*ss((.085-X)/.01);d[0]+=x*.055*nk;d[2]-=.004*nk*ss((-z-.0)/.04)
    pec=g(X,.085,.05)*f*tr;d[2]+=.013*pec*g(y,1.285,.030)-.002*pec*g(y,1.345,.03);d[1]-=.012*pec*g(y,1.295,.03)
    d[2]-=.004*tr*ss((-z-.02)/.05)*g(y,1.35,.09)*-1
    leg=ss((.66-y)/.08)*ss((y-.12)/.06);cx=.100;d[0]-=(x-S*cx)*.03*leg;d[2]-=(z-.005)*.03*leg
    # ---- face: an invented man of about seventy
    h=ss((y-1.50)/.03);F=ss((z-.03)/.03)*h
    nose=ss((.017-X)/.010)*ss((z-.106)/.012)*h
    d[2]+=nose*(.0036*g(y,1.656,.012)+.0046*g(y,1.678,.009));d[1]-=nose*.0026*g(y,1.651,.013);d[0]+=x*.16*g(y,1.650,.010)*ss((z-.106)/.010)*ss((.026-X)/.008)*h
    ear=ss((X-.070)/.007)*g(z,-.010,.035)*h*g(y,1.665,.045);d[1]+=(y-1.668)*.16*ear;d[0]+=S*.0035*ear;d[2]+=(z+.012)*.10*ear
    d[0]-=S*.0052*g(X,.055,.018)*g(y,1.632,.017)*F;d[2]-=.0036*g(X,.047,.016)*g(y,1.632,.017)*F                                      # hollow cheeks
    d[0]+=S*.0022*g(X,.062,.014)*g(y,1.664,.010)*F;d[2]+=.0016*g(X,.052,.014)*g(y,1.664,.010)*F                                      # cheekbones
    j=g(X,.046,.016)*g(y,1.594,.013)*F;d[0]+=S*.0036*j;d[1]-=.0046*j;d[2]+=.0014*j                                                   # jowls
    d[2]+=.0034*g(y,1.707,.008)*g(X,.026,.026)*ss((z-.08)/.02)*h                                                                    # brow
    d[1]-=.0022*g(X,.044,.012)*g(y,1.700,.007)*ss((z-.07)/.02)*h                                                                    # lids drop outside
    d[0]-=S*.0030*g(X,.066,.014)*g(y,1.722,.018)*F                                                                                  # temples
    m=ss((z-.095)/.015)*ss((.034-X)/.012)*h;d[2]-=m*.0026*g(y,1.613,.011);d[1]-=m*(y-1.614)*.24*g(y,1.614,.011);d[1]-=.0026*g(X,.027,.009)*g(y,1.612,.008)*ss((z-.07)/.02)*h
    d[2]+=.0040*g(y,1.580,.011)*ss((.026-X)/.014)*ss((z-.08)/.02)*h;d[1]-=.0016*g(y,1.578,.012)*ss((z-.07)/.02)*h                     # chin
    d[1]-=.0019*g(X,.033,.016)*g(y,1.6935,.0035)*ss((z-.085)/.01)*h                                                                  # heavy upper lids
    n=ss((y-1.475)/.03)*ss((1.572-y)/.02)*ss((z-.0)/.03);d[2]+=n*(.0050*g(X,.019,.0065)-.0030*g(X,.0,.009)-.0022*g(X,.034,.008))         # cords of the neck
    return P+d.T
raw={k:o[k]['P'].copy() for k in o}
for k in o:o[k]['P']=shape(o[k]['P'])
# normals over the seam between head and body too
P=np.r_[o['head']['P'],o['body']['P']];I=np.r_[o['head']['I'],o['body']['I']+len(o['head']['P'])];w0=np.r_[raw['head'],raw['body']];gr=weld(w0);N=normals(P,I,gr)
# the maker's own soft normals, turned by how much the shape changed
N0=normals(w0,I,gr);Nm=np.r_[o['head']['N'],o['body']['N']];Nn=Nm+(N-N0);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9;nh=len(o['head']['P']);o['head']['N']=Nn[:nh];o['body']['N']=Nn[nh:]
# ---- swim shorts, cut from the shape of the body itself
B=o['body'];HEM,WAIST,CR=.722,.978,.785
def ring(y,c,ang):
    t=B['P'][B['I']];t=t[(t[:,:,0].mean(1)>-.02)&(t[:,:,0].max(1)<.30)];s=t[:,:,1]-y;hit=~((s>0).all(1)|(s<=0).all(1));t=t[hit];s=s[hit];seg=[]
    for T,q in zip(t,s):
        p=[T[a]+(T[b]-T[a])*(q[a]/(q[a]-q[b])) for a,b in((0,1),(1,2),(2,0)) if (q[a]>0)!=(q[b]>0)];seg.append([p[0][[0,2]],p[1][[0,2]]])
    seg=np.array(seg)-c;r=np.zeros(len(ang))
    for i,a in enumerate(ang):
        d=np.array([np.sin(a),np.cos(a)]);n=np.array([d[1],-d[0]]);u=seg[:,0]@n;v=seg[:,1]@n;m=(u>0)!=(v>0)
        if m.any():
            k=u[m]/(u[m]-v[m]);q=seg[m,0]+(seg[m,1]-seg[m,0])*k[:,None];q=q@d;r[i]=max(q.max(),0)
    z=r<=0
    if z.any():r[z]=np.interp(np.flatnonzero(z),np.flatnonzero(~z),r[~z],period=len(ang))
    return r
U=48;ang=np.arange(U)/U*2*np.pi;ys=np.r_[HEM-.002,HEM,HEM+.004,np.linspace(HEM+.016,.935,24),.942,.947,.955,.965,.973,WAIST];rows=[];C=[]
for y in ys:
    c=np.array([np.interp(y,[.6,.8,.99],[.103,.095,.085]),np.interp(y,[.6,.8,.99],[.006,.0,-.003])]);r=ring(y,c,ang)
    for _ in range(3):r=np.maximum(r,(np.roll(r,1)+np.roll(r,-1)+2*r)/4)
    rows.append(r);C.append(c)
R=np.array(rows);
for _ in range(14):R[1:-1]=np.maximum(R[1:-1],(R[:-2]+R[2:]+2*R[1:-1])/4)
rng=np.random.default_rng(3);ph=rng.random(6)*6.28
def cloth(side):
    V=[];low=ss((.93-ys)/.22)
    for i,y in enumerate(ys):
        s,c=np.sin(ang),np.cos(ang);front=.5+.5*c
        fold=(low[i]*(.0016*np.sin(ang*4+ph[0]+side*.8+y*5)+.0010*np.sin(ang*7+ph[1]-y*9+side))+(1-low[i])*.0016*np.sin(ang*26+side)*ss((y-.90)/.05)+.0014*np.sin(y*75+c*2+ph[2])*g(y,.80,.05)*front)
        s,c=np.sin(ang),np.cos(ang);front=.5+.5*c;ease=.0050+(.0075-.002*front)*low[i];r=R[i]+ease+fold+(-.0035 if y>=.944 else .0015)*(1 if y>.938 else 0)
        if i==0:r=r-.0045   # hem turned in
        x=C[i][0]+s*r;z=C[i][1]+c*r;x=np.maximum(x,0)
        V.append(np.c_[x,np.full(U,y)+.006*np.cos(ang+.4)*low[i]*ss((.70-y)/.08),z])
    V=np.concatenate(V);V=np.concatenate([V.reshape(len(ys),U,3),V.reshape(len(ys),U,3)[:,:1]],1).reshape(-1,3);n=U+1;I=[]
    for j in range(len(ys)-1):
        for i in range(U):
            a=j*n+i;b=a+n;I+=[[a,a+1,b],[b,a+1,b+1]]
    T=np.stack([np.tile(np.arange(n)/U,len(ys)),np.repeat((1-(ys-HEM)/(WAIST-HEM))*.95,n)],1);V[:,0]*=side;I=np.array(I)
    if side<0:I=I[:,::-1]
    # no wall inside where the halves meet
    y=V[I][:,:,1].min(1);inn=(abs(V[I][:,:,0])<.0004).all(1);return V,I[~inn],T
from scipy.spatial import cKDTree
sh=dict(P=[],I=[],T=[],W=[]);off=0
for side in(1,-1):
    V,I2,T=cloth(side);T[:,0]=T[:,0]*.5+(0 if side>0 else .5);m=(B['P'][:,0]*side>-.004)&(abs(B['P'][:,0])<.32)&(B['P'][:,1]>.45)&(B['P'][:,1]<1.12);t=cKDTree(B['P'][m]);dd,ii=t.query(V,k=14);ww=1/(dd+.012)**2;ww/=ww.sum(1,keepdims=True);W=(B['W'][m][ii]*ww[...,None]).sum(1)
    sh['P'].append(V);sh['I'].append(I2+off);sh['T'].append(T);sh['W'].append(W);off+=len(V)
sh={k:np.concatenate(v) for k,v in sh.items()};sh['N']=normals(sh['P'],sh['I'],weld(sh['P']))
# drawstring: two short cords
def cord(pts,r=.0021,seg=7,n=14):
    pts=np.array(pts);t=np.linspace(0,1,n);q=np.array([sum(c*p for c,p in zip([(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3],pts)) for u in t]);V=[];Nn=[]
    for i in range(n):
        d=q[min(i+1,n-1)]-q[max(i-1,0)];d/=np.linalg.norm(d);a=np.cross(d,[0,0,1.]);a/=np.linalg.norm(a)+1e-9;b=np.cross(d,a)
        for k in range(seg+1):
            h=k/seg*6.2832;v=a*np.cos(h)+b*np.sin(h);V.append(q[i]+v*r*(1.5 if i>=n-2 else 1));Nn.append(v)
    I=[];m=seg+1
    for i in range(n-1):
        for k in range(seg):a=i*m+k;b=a+m;I+=[[a,a+1,b],[b,a+1,b+1]]
    return np.array(V),np.array(Nn),np.array(I)
'''i=np.argmin(abs(ys-.975));zf=(C[i][1]+np.cos(ang)*(R[i]+.003))[np.argmin(abs(C[i][0]+np.sin(ang)*R[i]))]
for e in([[.004,.972,zf],[.012,.972,zf+.018],[.016,.935,zf+.016],[.017,.900,zf+.012]],[[-.004,.972,zf],[-.014,.975,zf+.018],[-.013,.940,zf+.017],[-.021,.912,zf+.013]]):
    V,Nn,I3=cord(e);sh['I']=np.r_[sh['I'],I3+len(sh['P'])];sh['P']=np.r_[sh['P'],V];sh['N']=np.r_[sh['N'],Nn];sh['T']=np.r_[sh['T'],np.c_[.1+.2*np.arange(len(V))/len(V),.990+.005*(np.arange(len(V))%8)/8]];w=np.zeros((len(V),len(names)));w[:,names.index('Bip01 Pelvis')]=1;sh['W']=np.r_[sh['W'],w]'''
# the skin under the shorts steps back, so that it never shows through
p=B['P'];k=ss((p[:,1]-HEM-.004)/.03)*(1+.7*ss((.84-p[:,1])/.05))*ss((WAIST-.004-p[:,1])/.016)*(abs(p[:,0])<.30);B['P']=p-B['N']*(.012*k)[:,None]
o['shorts']=sh
# the upper chest and the foot of the neck are drawn with the head's picture; they become a part of their own, so they stay when he looks down through his own eyes
h=o['head'];CUT=1.474;low=(h['P'][h['I']][:,:,1].mean(1)<CUT);wd=weld(h['P'])
def pick(m):
    u,i=np.unique(h['I'][m],return_inverse=True);return {k:h[k][u] for k in 'PNTW'}|{'I':i.reshape(-1,3)}
ch=pick(low);E=lambda I:[tuple(e) for t in wd[I] for e in((t[0],t[1]),(t[1],t[2]),(t[2],t[0]))];bd=o['body'];h2={k:np.r_[h[k],bd[k]] for k in 'PNTW'};raw2=np.r_[raw['head'],raw['body']];wd2=weld(raw2);keepI=np.r_[h['I'][low],bd['I']+len(h['P'])]
E2=[tuple(e) for t in wd2[keepI] for e in((t[0],t[1]),(t[1],t[2]),(t[2],t[0]))];S2=set(E2);first={g_:i for i,g_ in reversed(list(enumerate(wd2)))};h=h2
loop=[e for e in E2 if (e[1],e[0]) not in S2 and all(raw2[first[v]][1]>1.435 and abs(raw2[first[v]][0])<.12 for v in e)];c0=np.mean([h['P'][first[a]] for a,_ in loop],0)+[0,.002,0];w0_=np.mean([h['W'][first[a]] for a,_ in loop],0);b0=len(ch['P']);P_=[c0];W_=[w0_];N_=[np.array([0,1.,0])];I_=[]
for a,b in loop:
    q=len(P_);P_+=[h['P'][first[a]],h['P'][first[b]]];W_+=[h['W'][first[a]],h['W'][first[b]]];N_+=[h['N'][first[a]],h['N'][first[b]]];I_.append([b0,b0+q+1,b0+q])
A_=np.array(P_);n_=np.cross(A_[I_[0][1]-b0]-A_[0],A_[I_[0][2]-b0]-A_[0]);I_=np.array(I_)if n_[1]>0 else np.array(I_)[:,::-1];print('neck loop',len(loop),c0)
ch['I']=np.r_[ch['I'],I_,I_[:,::-1]];ch['P']=np.r_[ch['P'],A_];ch['N']=np.r_[ch['N'],np.array(N_)];ch['T']=np.r_[ch['T'],np.c_[.5+A_[:,0]*.9,.63+(A_[:,2]-c0[2])*.9]];ch['W']=np.r_[ch['W'],np.array(W_)]
h=o['head'];o={'head':pick(~low),'chest':ch,'body':o['body'],'shorts':sh}
# ---- write, with the nodes of customer.glb
c,cb=load('/tmp/w/site/models/customer.glb');nm=lambda n:n.get('name','').replace('Bip02','Bip01').replace('_',' ')
J=[nm(c['nodes'][q]) for q in c['skins'][0]['joints']];M=np.array([J.index(n) for n in names])
for n in c['nodes']:n.pop('extras',None)
bin_=b'';bv=[];ac=[]
def put(a,ct,ty,tg=None,mm=False,norm=False):
    global bin_
    bin_+=b'\0'*(-len(bin_)%4);bv.append({'buffer':0,'byteOffset':len(bin_),'byteLength':a.nbytes}|({'target':tg}if tg else{}));bin_+=a.tobytes();x={'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':ty}
    if mm:x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
    if norm:x['normalized']=True
    ac.append(x);return len(ac)-1
pr=[];mats=[]
for k,q in o.items():
    P=q['P']*100;P=np.c_[P[:,0],-P[:,2],P[:,1]].astype(np.float32);n=q['N'];n=np.c_[n[:,0],-n[:,2],n[:,1]].astype(np.float32)
    idx=np.argsort(-q['W'],1)[:,:4];w=np.take_along_axis(q['W'],idx,1);w[w<.004]=0;w/=w.sum(1,keepdims=True);wi=np.round(w*65535).astype(int);wi[:,0]+=65535-wi.sum(1)
    pr.append({'mode':4,'material':len(mats),'attributes':{'POSITION':put(P,5126,'VEC3',34962,True),'NORMAL':put(n,5126,'VEC3',34962),'TEXCOORD_0':put(np.c_[q['T'][:,0],1-q['T'][:,1]].astype(np.float32),5126,'VEC2',34962),'JOINTS_0':put(M[idx].astype(np.uint8),5121,'VEC4',34962),'WEIGHTS_0':put(wi.astype(np.uint16),5123,'VEC4',34962,norm=True)},'indices':put(q['I'].astype(np.uint16).ravel(),5123,'SCALAR',34963)})
    mats.append({'name':'beach_'+k,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}});print(k,len(P),'points',len(q['I']),'triangles',P.min(0),P.max(0))
ib=put(acc(c,cb,c['skins'][0]['inverseBindMatrices']).astype(np.float32),5126,'MAT4');sk=dict(c['skins'][0],inverseBindMatrices=ib)
for n in c['nodes']:
    if 'mesh' in n:n['name']='beach_man'
j={'asset':{'version':'2.0','generator':'build_glb.py; body: Microsoft Rocketbox sports_male_01 (MIT)'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':c['nodes'],'meshes':[{'primitives':pr}],'materials':mats,'skins':[sk],'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(bin_)}]}
s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4);bin_+=b'\0'*(-len(bin_)%4);open(OUT,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(bin_))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(bin_),b'BIN\0')+bin_);print(28+len(s)+len(bin_),'bytes')
