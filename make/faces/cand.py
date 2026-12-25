from prev import *;from concurrent.futures import ProcessPoolExecutor
k,*seeds=sys.argv[1:];z=dict(np.load('ict.npz'));n=z['n'];I=z['I'];r=np.load(f'reg_{k}.npz');m=dict(np.load(f'map_{k}.npz'));T=r['T'];im=cv2.imread(f'/home/user/work/site0/tex/{k}_head.jpg')
def f(sd):
    w=np.random.default_rng(sd).normal(0,1,100)*.95;G=n+np.tensordot(w,I,1)+.45*(z['browDown_L']+z['browDown_R'])+.25*(z['eyeSquint_L']+z['eyeSquint_R'])+.2*(z['mouthPress_L']+z['mouthPress_R']);P=(G/100-r['ca'])*r['s']+r['cb'];P=P[:11248];U=uvc(T,P,m)
    a=np.hstack([render(P,T,U,im,.0,260,330,1200),render(P,T,U,im,.8,260,330,1200)]);cv2.putText(a,str(sd),(8,30),0,.9,(0,255,255),2);return a
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:R=list(e.map(f,range(int(seeds[0]),int(seeds[1]))))
    cv2.imwrite(f'/tmp/cn/out/cand_{k}_{seeds[0]}.jpg',np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]))
