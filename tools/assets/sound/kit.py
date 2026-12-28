"""Short words for writing sounds. S(d,[layers]) makes a one-shot recipe, L(d,fn) a loop. A layer is a function (random, take, pitch) -> (role, audio, dB, start)."""
from lib import *
CHIME=(1,2.76,5.4); WOOD=(1,1.6,2.4,3.3); GLOOP=(1,2.01,3.4)
pick=lambda v,i:v[i%len(v)] if isinstance(v,(tuple,list)) else v
jt=lambda r,at:at if at<=.02 else max(0,at+r.uniform(-.004,.004))
def N(lo,hi,dec,db,at=0,a=.0004,role='hit'):   # noise burst
    def f(r,i,k): d=min(dec*8+a*2,3); return role,nrm(noise(r,d,lo*k,min(hi*k,18000))*ad(T(d),a,dec)),db+r.uniform(-1,1),jt(r,at)
    return f
def M(base,ra,dec,db,at=0,bright=.5,wob=0,wf=7,det=.0015,var=.03,role='body'):   # struck solid
    def f(r,i,k): d=min(dec*6+.03,4); return role,modes(r,d,pick(base,i)*k*r.uniform(1-var,1+var),ra,dec,bright,det,wob,wf),db+r.uniform(-1,1),jt(r,at)
    return f
def G(f0,f1,tau,dec,db,at=0,fm=0,a=.001,drive=1.5,role=None,rat=2.01):   # tone sliding from f0 to f1
    def f(r,i,k):
        d=min(dec*7+a,5);t=T(d);p=ph(k*(f1+(pick(f0,i)-f1)*np.exp(-t/tau)));return role or('low' if f1<140 and not fm else 'body'),nrm(np.stack([np.tanh(drive*np.sin(p+c*.15+fm*np.sin(rat*p)*np.exp(-t/(dec*1.5)))) for c in (0,1)])*ad(t,a,dec)),db+r.uniform(-.7,.7),jt(r,at)
    return f
def K(n,mean,db,at=0,lo=1800):
    def f(r,i,k): return 'hit',sparks(r,min(mean*7+.05,2),n,mean,lo),db,at
    return f
def V(mp,mq,dur,db,at=0,buzz=1):   # small electric motor gliding between two pitches
    def f(r,i,k):
        d=dur+.05;t=T(d);u=np.clip(t/dur,0,1);e=np.clip(t/.025,0,1)*np.clip((dur-t)/.04,0,1);q=ph(k*(mp+(mq-mp)*u)*(1+.012*drift(r,d,40)))
        return 'body',nrm(filt(np.stack([np.tanh(1.3*(np.sin(q+c*.3)+.5*np.sin(3*q)*buzz+.3*np.sin(7.02*q+c)*buzz+.2*np.sin(11*q)*buzz))*e for c in (0,1)]),180,6500)),db,at
    return f
def U(f0,f1,dur,db,at=0,lo=200,q=2.2,a=.35):   # breath of air: noise band sweeping f0 -> f1
    def f(r,i,k):
        d=dur;t=T(d);n=noise(r,d);o=0;f0_,f1_=pick(f0,i),pick(f1,i)
        for j,w in enumerate(np.linspace(0,1,6)):
            c=f0_*(f1_/f0_)**w;o=o+filt(n,c/q**.5,min(c*q**.5,17000))*np.exp(-((t/d-w)/.17)**2)
        return 'hit',nrm(o*np.clip(t/(a*d),0,1)*np.clip((d-t)/(.35*d),0,1)),db,at
    return f
def S(d,layers,room=-15,size=1,var=.05,dark=2200,seed=7):
    def f(r,i):
        m=Mix(d);k=1+r.uniform(-var,var)
        for l in layers: x=l(r,i,k);m.add(*x)
        return m.room(room,seed,size,dark) if room is not None else m
    f.loop=0;return f
# ---- loops: everything below repeats exactly every d seconds
class Loop:
    def __init__(s,r,d): s.r=r;s.d=d;s.n=int(d*FS);s.t=np.arange(s.n)/FS;s.m=Mix(d)
    def q(s,f): return max(1,round(f*s.d))/s.d                       # nearest pitch that closes the circle
    def p(s,f): return 2*np.pi*s.q(f)*s.t
    def noise(s,lo,hi,sl=0):                                         # circular noise, sl = tilt dB/octave
        f=np.fft.rfftfreq(s.n,1/FS);g=1/np.sqrt(1+(lo/np.maximum(f,.1))**6)/np.sqrt(1+(f/hi)**6)*np.maximum(f/lo,.05)**(sl/6)
        return nrm(np.stack([np.fft.irfft(np.fft.rfft(s.r.standard_normal(s.n))*g,s.n) for _ in (0,1)]))
    def wob(s,hz):                                                   # slow circular random curve, about -1..1
        k=max(3,int(round(hz*s.d)));c=s.r.uniform(-1,1,k);x=s.t/s.d*k;i=x.astype(int);u=x-i;u=u*u*(3-2*u);return c[i%k]*(1-u)+c[(i+1)%k]*u
    def add(s,role,x,db): s.m.add(role,x,db);return s
    def bits(s,role,db,times,mk,spread=.7):                          # little events, wrapped round the end
        o=np.zeros((2,s.n))
        for j,a in enumerate(times):
            x=np.atleast_2d(mk(j));x=np.repeat(x,2,0) if x.shape[0]==1 else x;b=(int(a*FS)+np.arange(x.shape[1]))%s.n;q=(.5+s.r.uniform(-.5,.5)*spread)*np.pi/2
            o[0,b]+=x[0]*np.cos(q)*1.4;o[1,b]+=x[1]*np.sin(q)*1.4
        return s.add(role,nrm(o),db)
    def every(s,hz,j=.3): n=max(1,round(hz*s.d));return (np.arange(n)+s.r.uniform(-j,j,n))/n*s.d%s.d
    def motor(s,f,db,fl=.004,hz=5,h=(1,.5,.3,.2),lo=80,hi=6000,amp=1,drive=1.3,role='body'):
        w=s.wob(hz)*fl*2*np.pi*f/hz*.6;p=s.p(f)+w;o=[]
        for c in (0,1): o.append(np.tanh(drive*sum(a*np.sin((2*j+1)*p+c*.35*j) for j,a in enumerate(h))))
        F=np.fft.rfft(np.stack(o),axis=1);fr=np.fft.rfftfreq(s.n,1/FS);F*=1/np.sqrt(1+(lo/np.maximum(fr,.1))**4)/np.sqrt(1+(fr/hi)**4);return s.add(role,nrm(np.fft.irfft(F,s.n,axis=1)*amp),db)
def L(d,fn):
    def f(r,i): s=Loop(r,d);fn(s,r);return s.m
    f.loop=d;return f
