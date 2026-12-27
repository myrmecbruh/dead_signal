"""Dead Signal surface textures, step 1: tileable height + paint maps at 1024 px. Usage: python textures.py <work folder> [names]
Step 2 (textures_ps.jsx, run in Photoshop) sharpens and shrinks them to 256 px across the seams."""
import sys,zlib,struct,os,numpy as np
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from scipy.spatial import cKDTree
W=sys.argv[1]; N=1024; os.makedirs(W,exist_ok=True)
Y,X=(np.mgrid[0:N,0:N]+.5)/N
def png(p,a):
    a=np.clip(a*255+.5,0,255).astype(np.uint8); c=1 if a.ndim==2 else 3; raw=b''.join(b'\0'+r.tobytes() for r in a)
    k=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',a.shape[1],a.shape[0],8,0 if c==1 else 2,0,0,0))+k(b'IDAT',zlib.compress(raw,6))+k(b'IEND',b''))
b=lambda a,s:gf(a,s,mode='wrap')
def n01(a): return (a-a.min())/(a.max()-a.min())
def noise(seed,s): a=b(np.random.default_rng(seed).standard_normal((N,N)),s); return a/a.std()
def fbm(seed,s,o=5): return sum(noise(seed+i,(np.array(s)/2**i)+.3)*.55**i for i in range(o))/1.6
def ss(a,lo,hi): t=np.clip((a-lo)/(hi-lo),0,1); return t*t*(3-2*t)
wd=lambda a,c:np.abs((a-c+.5)%1-.5)                       # wrapped distance
def rivets(pts,r): return sum(ss(-np.hypot(wd(X,x),wd(Y,y)),-r,-r*.45) for x,y in pts)
def scratches(seed,n,L=(.05,.25),ang=None):
    r=np.random.default_rng(seed); o=np.zeros((N,N))
    for _ in range(n):
        x,y=r.random(2); a=r.uniform(0,np.pi) if ang is None else ang+r.normal(0,.12); l=r.uniform(*L); m=int(l*N*1.5); t=np.linspace(0,l,m); c=r.uniform(-1.2,1.2)
        i=((y+np.sin(a+c*t)*t)*N).astype(int)%N; j=((x+np.cos(a+c*t)*t)*N).astype(int)%N; v=r.uniform(.3,1)*np.sin(np.pi*np.linspace(0,1,m))
        np.maximum.at(o,(i,j),v)
    return np.clip(b(o,1.3)*3,0,1)
def light(h,k):   # soft light from the top left plus shade in the hollows; h in pixels
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2
    s=(gx*.5+gy*.8)*k/np.sqrt(1+gx**2+gy**2); return np.clip(s,-.3,.3)+np.clip((h-b(h,14))*.018,-.22,.1)
def save(n,h,alb,k=.3,mean=.55,lo=.2,hi=.86,nrm=0):
    v=alb+light(h,k); v=v-v.mean()+mean
    v=np.where(v<mean,mean-(mean-lo)*np.tanh((mean-v)/(mean-lo)),mean+(hi-mean)*np.tanh((v-mean)/(hi-mean)))
    png(f'{W}/{n}_src.png',v)
    if nrm:
        q=b(h,2).reshape(256,4,256,4).mean((1,3))/4*nrm; gx=(np.roll(q,-1,1)-np.roll(q,1,1))/2; gy=(np.roll(q,-1,0)-np.roll(q,1,0))/2
        z=np.ones_like(q); l=np.sqrt(gx**2+gy**2+1); png(f'{W}/{n}_n.png',np.stack([-gx/l,gy/l,z/l],-1)*.5+.5)
edge=np.minimum(wd(X,0),wd(Y,0))
grime=fbm(1,90); fine=fbm(20,7,3)
# --- worn steel deck plate: 8x8 raised treads, seam, rivets
def floor_plate():
    u,v=X*8,Y*8; i,j=np.floor(u),np.floor(v); s=np.where((i+j)%2==0,1,-1); p,q=u%1-.5,v%1-.5
    a,c=(p+s*q)*.7071,(p-s*q)*.7071; tread=ss(-(np.abs(a)/.46+(c/.17)**2),-1.,-.62); inner=ss(edge,.052,.06); tread*=inner
    rv=rivets([(x,y) for x in(.03,.97) for y in(.14,.38,.62,.86)]+[(y,x) for x in(.03,.97) for y in(.14,.38,.62,.86)],.014)
    seam=1-ss(edge,.003,.008); wear=ss(fbm(40,110),-.3,1.3); h=tread*9*(1-.45*wear)+rv*9-seam*14+inner*-2+fine*.35
    sc=scratches(5,90); alb=.5+tread*(.06+.16*wear)+rv*.05-seam*.25-ss(grime,.2,1.8)*.16*(1-.6*tread)+fine*.018+sc*.16-ss(fbm(60,30),1.2,2)*.12
    save('floor_plate',h,alb,nrm=1.6)
