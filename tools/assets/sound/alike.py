"""How alike do the sounds seem? python alike.py <sfx folder>. Compares tone colour (24 ear-spaced bands), how it moves, loudness shape and noisiness; 1 = same."""
import sys,os,re,numpy as np,soundfile as sf
D=sys.argv[1];F={}
fb=np.geomspace(60,14000,25)
for f in sorted(os.listdir(D)):
    n=re.sub(r'_[23]\.ogg$|_1\.ogg$|\.ogg$','',f)
    if n in F or n=='amb_hum': continue
    y,sr=sf.read(D+'/'+f);w=512;p=np.concatenate([y,np.zeros(w)]);H=np.stack([p[i:i+w]*np.hanning(w) for i in range(0,len(y),256)]);S=np.abs(np.fft.rfft(H,2048))**2;q=np.fft.rfftfreq(2048,1/sr)
    B=np.stack([S[:,(q>=a)&(q<b)].sum(1) for a,b in zip(fb,fb[1:])],1);T=B.sum(0);col=10*np.log10(T/T.sum()+1e-4);E=B.sum(1);E/=E.max()
    env=10*np.log10(np.interp(np.linspace(0,1,16),np.linspace(0,1,len(E)),E)+1e-4);cen=(B*np.log2(fb[:-1])).sum(1)/B.sum(1).clip(1e-12);mv=np.interp(np.linspace(0,1,8),np.linspace(0,1,len(cen)),cen)
    G=S.mean(0)[(q>100)&(q<9000)]+1e-12;flat=np.exp(np.log(G).mean())/G.mean()
    F[n]=(col,env,mv,np.log10(flat),np.log2(len(y)/sr))
N=list(F);d=lambda a,b:np.sqrt((np.sqrt(((a[0]-b[0])**2).mean())/9)**2+(np.sqrt(((a[1]-b[1])**2).mean())/12)**2+(np.sqrt(((a[2]-b[2])**2).mean())/1.2)**2+((a[3]-b[3])/.6)**2+((a[4]-b[4])/1.2)**2)
P=sorted((d(F[a],F[b]),a,b) for i,a in enumerate(N) for b in N[:i])
print('closest pairs:',', '.join(f'{a}/{b} {x:.2f}' for x,a,b in P[:22]));print('median distance',round(float(np.median([p[0] for p in P])),2))
near={n:min(x for x,a,b in P if n in(a,b)) for n in N};print('nearest neighbour:',{k:round(float(v),2) for k,v in sorted(near.items(),key=lambda z:z[1])})
