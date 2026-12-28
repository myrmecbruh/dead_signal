"""Sound building blocks: everything is synthesised (at 4x rate), no recordings."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
SR=44100; OS=4; FS=SR*OS
T=lambda d:np.arange(int(d*FS))/FS
def filt(x,lo=None,hi=None,o=2):
    x=np.atleast_2d(x)
    s=butter(o,[lo,hi],'band',fs=FS,output='sos') if lo and hi else butter(o,lo,'high',fs=FS,output='sos') if lo else butter(o,hi,'low',fs=FS,output='sos')
    return sosfilt(s,x)
ph=lambda f:2*np.pi*np.cumsum(f)/FS
def ad(t,a,d): return np.minimum(t/a,1)*np.exp(-t/d)
def noise(r,d,lo=None,hi=None): x=r.standard_normal((2,int(d*FS))); return filt(x,lo,hi) if lo or hi else x
def drift(r,d,hz): n=r.standard_normal(int(d*hz)+3); t=T(d); return np.interp(t*hz,np.arange(len(n)),n)
nrm=lambda x:x/(np.abs(x).max()+1e-9)
def modes(r,d,base,ratios,dec,bright=.5,det=.0015,wob=0,wf=7):
    """struck solid: inharmonic partials, each with its own decay"""
    t=T(d); o=np.zeros((2,len(t)))
    for q in ratios:
        f=base*q*r.uniform(.985,1.015); a=r.uniform(.5,1)/q**bright; k=dec/q**.6; w=1+wob*np.sin(2*np.pi*wf*t+q)*np.exp(-t/.2)
        for c in (0,1): o[c]+=a*np.sin(ph(f*(1+det*c)*w)+c*.5*q)*np.exp(-t/k)
    return nrm(o*np.minimum(t/.0004,1))
STEEL=(1,1.59,2.14,2.65,3.43,4.72,6.1,7.9,9.6); GLASS=(1,2.32,4.25,6.63,9.38)
def sparks(r,d,n,mean,lo=1800,first=.01):
    o=np.zeros((2,int(d*FS)))
    for _ in range(n):
        at=first+r.exponential(mean); i=int(at*FS); L=int(.012*FS)
        if i+L>=o.shape[1]: continue
        tt=np.arange(L)/FS; s=r.lognormal(-1.2,.7)*np.exp(-at/(mean*2.4))*np.exp(-tt/r.uniform(.0006,.003))*(np.sin(2*np.pi*r.uniform(2800,11000)*tt)*.6+r.standard_normal(L)*.5); p=r.uniform(.1,.9)*np.pi/2
        o[0,i:i+L]+=s*np.cos(p); o[1,i:i+L]+=s*np.sin(p)
    return nrm(filt(o,lo,15000))
class Mix:
    """layers of one sound; add(role, audio, dB, start)"""
    def __init__(s,d): s.d=d; s.L={}
    def add(s,role,x,db=0,at=0.):
        x=np.atleast_2d(x); x=np.repeat(x,2,0) if x.shape[0]==1 else x
        b=s.L.setdefault(role,np.zeros((2,int(s.d*FS)))); i=int(at*FS); n=min(x.shape[1],b.shape[1]-i)
        if n>0: b[:,i:i+n]+=x[:,:n]*10**(db/20)
        return s
    def room(s,db,seed=7,size=1.,dark=2200):
        r=np.random.default_rng(seed); t=T(min(s.d,.6)); dry=sum(s.L.values()); ir=[]
        for c in (0,1):
            n=r.standard_normal((1,len(t))); x=(filt(n,None,dark)[0]*np.exp(-t/(.15*size))*2+filt(n,dark,9000)[0]*np.exp(-t/(.055*size))); x[:int(.009*FS)]=0
            for _ in range(8): x[int(r.uniform(.006,.05*size)*FS)]+=r.choice([-1,1])*r.uniform(5,14)
            ir.append(x)
        w=np.stack([fftconvolve(a,b)[:dry.shape[1]] for a,b in zip(dry,ir)]); s.add('room',nrm(filt(w,200))*np.abs(dry).max(),db); return s
    def out(s,loop=False):
        t=T(s.d); e=1 if loop else np.clip((s.d-t)/min(.12,s.d*.3),0,1)**1.5
        o={k:(resample_poly(np.concatenate([x[:,-400*OS:],x,x[:,:400*OS]],1),1,OS,axis=1)[:,400:-400] if loop else resample_poly(x*e,1,OS,axis=1)).T for k,x in s.L.items()}; pk=np.abs(sum(o.values())).max(); return {k:x*.62/pk for k,x in o.items()}
