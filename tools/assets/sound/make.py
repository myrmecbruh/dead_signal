"""python make.py <recipe file> <out folder> [names...]: write the layer tracks for REAPER and the cue list"""
import json,os,sys,importlib
from concurrent.futures import ProcessPoolExecutor
from lib import *
ROLES=['hit','body','low','rec','room']
def job(a):
    f,n,i=a;fn=importlib.import_module(f).R[n][1];o=fn(np.random.default_rng(sum(ord(c)*(j+1) for j,c in enumerate(n))*31+i),i).out(bool(fn.loop))
    if fn.loop: o={k:np.concatenate([v]*3) for k,v in o.items()}
    return n,i,fn.loop,o
if __name__=='__main__':
    f,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);R=importlib.import_module(f).R;W=[n for n in R if len(sys.argv)<4 or n in sys.argv[3:]]
    with ProcessPoolExecutor(5) as ex: res=list(ex.map(job,[(f,n,i) for n in W for i in range(R[n][0])]))
    at=.5;cues=[]
    for n,i,l,o in res: L=len(next(iter(o.values())));cues.append(dict(n=n,i=i+1,at=round(at*SR),len=L,loop=l));at=round(at*SR+L)/SR+.45
    tot=round(at*SR)+SR;tr={k:np.zeros((tot,2),'f4') for k in ROLES}
    for c,(n,i,l,o) in zip(cues,res):
        for k,v in o.items(): tr[k][c['at']:c['at']+c['len']]+=v
    for k,v in tr.items(): sf.write(f'{out}/{k}.wav',v,SR,subtype='PCM_24')
    json.dump(dict(cues=cues),open(out+'/cues.json','w'));print(f,len(cues),'cues',round(tot/SR,1),'s')
