"""Dead Signal music. python music.py <work folder> <out folder> <track>...   (tracks: title b5 b4 b3 b2 b1 boss surface; add --mix to redo only the export)
Written in REAPER with Surge XT factory patches. The floor tracks share D minor, 90 BPM, 24 bars and the same chords, so the game can crossfade at the same playback time."""
import sys,os,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
from rp import *
OVER=2.;A=[a for a in sys.argv[1:] if a!='--mix'];W,OUT=map(os.path.abspath,A[:2]);os.makedirs(W,exist_ok=True);os.makedirs(OUT,exist_ok=True)
CH=[(38,[50,57,60,65]),(34,[50,53,57,62]),(43,[50,55,58,62]),(38,[50,57,64,65]),(41,[53,57,60,64]),(33,[52,55,57,61])]   # Dm7 Bbmaj7 Gm Dm9 F A7, four bars each
chords=lambda v=70,o=0,n=4:[(c*16,16.1,p+o,v) for c,(_,ch) in enumerate(CH) for p in ch[:n]]
top=lambda v,o=12:[(c*16,16.1,p+o,v) for c,(_,ch) in enumerate(CH) for p in ch[-2:]]
roots=lambda v,o=0:[(c*16,16.1,b+o,v) for c,(b,_) in enumerate(CH)]
drone=[(0,96.1,26,80),(0,96.1,38,60)]
hiss=[(b*16,16.2,60,60) for b in range(6)]
def arp(step,v,o=12,seed=5,rest=.15,ln=.8):
    r=np.random.default_rng(seed);n=[]
    for c,(_,ch) in enumerate(CH):
        t=[p+o for p in ch]+[ch[0]+o+12]
        for i in range(int(16/step)):
            if r.random()>rest: n.append((c*16+i*step,step*ln,t[[0,2,1,3,4,3,1,2][i%8]],v+int(r.integers(-8,8))+(8 if i%8==0 else 0)))
    return n
