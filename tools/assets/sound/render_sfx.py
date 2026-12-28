"""Mix the layer tracks in REAPER, then cut, level and save each sound as mono OGG. python render_sfx.py <layers folder> <out folder> <reaper-mcp folder>"""
import json,sys,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
from sfx import LEN
lay,out,RM=[os.path.abspath(a) for a in sys.argv[1:4]];mixf=lay+'/mix.wav';rpp=lay+'/mix.rpp';os.makedirs(out,exist_ok=True)
if '--cut' not in sys.argv:
    for f in (mixf,rpp):
        if os.path.exists(f): os.remove(f)   # own output of the last run: REAPER would stop to ask
    c=[["project_save_as",{"path":lay+"/before.rpp"}],["project_new",{}]]
    for i,n in enumerate(['hit','body','low','rec','room']): c+=[["track_create",{"index":i,"name":n}],["item_insert_media",{"track_index":i,"path":f'{lay}/{n}.wav',"position":0}],["item_set_fade",{"track_index":i,"item_index":0,"fade_in":0,"fade_out":0}]]
    c+=[["track_set_volume",{"track_index":2,"volume_db":-4.5}]]   # phones and laptops cannot play the deep layer, so it must not eat the headroom
    c+=[["setup_fx_chain",{"tracks":json.dumps([{"track_index":-1,"fx_chain":[{"name":"ReaLimit","params_by_index":{"0":0.8333,"1":0.9167}}]}])}],["project_save_as",{"path":rpp}],["project_export_audio",{"path":mixf,"format":"wav"}]]
    json.dump(c,open(lay+'/calls.json','w'));r=subprocess.run([RM+r"\venv\Scripts\python.exe",RM+r"\mcp_call.py",lay+'/calls.json'],capture_output=True,text=True,timeout=110);print(len(r.stdout.splitlines()),'REAPER replies',[l[:200] for l in r.stdout.splitlines() if l.startswith('ERR') or '"success": false' in l][:5],r.stderr[-300:] if r.returncode else '')
x,SR=sf.read(mixf,always_2d=True);x=x.mean(1);assert SR==44100
W=butter(1,[250,9000],'band',fs=SR,output='sos');pk=lambda y:np.abs(resample_poly(y,4,1)).max()
loud=lambda y:10*np.log10(np.convolve(sosfilt(W,y)**2,np.ones(2205)/2205).max()+1e-12)   # loudest 50 ms, weighted roughly like hearing
def ogg(p,y):
    with sf.SoundFile(p,'w',SR,1,format='OGG',subtype='VORBIS',compression_level=.6) as f:
        for i in range(0,len(y),4096): f.write(y[i:i+4096])
for c in json.load(open(lay+'/cues.json'))['cues']:
    n=c['n'];loop=c['loop'];N=round(LEN[n]*SR)
    if loop: y=x[c['at']+N:c['at']+2*N].copy()
    else:
        y=x[c['at']:c['at']+N].copy();a=np.abs(y);k=np.nonzero(a>a.max()*.01)[0];y=y[max(0,k[0]-40):min(len(y),k[-1]+200)];f=min(len(y)//3,int(.03*SR));y[-f:]*=np.linspace(1,0,f)**2;y[:20]*=np.linspace(0,1,20)
        y/=pk(y)
        for _ in range(3):   # quiet for its peak: push into soft clipping until it matches the rest
            if loud(y)>=-15: break
            y=np.tanh(1.35*y);y/=pk(y)
    name=n if sum(1 for q in json.load(open(lay+'/cues.json'))['cues'] if q['n']==n)==1 else f"{n}_{c['i']}"
    if not loop: y=np.concatenate([y,np.zeros(min(1200,max(0,N-len(y))))])
    cap=min(1,10**((-10-loud(y/pk(y)))/20)) if not loop else 1   # steady tones sound far louder than bangs at the same peak, so they sit lower
    g=cap*10**(-1.05/20)/pk(y)
    best=None
    for q in range(9):
        ogg(f'{out}/{name}.ogg',y*g);p=pk(sf.read(f'{out}/{name}.ogg')[0])
        if p<=cap*10**(-1/20) and (best is None or p>best[0]): best=(p,g)
        if p<=cap*10**(-1/20) and p>cap*10**(-1.4/20): break
        g*=cap*10**(-(1.06+.03*q)/20)/p
    ogg(f'{out}/{name}.ogg',y*best[1])
