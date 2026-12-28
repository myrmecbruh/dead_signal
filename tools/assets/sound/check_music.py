"""python check_music.py <music folder>"""
import sys,os,numpy as np,soundfile as sf,pyloudnorm as pl
D=sys.argv[1];bad=0
for n in 'title b5 b4 b3 b2 b1 boss surface'.split():
    p=f'{D}/{n}.ogg'
    if not os.path.exists(p): print(n,'MISSING');bad+=1;continue
    y,sr=sf.read(p);q=sf.info(p);e=[];db=lambda v:20*np.log10(v+1e-9);L=len(y)/sr;S=np.abs(np.fft.rfft(y.mean(1)))**2;f=np.fft.rfftfreq(len(y),1/sr);B=[100*S[(f>=a)&(f<b)].sum()/S.sum() for a,b in((20,80),(80,250),(250,1000),(1000,4000),(4000,20000))]
    if (q.format,q.subtype,q.channels,sr)!=('OGG','VORBIS',2,44100): e.append('format')
    if db(np.abs(y).max())>-6: e.append('peak')
    if n!='surface':
        if not 60<=L<=90: e.append('length')
        if n!='title':
            j=np.abs(y[0]-y[-1]).max();d=np.abs(np.diff(y,axis=0)).max();
            if j>d: e.append(f'click {j:.3f}')
            r=[db(np.sqrt((y[a:b]**2).mean())) for a,b in((-sr,None),(0,sr))];
            if abs(r[0]-r[1])>7: e.append(f'level jump {r[1]-r[0]:.1f}')
    w=[db(np.sqrt((y[int(a):int(a+len(y)/8)]**2).mean())) for a in np.arange(8)*len(y)/8]
    if min(w)<-60: e.append('silent stretch')
    print(f'{n:8}{L:6.2f}s peak{db(np.abs(y).max()):6.1f} LUFS{pl.Meter(sr).integrated_loudness(y):6.1f} kbps{os.path.getsize(p)*8/L/1000:4.0f} bands%',*[f'{b:3.0f}' for b in B],'eighths',*[f'{v:.0f}' for v in w],' FAIL '+', '.join(e) if e else '');bad+=len(e)
print('FAIL' if bad else 'PASS',round(sum(os.path.getsize(D+'/'+f) for f in os.listdir(D))/1e6,2),'MB')
