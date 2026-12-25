// Works out the light of the still café by following rays. g++ -O3 -march=native -pthread light.cpp -o light ; ./light <folder with scene.txt, scene.bin> <rays per texel> <rays per point>
// writes light.ppm (big faces, sRGB of light/max), points.ppm (small things, square root of light/max)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
#include <numeric>
#include <cstdint>
#include <array>
using namespace std;typedef float F;
struct V{F x,y,z;V(F a=0,F b=0,F c=0):x(a),y(b),z(c){}V operator+(V o)const{return{x+o.x,y+o.y,z+o.z};}V operator-(V o)const{return{x-o.x,y-o.y,z-o.z};}V operator*(F k)const{return{x*k,y*k,z*k};}V operator*(V o)const{return{x*o.x,y*o.y,z*o.z};}F operator[](int i)const{return i==0?x:i==1?y:z;}};
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}V norm(V a){F l=sqrtf(dot(a,a));return l>0?a*(1/l):V(0,1,0);}
struct Rng{uint64_t s;Rng(uint64_t k):s(k*0x9E3779B97F4A7C15ull+12345){}F f(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>40)*(1.f/16777216);}};
struct Part{int kind,n,t;V al;int solid,two;size_t p,nn,i,uv;};struct Lamp{V p;F w,d;V L;};struct Tri{V a,e1,e2;int part;};struct Node{V lo,hi;int l,n;};
vector<uint8_t>D;vector<Part>P;vector<Lamp>L;vector<Tri>T;vector<Node>B;
int build(vector<int>&id,vector<V>&lo,vector<V>&hi,int a,int b){int me=B.size();B.push_back({});V l(1e9,1e9,1e9),h(-1e9,-1e9,-1e9),cl=l,ch=h;for(int k=a;k<b;k++){int i=id[k];l=V(min(l.x,lo[i].x),min(l.y,lo[i].y),min(l.z,lo[i].z));h=V(max(h.x,hi[i].x),max(h.y,hi[i].y),max(h.z,hi[i].z));V c=(lo[i]+hi[i])*.5f;cl=V(min(cl.x,c.x),min(cl.y,c.y),min(cl.z,c.z));ch=V(max(ch.x,c.x),max(ch.y,c.y),max(ch.z,c.z));}
 B[me].lo=l;B[me].hi=h;int n=b-a;V ex=ch-cl;int ax=ex.x>ex.y?(ex.x>ex.z?0:2):(ex.y>ex.z?1:2);if(n<=4||ex[ax]<1e-7f){B[me].l=a;B[me].n=n;return me;}
 const int K=16;F best=1e30;int bs=-1,ba=ax;for(int x=0;x<3;x++){if(ex[x]<1e-7f)continue;int c[K]={0};V bl[K],bh[K];for(int k=0;k<K;k++){bl[k]=V(1e9,1e9,1e9);bh[k]=V(-1e9,-1e9,-1e9);}for(int k=a;k<b;k++){int i=id[k];F q=((lo[i][x]+hi[i][x])*.5f-cl[x])/ex[x];int s=min(K-1,int(q*K));c[s]++;bl[s]=V(min(bl[s].x,lo[i].x),min(bl[s].y,lo[i].y),min(bl[s].z,lo[i].z));bh[s]=V(max(bh[s].x,hi[i].x),max(bh[s].y,hi[i].y),max(bh[s].z,hi[i].z));}
  auto area=[](V l,V h){V d=h-l;return d.x<0?0.f:d.x*d.y+d.y*d.z+d.z*d.x;};F ra[K];int rc[K];V rl(1e9,1e9,1e9),rh(-1e9,-1e9,-1e9);int cc=0;for(int k=K-1;k>0;k--){rl=V(min(rl.x,bl[k].x),min(rl.y,bl[k].y),min(rl.z,bl[k].z));rh=V(max(rh.x,bh[k].x),max(rh.y,bh[k].y),max(rh.z,bh[k].z));cc+=c[k];ra[k]=area(rl,rh);rc[k]=cc;}
  rl=V(1e9,1e9,1e9);rh=V(-1e9,-1e9,-1e9);cc=0;for(int k=0;k<K-1;k++){rl=V(min(rl.x,bl[k].x),min(rl.y,bl[k].y),min(rl.z,bl[k].z));rh=V(max(rh.x,bh[k].x),max(rh.y,bh[k].y),max(rh.z,bh[k].z));cc+=c[k];F s=area(rl,rh)*cc+ra[k+1]*rc[k+1];if(cc&&rc[k+1]&&s<best){best=s;bs=k;ba=x;}}}
 int m=bs<0?(a+b)/2:partition(id.begin()+a,id.begin()+b,[&](int i){F q=((lo[i][ba]+hi[i][ba])*.5f-cl[ba])/ex[ba];return min(K-1,int(q*K))<=bs;})-id.begin();if(m==a||m==b)m=(a+b)/2;
 B[me].n=0;int l1=build(id,lo,hi,a,m);(void)l1;int r=build(id,lo,hi,m,b);B[me].l=r;return me;}