MEL=[(1,1.5,77),(2.5,.5,76),(3,3,74),(17,1,74),(18,1,77),(19,4,81),(33,1.5,79),(34.5,.5,77),(35,4,74),(49,1,76),(50,1,77),(51,5,81),(65,1,84),(66,1,81),(67,3,79),(71,2,77),(81,1,76),(82,1,79),(83,4,81),(88,3,76),(92,3,73)]
mel=lambda v,d=0,o=0,part=None:[(a+d,l,p+o,v) for i,(a,l,p) in enumerate(MEL) if part is None or i%4 in part]
pulse=lambda every,v,p=26:[(b,.6,p,v) for b in np.arange(0,96,every)]
roll=[(c*16+i/2,.42,CH[c][0]+(0 if i%8 in(0,3,6) else 12 if i%8 in(2,7) else 7),[104,56,74,92,54,70,88,60][i%8]) for c in range(6) for i in range(32)]
B2=[38,38,39,37]*2;BC=[[50,53,57,62],[50,53,57,60],[51,55,58,63],[49,52,57,58]]*2   # boss: Dm Dm7 Eb A7b9, 120 BPM, 32 bars
bb=[(c*16+s/4,.2,B2[c]-(0 if s%16 not in(6,14) else -12),108 if s%4==0 else 78 if s%4==2 else 60) for c in range(8) for s in range(64) if s%4!=1 or s%16==13]
# name: bpm, bars, loudness target, tape wow, {track: (patch, volume dB, notes)}
SONG={
'title':(66,18,-24,1.6,{'pad':('Pads/MKS-70 Warm Pad',-4,[(c*12,12.1,p,66) for c,ch in enumerate([[50,57,60,65],[50,53,57,62],[50,55,58,62],[50,57,64,65],[53,57,60,64],[52,57,62,64]]) for p in ch]),'air':('Pads/Distant',-9,[(24,24.1,77,50),(48,24.1,81,50)]),'drone':('Basses/Eighties Drone',-13,[(0,72.1,26,70)]),
  'card':('Leads/Sine Lead',-21,[(a,l,p,70) for a,l,p in((2,6,81),(14,6,81),(26,6,81),(38,6,79),(50,6,81),(62,6,76))]),'pluck':('Plucks/Soft Space Oboe Pops',-9,[(9,1,74,56),(10,2,77,52),(21,1,72,54),(22,2,74,50),(33,1,74,54),(34.5,2,70,50),(45,1,76,56),(46,2,77,52),(57,1,79,54),(58,2,76,50),(69,1,74,50)])}),
'b5':(90,24,-29,1.2,{'drone':('Basses/Eighties Drone',-6,drone),'hiss':('FX/Radio Noise',-26,hiss),'pulse':('Percussion/Synth Tom 3',-17,pulse(8,70,33)),'air':('Pads/Well',-19,top(46,0))}),
'b4':(90,24,-26,1.1,{'drone':('Basses/Eighties Drone',-9,drone),'hiss':('FX/Radio Noise',-24,hiss),'pad':('Pads/Semihaunt',-11,chords(62,0,3)),'arp':('Plucks/Lo-Fi Pluck',-13,arp(1.5,58)),'pulse':('Percussion/Synth Tom 3',-18,pulse(4,70,33))}),
'b3':(90,24,-23,1.,{'drone':('Basses/Eighties Drone',-11,drone),'roll':('Basses/FM Bass 1',-10,roll),'pad':('Pads/Semihaunt',-9,chords(68)),'arp':('Plucks/Lo-Fi Pluck',-17,arp(1,54,seed=6,rest=.3)),'kick':('Percussion/Kick Tech 1',-13,[(b*4+q,.2,48,v) for b in range(24) for q,v in((0,96),(1.5,66),(2.5,82))]),'tick':('Plucks/Simple Waveguide',-23,[(s/2,.1,86,58 if s%4==2 else 36) for s in range(192) if s%8!=5])}),
'b2':(90,24,-23,1.,{'drone':('Basses/Eighties Drone',-13,roots(66,0)),'pad':('Pads/Ghost Pad',-10,chords(66)),'mel':('Plucks/Soft Space Oboe Pops',-6,mel(76)),'echo':('Plucks/Fog',-14,mel(58,.75)),'ghost':('Pads/Distant',-15,mel(54,1.5,-12)),'arp':('Plucks/Lo-Fi Pluck',-18,arp(.75,50,seed=9,rest=.4)),'kick':('Percussion/Kick Tech 1',-15,[(b*4+q,.2,48,v) for b in range(24) for q,v in((0,92),(2.75,66))])}),
'b1':(90,24,-21,.5,{'bass':('Basses/Mellow',-10,[(c*16+b*4+q,l,r,v) for c,(r,_) in enumerate(CH) for b in range(4) for q,l,v in((0,1.4,90),(1.5,.9,70),(3,.8,78))]),'pad':('Pads/MKS-70 Warm Pad',-5,chords(74)),'air':('Pads/Distant',-11,top(56)),'arp':('Plucks/Clean',-15,arp(.5,60,seed=2,rest=.1)),'mel':('Leads/Sine Lead',-17,mel(80)),'kick':('Percussion/Kick Tech 1',-13,[(b*4+q,.2,48,v) for b in range(24) for q,v in((0,100),(1.5,70),(2.5,84))]),'tick':('Plucks/Simple Waveguide',-22,[(s/2,.1,86,58 if s%2 else 40) for s in range(192)])}),
'boss':(120,32,-18,.4,{'bass':('Basses/Dist Bass 1',-11,bb),'sub':('Basses/Eighties Drone',-11,[(c*16,16.1,B2[c]-12,80) for c in range(8)]),'pad':('Pads/Harsh Saw',-19,[(c*16,16.1,p,72) for c in range(8) for p in BC[c]]),'kick':('Percussion/Kick Tech 1',-6,[(b,.2,48,112 if b%2==0 else 98) for b in range(128)]),'snare':('Percussion/Snare Tight',-12,[(b*2+1,.2,50,98) for b in range(64)]+[(b*16+15.5,.2,50,84) for b in range(8)]),
  'alarm':('Plucks/Pulsar',-15,[(c*16+b*4+q,.3,p+12,72) for c in range(8) if c>1 for b in range(4) for q,p in zip((0,.75,1.5,2.5,3.25),(BC[c]*2)[b:b+5])]),'tom':('Percussion/Synth Tom 1',-12,[(c*32+28+q,.2,p,96) for c in range(4) for q,p in((0,50),(.75,47),(1.5,45),(2,45),(2.5,43),(3,43),(3.5,41))])}),
'surface':(60,30,-20,.3,{'pad':('Pads/MKS-70 Warm Pad',-4,[(0,8.1,p,72) for p in(50,57,62,66)]+[(8,8.1,p,72) for p in(50,55,59,66)]+[(16,10,p,76) for p in(50,57,62,66,69)]),'air':('Pads/Distant',-9,[(4,4,78,56),(8,8,79,56),(16,9,81,60),(17,8,86,54)]),'bass':('Basses/Mellow',-12,[(0,7.8,38,80),(8,7.8,43,80),(16,9,38,84)]),'mel':('Plucks/Soft Space Oboe Pops',-6,[(1,1,74,66),(2,1,78,68),(3,3,81,72),(8,1,79,68),(9,1,78,66),(10,3,74,66),(16,1,81,70),(17,1,86,72),(18,4,90,68)])}),
}
def write(name):
    bpm,bars,_,_,tr=SONG[name];B=60/bpm;one=name=='surface';LOOP=30. if one else bars*4*B;c=fresh()+[["transport_set_bpm",{"bpm":bpm}]]
    for i,(k,(p,v,nl)) in enumerate(tr.items()):
        N=[dict(start=round(r*LOOP+a*B,4),end=round(r*LOOP+(a+l)*B,4),pitch=int(q),velocity=int(min(127,w)),channel=0) for r in range(1 if one else 2) for a,l,q,w in nl]
        N.sort(key=lambda q:q['start']);last={}
        for q in N:   # a note still held when the same pitch starts again would switch the new one off
            p0=last.get(q['pitch'])
            if p0 and p0['end']>q['start']-.02: p0['end']=round(max(p0['start']+.02,q['start']-.02),4)
            last[q['pitch']]=q
        c+=[["track_create",{"index":i,"name":k}],["setup_fx_chain",{"tracks":json.dumps([{"track_index":i,"fx_chain":[{"name":"Surge XT"}]}])}],["track_set_volume",{"track_index":i,"volume_db":v}],["item_create_midi",{"track_index":i,"position":0,"length":LOOP+2 if one else 2*LOOP+4}],["midi_insert_notes_batch",{"track_index":i,"item_index":i,"notes":json.dumps(N)}]]
    call(c+[["setup_fx_chain",{"tracks":json.dumps([{"track_index":-1,"fx_chain":[{"name":"ReaLimit","params_by_index":{"0":0.8333,"1":0.9}}]}])}]]);set_patches({i:p for i,(p,_,_) in enumerate(tr.values())})
    out=f'{W}/{name}_full.wav'
    if os.path.exists(out): os.remove(out)
    call([["project_save_as",{"path":f'{W}/{name}.rpp'}],["project_export_audio",{"path":out,"format":"wav"}]])