# --- bar grating: 12 bars, 4 cross rods, dark gaps
def floor_grate():
    fr=1-ss(edge,.026,.032); bar=ss(-np.abs((X*12)%1-.5),-.25,-.17); rod=ss(-np.abs((Y*4)%1-.5),-.075,-.05); m=np.maximum(np.maximum(bar,rod*.9),fr)
    h=m*16+ss(edge,.003,.009)*4+fine*.3; wear=ss(fbm(44,80),-.4,1.4)
    alb=.17+m*.46+bar*wear*.12-(rod*(1-bar))*.08-ss(grime,.3,1.8)*.1*m+fine*.018*m+scratches(8,60)*.1*m-(1-ss(edge,.002,.006))*.3
    save('floor_grate',h,alb,k=.2,mean=.5,lo=.1,nrm=.8)
# --- worn rubber matting: 4x4 checker with studs
def floor_check():
    u,v=X*4,Y*4; ck=((np.floor(u)+np.floor(v))%2); g=np.minimum(np.abs(u%1-.5),1); e=np.minimum(.5-np.abs(u%1-.5),.5-np.abs(v%1-.5)); gap=1-ss(e,.012,.035)
    d=np.hypot((u*4)%1-.5,(v*4)%1-.5); wear=ss(fbm(71,70),-.2,1.2); stud=ss(-d,-.36,-.26)*(1-.7*wear)*(1-gap)
    chip=ss(fbm(77,16,4)+(.1-e)*9,1.35,1.6)*(e<.16); h=stud*6-gap*9-chip*5+fine*.3
    alb=.38+ck*.26+stud*.04+wear*.05-gap*.18-chip*.13-ss(grime,.2,1.7)*.12+fine*.02+scratches(9,50)*.09
    save('floor_check',h,alb,k=.24,mean=.52)
# --- riveted wall panel: two panels across, rail at a third, chipped paint, dark foot
def wall_panel():
    vx=np.minimum(wd(X,0),wd(X,.5)); hy=np.minimum(wd(Y,0),wd(Y,.64)); e=np.minimum(vx,hy); seam=1-ss(e,.003,.008); bev=ss(e,.008,.022)
    P=[(x+dx,y) for x in(0,.5) for dx in(.032,.468) for y in(.05,.17,.29,.41,.53,.69,.82,.95)]+[(x,y) for x in(.14,.25,.36,.64,.75,.86) for y in(.035,.605,.675,.965)]
    rv=rivets(P,.012); rib=sum(ss(-np.abs(Y-c),-.022,-.014) for c in(.76,.82,.88))*ss(vx,.075,.085)
    f=fbm(91,34,6)+(1-ss(e,.0,.07))*.8+ss(Y,.6,1)*.5; chip=ss(f,1.5,1.58); rim=ss(f,1.36,1.5)-chip; run=ss(b(np.random.default_rng(3).standard_normal((N,N)),(120,5))*24,.7,2)*ss(Y,.05,.6)
    h=bev*5-seam*9+rv*8+rib*6-chip*4+fine*.25; grad=.12-.3*ss(Y,.1,1)*ss(1-Y,0,.006)
    alb=.56+grad+rv*.03-seam*.24-chip*.2+rim*.12-run*.09-ss(grime,.3,1.8)*.07+fine*.013+scratches(12,45)*.08
    save('wall_panel',h,alb,mean=.54,nrm=1.6)
def concrete():
    r=np.random.default_rng(14); o=np.zeros((N,N))
    for k,(n,lo,hi) in enumerate(((90,.006,.016),(500,.002,.006))):
        p=r.random((n,2)); d,i=cKDTree(p,boxsize=1).query(np.stack([(X+noise(100+k,9)*.0015)%1,(Y+noise(102+k,9)*.0015)%1],-1)); R=r.uniform(lo,hi,n)[i]; o=np.maximum(o,ss(-d/R,-1,-.55))
    st=ss(fbm(110,120),.4,.62)*.09+ss(fbm(120,60),.9,1.0)*.08; cr=ss(-np.abs(fbm(130,75,6)),-.022,-.004)*ss(noise(140,90),.2,.9)
    h=fbm(150,18,5)*1.6-o*9-cr*7; save('concrete',h,.55+fbm(160,60)*.045+fine*.025-o*.13-st-cr*.17,k=.26,mean=.55)
def rail_metal():
    r=np.random.default_rng(17).standard_normal((N,N)); br=b(r,(.8,60)); br/=br.std(); br2=b(np.random.default_rng(18).standard_normal((N,N)),(4,150)); br2/=br2.std()
    f=fbm(170,15,5); rust=ss(f,1.7,1.85); halo=ss(f,1.3,1.7); save('rail_metal',br*.3-rust*3+fine*.2,.6+br*.03+br2*.045-rust*.2-halo*.07+scratches(19,40,ang=0.)*.1,mean=.58)
def noise_detail(): save('noise_detail',np.zeros((N,N)),.55+fbm(180,70,6)*.045-ss(fbm(190,40),.7,1.6)*.05,mean=.55,lo=.35,hi=.75)
ALL=dict(floor_plate=floor_plate,floor_grate=floor_grate,floor_check=floor_check,wall_panel=wall_panel,concrete=concrete,rail_metal=rail_metal,noise_detail=noise_detail)
if __name__=='__main__':   # no names: all of them, three at a time
    if sys.argv[2:]: [ALL[n]() for n in sys.argv[2:]]
    else:
        import subprocess; from concurrent.futures import ThreadPoolExecutor
        list(ThreadPoolExecutor(3).map(lambda n:subprocess.run([sys.executable,__file__,W,n],check=True),ALL))
