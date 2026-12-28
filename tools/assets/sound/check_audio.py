"""python check_audio.py <sfx folder>"""
import sys,os,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,correlate
from sfx import LEN,R
D=sys.argv[1];bad=0;G={};W=butter(1,[250,9000],'band',fs=44100,output='sos')
for n,(t,_) in R.items():
    for i in range(t):
        f=n if t==1 else f'{n}_{i+1}';e=[];p=f'{D}/{f}.ogg'
        if not os.path.exists(p): print(f,'MISSING');bad+=1;continue
        q=sf.info(p);y,_r=sf.read(p);G.setdefault(n,[]).append(y)
        if (q.format,q.subtype,q.channels,q.samplerate)!=('OGG','VORBIS',1,44100): e.append(str(q))
        db=lambda v:20*np.log10(v+1e-9);k=db(np.abs(resample_poly(y,4,1)).max());l=10*np.log10(np.convolve(sosfilt(W,y)**2,np.ones(2205)/2205).max()+1e-12);on=np.nonzero(np.abs(y)>.08*np.abs(y).max())[0][0]/44.1
        S=np.abs(np.fft.rfft(y))**2;h=np.fft.rfftfreq(len(y),1/44100);B=[10*np.log10(S[(h>=a)&(h<b)].sum()/S.sum()+1e-9) for a,b in((30,150),(150,600),(600,2500),(2500,16000))]
        if k>-.95 or (k<-1.6 and l<-12.7): e.append(f'peak {k:.2f}')
        if len(y)/44100>LEN[n]+.01 or len(y)/44100<LEN[n]*(.25 if n[:2]=='ui' else .5): e.append('length')
        if n!='amb_hum':
            if db(np.abs(y[-60:]).max())>-45: e.append('ends abruptly')
            if on>30 and n not in('swing','dash','breach','boss_in','lance_charge','floor_up','spike','dash'): e.append(f'late {on:.0f} ms')
            if not -19<l<-9: e.append(f'loudness {l:.1f}')
            if max(B[1:])<-10: e.append('nothing for small speakers')
        else:
            if len(y)!=8*44100: e.append('loop length')
            j=abs(y[0]-y[-1]);
            if j>np.abs(np.diff(y)).max()*1.1: e.append(f'loop click {j:.3f}')
        print(f'{f:15}{len(y)/44100:6.2f}s of {LEN[n]:<4} peak{k:6.2f} loud{l:6.1f} bands',*[f'{b:4.0f}' for b in B],'  FAIL '+', '.join(e) if e else '');bad+=len(e)
for n,v in G.items():
    for i in range(len(v)):
        for j in range(i):
            m=min(len(v[i]),len(v[j]));c=np.abs(correlate(v[i][:m],v[j][:m],method='fft')).max()/np.sqrt((v[i][:m]**2).sum()*(v[j][:m]**2).sum())
            if c>.95: print(n,'takes alike',round(c,2));bad+=1
print('FAIL' if bad else 'PASS',bad,round(sum(os.path.getsize(D+'/'+f) for f in os.listdir(D))/1e6,2),'MB')