def finish(name):
    import pyloudnorm as pl
    bpm,bars,lufs,wow,_=SONG[name];x,sr=sf.read(f'{W}/{name}_full.wav',always_2d=True);one=name=='surface';n=round((30 if one else bars*240/bpm)*sr)
    if one: y=x[:n].copy();f=int(4*sr);y[-f:]*=np.linspace(1,0,f)[:,None]**2
    else:   # take the middle pass, melt its overlap into its start, turn it so bar 1 comes first
        o=int(OVER*sr);h=n//2;y=x[h:h+n].copy();w=np.linspace(0,1,o)[:,None];y[:o]=y[:o]*np.sqrt(w)+x[h+n:h+n+o]*np.sqrt(1-w);y=np.roll(y,h,0)
    # tape: slow wow and faster flutter that both close exactly over the loop
    t=np.arange(n)/n;L=n/sr;d=wow*sr*.0009*np.sin(2*np.pi*round(.55*L)*t)+wow*sr*.00007*np.sin(2*np.pi*round(6.3*L)*t);i=(np.arange(n)+d);y=np.stack([np.interp(i,np.arange(-200,n+200),np.concatenate([c[-200:],c,c[:200]])) for c in y.T],1) if not one else y
    y=sosfilt(butter(2,28,'high',fs=sr,output='sos'),np.concatenate([y[-sr:],y]) if not one else y,axis=0)[(sr if not one else 0):]
    lvl={'title':-21,'b5':-13,'b4':-13,'b3':-19,'b2':-21,'boss':-24}.get(name)   # snow: circular noise with a slow swell, so it loops too
    if lvl is not None:
        r=np.random.default_rng(len(name)+bars);f=np.fft.rfftfreq(n,1/sr);g=np.maximum(f,1)**-.5/np.sqrt(1+(900/np.maximum(f,1))**4)/np.sqrt(1+(f/6500)**6);z=np.stack([np.fft.irfft(np.fft.rfft(r.standard_normal(n))*g,n) for _ in(0,1)],1)
        z*=(1+.35*np.sin(2*np.pi*3*t)+.25*np.sin(2*np.pi*7*t+1))[:,None];y=y+z/z.std()*y.std()*10**(lvl/20)
    if name=='title': f=int(3*sr);y[:f]*=np.linspace(0,1,f)[:,None]**1.5
    y*=10**((lufs-pl.Meter(sr).integrated_loudness(y))/20);top_=10**(-7.4/20);env=np.abs(y).max()
    if env>top_: k=top_*.7;a=np.abs(y);y=np.where(a>k,np.sign(y)*(k+(top_-k)*np.tanh((a-k)/(top_-k))),y)
    with sf.SoundFile(f'{OUT}/{name}.ogg','w',sr,2,format='OGG',subtype='VORBIS',compression_level=.88) as f:
        for i in range(0,n,4096): f.write(y[i:i+4096])
if __name__=='__main__':
    for n in A[2:]:
        if '--mix' not in sys.argv: write(n)
        finish(n);print(n,'done',flush=True)