struct Hit{F t;int i;bool back;};
inline bool slab(const Node&n,V o,V iv,F tm,F&t0){F a=(n.lo.x-o.x)*iv.x,b=(n.hi.x-o.x)*iv.x;F lo=min(a,b),hi=max(a,b);a=(n.lo.y-o.y)*iv.y;b=(n.hi.y-o.y)*iv.y;lo=max(lo,min(a,b));hi=min(hi,max(a,b));a=(n.lo.z-o.z)*iv.z;b=(n.hi.z-o.z)*iv.z;lo=max(lo,min(a,b));hi=min(hi,max(a,b));t0=lo;return hi>=max(lo,0.f)&&lo<tm;}
bool trace(V o,V d,F tm,bool any,Hit&h,Rng&r){V iv(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[96],sp=0;h.t=tm;h.i=-1;F t0;if(!slab(B[0],o,iv,tm,t0))return false;st[sp++]=0;
 while(sp){const int k=st[--sp];const Node&n=B[k];if(n.n){for(int i=n.l;i<n.l+n.n;i++){const Tri&t=T[i];V p=cross(d,t.e2);F det=dot(t.e1,p);if(fabsf(det)<1e-14f)continue;F iv2=1/det;V s=o-t.a;F u=dot(s,p)*iv2;if(u<0||u>1)continue;V q=cross(s,t.e1);F v=dot(d,q)*iv2;if(v<0||u+v>1)continue;F w=dot(t.e2,q)*iv2;if(w>1e-5f&&w<h.t){if(P[t.part].solid==2&&r.f()>.45f)continue;h.t=w;h.i=i;h.back=det<0;if(any)return true;}}}
  else{F a,b;bool x=slab(B[k+1],o,iv,h.t,a),y=slab(B[n.l],o,iv,h.t,b);if(x&&y){if(a<b){st[sp++]=n.l;st[sp++]=k+1;}else{st[sp++]=k+1;st[sp++]=n.l;}}else if(x)st[sp++]=k+1;else if(y)st[sp++]=n.l;}}
 return h.i>=0;}
const V SUN=norm(V(-7.4f,7.9f,11.4f)),SUNE=V(4.2f,3.40f,2.32f);
V sky(V d){if(d.y<0)return V(.12f,.20f,.34f);F k=powf(d.y,.5f);V a(1.15f,1.40f,1.75f),b(.40f,.68f,1.45f);return a*(1-k)+b*k;}
V dirOn(V n,Rng&r){F a=r.f()*6.2831853f,u=r.f(),s=sqrtf(u);V t=norm(fabsf(n.y)<.9f?cross(n,V(0,1,0)):cross(n,V(1,0,0))),b=cross(n,t);return norm(t*(cosf(a)*s)+b*(sinf(a)*s)+n*sqrtf(1-u));}
V lampsAt(V p,V n,Rng&r){V e;Hit h;/* one lamp by weight, unshadowed estimate first */F w[32],s=0;int m=L.size();for(int i=0;i<m;i++){V d=L[i].p-p;F l2=dot(d,d);F c=max(0.f,dot(n,d)+.35f*sqrtf(L[i].w*L[i].d+.01f)),cl=max(0.f,d.y);w[i]=(L[i].L.x*L[i].w*L[i].d*c*cl)/(l2*l2+1e-4f);s+=w[i];}if(s<=0)return e;F q=r.f()*s;int k=0;while(k<m-1&&q>w[k]){q-=w[k];k++;}if(w[k]<=0)return e;
 V t=L[k].p+V((r.f()-.5f)*L[k].w,0,(r.f()-.5f)*L[k].d),d=t-p;F l2=dot(d,d),l=sqrtf(l2);d=d*(1/l);F c=dot(n,d),cl=d.y;if(c<=0||cl<=0)return e;if(trace(p+n*.0012f,d,l-.004f,true,h,r))return e;return L[k].L*(min(c*cl*L[k].w*L[k].d/max(l2,.0004f),60.f)*s/w[k]);}
V nrm(int i){return norm(cross(T[i].e1,T[i].e2));}
bool sunAt(V p,V n,Rng&r){if(dot(n,SUN)<=0)return false;Hit h;V d=norm(SUN+V(r.f()-.5f,r.f()-.5f,r.f()-.5f)*.012f);return !trace(p+n*.0012f,d,200,true,h,r);}
/* light arriving at p, all but the sun itself, which the game draws; inside: how many rays start under another thing */
V gather(V p,V n,int N,Rng&r,F&inside){V sum;int in=0;for(int s=0;s<N;s++){V e=lampsAt(p,n,r);V o=p,nn=n,w(1,1,1);for(int b=0;b<5;b++){V d=dirOn(nn,r);Hit h;if(!trace(o+nn*.0012f,d,300,false,h,r)){/* indoors the sky is only there through the door */bool open=o.z>6.25f||p.y>3.2f;if(!open&&d.z>0){F k=(6.3f-o.z)/d.z;open=fabsf(o.x+d.x*k)<1.3f&&o.y+d.y*k<2.75f;}if(open)e=e+w*sky(d)*3.14159265f;break;}const Part&q=P[T[h.i].part];if(h.back&&!q.two&&q.solid!=2){if(b==0&&h.t<.06f)in++;break;}
   V g=nrm(h.i);if(dot(g,d)>0)g=g*-1;o=o+nn*.0012f+d*h.t;nn=g;w=w*q.al;if(b>1){F m=max(w.x,max(w.y,w.z));if(r.f()>m)break;w=w*(1/m);}V le=lampsAt(o,nn,r);if(sunAt(o,nn,r))le=le+SUNE*dot(nn,SUN);{V x=w*le;F m=max(x.x,max(x.y,x.z));if(m>7)x=x*(7/m);e=e+x;}}
  F m=max(e.x,max(e.y,e.z));if(m>26)e=e*(26/m);sum=sum+e;}inside=F(in)/N;return sum*(1.f/N);}
template<class X>void par(int n,X f){atomic<int>k{0};vector<thread>t;int c=thread::hardware_concurrency();for(int i=0;i<c;i++)t.emplace_back([&]{for(;;){int a=k.fetch_add(512);if(a>=n)break;for(int j=a;j<min(n,a+512);j++)f(j);}});for(auto&x:t)x.join();}
int main(int c,char**v){string dir=v[1];int RT=atoi(v[2]),RP=atoi(v[3]);FILE*f=fopen((dir+"/scene.txt").c_str(),"r");int S,pts,ch,nl,np;F mx;if(fscanf(f,"%d %f %d %d %d",&S,&mx,&pts,&ch,&nl)!=5)return 1;L.resize(nl);for(auto&l:L)if(fscanf(f,"%f %f %f %f %f %f %f %f",&l.p.x,&l.p.y,&l.p.z,&l.w,&l.d,&l.L.x,&l.L.y,&l.L.z)!=8)return 1;if(fscanf(f,"%d",&np)!=1)return 1;P.resize(np);for(auto&p:P)if(fscanf(f,"%d %d %d %f %f %f %d %d %zu %zu %zu %zu",&p.kind,&p.n,&p.t,&p.al.x,&p.al.y,&p.al.z,&p.solid,&p.two,&p.p,&p.nn,&p.i,&p.uv)!=12)return 1;fclose(f);
 f=fopen((dir+"/scene.bin").c_str(),"rb");fseek(f,0,SEEK_END);D.resize(ftell(f));rewind(f);if(fread(D.data(),1,D.size(),f)!=D.size())return 1;fclose(f);
 auto pos=[&](const Part&p,int i){F*q=(F*)&D[p.p]+i*3;return V(q[0],q[1],q[2]);};auto nor=[&](const Part&p,int i){F*q=(F*)&D[p.nn]+i*3;return V(q[0],q[1],q[2]);};
 {vector<Tri>t0;for(int k=0;k<np;k++){auto&p=P[k];if(!p.solid)continue;uint32_t*ix=(uint32_t*)&D[p.i];for(int i=0;i<p.t;i++){V a=pos(p,ix[i*3]),b=pos(p,ix[i*3+1]),e=pos(p,ix[i*3+2]);t0.push_back({a,b-a,e-a,k});}}vector<int>id(t0.size());iota(id.begin(),id.end(),0);vector<V>lo(t0.size()),hi(t0.size());for(size_t i=0;i<t0.size();i++){V a=t0[i].a,b=a+t0[i].e1,e=a+t0[i].e2;lo[i]=V(min({a.x,b.x,e.x}),min({a.y,b.y,e.y}),min({a.z,b.z,e.z}));hi[i]=V(max({a.x,b.x,e.x}),max({a.y,b.y,e.y}),max({a.z,b.z,e.z}));}B.reserve(t0.size()*2);build(id,lo,hi,0,id.size());T.resize(t0.size());for(size_t i=0;i<id.size();i++)T[i]=t0[id[i]];}
 fprintf(stderr,"%zu triangles, %zu boxes\n",T.size(),B.size());
 /* small things: one value for every corner; the same place and direction is only worked out once */
 {struct Q{V p,n;int two;};vector<Q>q;for(auto&p:P)if(p.kind==0)for(int i=0;i<p.n;i++)q.push_back({pos(p,i),norm(nor(p,i)),p.two});vector<V>o(q.size());vector<int>same(q.size());for(size_t i=0;i<q.size();i++)same[i]=i;
  {vector<int>s(q.size());iota(s.begin(),s.end(),0);auto key=[&](int i){auto&a=q[i];return array<int,6>{int(a.p.x*2000),int(a.p.y*2000),int(a.p.z*2000),int(a.n.x*12),int(a.n.y*12),int(a.n.z*12)};};sort(s.begin(),s.end(),[&](int a,int b){return key(a)<key(b);});for(size_t i=1;i<s.size();i++)if(key(s[i])==key(s[i-1]))same[s[i]]=same[s[i-1]];}
  par(q.size(),[&](int i){if(same[i]!=i)return;Rng r(i+7);F in;V e=gather(q[i].p,q[i].n,RP,r,in);if(q[i].two){F i2;V b=gather(q[i].p,q[i].n*-1,RP/2,r,i2);e=in>.5f?b:i2>.5f?e:(e+b)*.5f;}else if(in>.5f){F i2;V b=gather(q[i].p,q[i].n*-1,RP/2,r,i2);if(i2<.3f)e=b;}o[i]=e;});for(size_t i=0;i<q.size();i++)o[i]=o[same[i]];
  int W=1024,H=(q.size()+W-1)/W;vector<uint8_t>im(W*H*3);for(size_t i=0;i<q.size();i++)for(int k=0;k<3;k++)im[i*3+k]=min(255.f,sqrtf(max(0.f,o[i][k])/mx)*255+.5f);f=fopen((dir+"/points.ppm").c_str(),"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);fwrite(im.data(),1,im.size(),f);fclose(f);fprintf(stderr,"%zu points\n",q.size());}
 /* big faces */
 vector<V>tp(S*S),tn(S*S),tc(S*S);vector<uint8_t>on(S*S);vector<int>face(S*S,-1);int nf=0;for(auto&p:P)if(p.kind==1){F*uv=(F*)&D[p.uv];uint32_t*ix=(uint32_t*)&D[p.i];for(int i=0;i<p.t;i++,nf++){int a=ix[i*3],b=ix[i*3+1],e=ix[i*3+2];F ax=uv[a*2]*S,ay=uv[a*2+1]*S,bx=uv[b*2]*S,by=uv[b*2+1]*S,cx=uv[e*2]*S,cy=uv[e*2+1]*S;F det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(fabsf(det)<1e-9f)continue;
   int x0=max(0,int(min({ax,bx,cx})-1)),x1=min(S-1,int(max({ax,bx,cx})+1)),y0=max(0,int(min({ay,by,cy})-1)),y1=min(S-1,int(max({ay,by,cy})+1));V pa=pos(p,a),pb=pos(p,b),pc=pos(p,e),na=nor(p,a),nb=nor(p,b),nc=nor(p,e);F l1=hypotf(bx-ax,by-ay),l2=hypotf(cx-ax,cy-ay),l3=hypotf(cx-bx,cy-by),D2=fabsf(det);
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){F px=x+.5f,py=y+.5f;F u=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/det,w=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/det,t=1-u-w;F e1=u*D2/l2,e2=w*D2/l1,e3=t*D2/l3;F m=min({e1,e2,e3});if(m<-.75f)continue;int k=y*S+x;if(on[k]==2)continue;if(on[k]==1&&m<0)continue;u=max(0.f,u);w=max(0.f,w);t=max(0.f,t);F s=1/(u+w+t);u*=s;w*=s;t*=s;tp[k]=pa*t+pb*u+pc*w;tn[k]=norm(na*t+nb*u+nc*w);if(p.two)face[k]=-2;on[k]=m>=0?2:1;}}}
 vector<F>bad(S*S);par(S*S,[&](int k){if(!on[k])return;Rng r(k+99991);V e=gather(tp[k],tn[k],RT,r,bad[k]);if(face[k]==-2){F i2;V b=gather(tp[k],tn[k]*-1,RT/2,r,i2);e=bad[k]>.5f?b:i2>.5f?e:(e+b)*.5f;}tc[k]=e;});
 long used=0;for(auto a:on)used+=a>0;fprintf(stderr,"%.0f%% of the picture used\n",100.*used/(double)(S*S));
 /* spots that lie under something: borrow from the neighbours; then smooth the grain where neighbours agree in place and direction */
 for(int k=0;k<S*S;k++)if(on[k]&&bad[k]>.45f)on[k]=3;
 vector<V>a=tc,b(S*S),gd(S*S);for(int it=0,st=1;it<4;it++,st*=2){par(S*S,[&](int k){if(!on[k])return;int x=k%S,y=k/S;F s=0,w=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=S||Y>=S)continue;int q=Y*S+X;if(!on[q]||on[q]==3)continue;V d=tp[q]-tp[k];if(dot(tn[q],tn[k])<.9f||dot(d,d)>.05f)continue;s+=a[q].x+a[q].y+a[q].z;w+=1;}gd[k].x=w>0?s/w:0;});par(S*S,[&](int k){if(!on[k]||on[k]==3){b[k]=a[k];return;}int x=k%S,y=k/S;V s;F w=0;F l0=gd[k].x;static const F K[3]={.375f,.25f,.0625f};for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i*st,Y=y+j*st;if(X<0||Y<0||X>=S||Y>=S)continue;int q=Y*S+X;if(!on[q]||on[q]==3)continue;V d=tp[q]-tp[k];if(dot(d,d)>.02f*st*st||dot(tn[q],tn[k])<.9f)continue;F l=gd[q].x,z=fabsf(l-l0)/(.13f*(l0+.15f));F g=K[abs(i)]*K[abs(j)]*expf(-z*z);s=s+a[q]*g;w+=g;}b[k]=w>0?s*(1/w):a[k];});swap(a,b);}
 vector<uint8_t>m(S*S);for(int k=0;k<S*S;k++)m[k]=on[k]&&on[k]!=3;for(int it=0;it<10;it++){vector<uint8_t>m2=m;for(int y=0;y<S;y++)for(int x=0;x<S;x++){int k=y*S+x;if(m[k])continue;V s;int n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=S||Y>=S)continue;int q=Y*S+X;if(m[q]){s=s+a[q];n++;}}if(n){a[k]=s*(1.f/n);m2[k]=1;}}m=m2;}
 vector<uint8_t>im(S*S*3);Rng r(3);for(int k=0;k<S*S;k++)for(int q=0;q<3;q++){F e=min(1.f,max(0.f,a[k][q]/mx));F s=e<=.0031308f?e*12.92f:1.055f*powf(e,1/2.4f)-.055f;im[k*3+q]=min(255.f,max(0.f,s*255+r.f()));}f=fopen((dir+"/light.ppm").c_str(),"wb");fprintf(f,"P6\n%d %d\n255\n",S,S);fwrite(im.data(),1,im.size(),f);fclose(f);return 0;}
