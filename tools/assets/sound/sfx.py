"""Dead Signal sound effects: analog, electrical, tape and radio. R = {name: (takes, recipe)}; the brief's lengths are in LEN."""
from kit import *
LEN=dict(swing=.4,swing_hit=.4,tuner=.2,scatter=.5,carrier=.12,lance_charge=1.6,lance_fire=.8,hit=.15,kill=.5,hurt=.3,dash=.3,jump=.2,land=.2,pickup_shard=.12,pickup_scrap=.12,breach=1.,place=.8,levelup=.8,grenade_throw=.3,grenade_burst=1.2,barrel=1.,spike=.3,shock=.6,organ_chord=1.5,booth_open=.3,buy=.3,crate_open=.6,boss_in=2.,boss_down=2.5,floor_up=2.,surface=4.,ui_click=.08,ui_back=.08,amb_hum=8.)
def H(f,dur,db,at=0,f1=None,h=(1,.6,.45,.3,.25,.18),a=.004,rel=.05,drive=2,am=0,amh=0,role='body',lo=40,hi=7000,dec=None):
    """mains hum / carrier: a buzzy steady tone, optional slide to f1 and tremolo (depth am, rate amh or (start,end))"""
    def g(r,i,k):
        t=T(dur); u=t/dur; f_=pick(f,i); F=f_*((f1 or f_)/f_)**u*(1+.002*drift(r,dur,30)); p=ph(F); e=np.clip(t/a,0,1)*np.clip((dur-t)/rel,0,1)*(np.exp(-t/dec) if dec else 1)
        q=amh if isinstance(amh,tuple) else (amh,amh); e=e*(1-am*(.5+.5*np.sin(ph(q[0]*(max(q[1],.01)/max(q[0],.01))**u)))) if am else e
        return role,nrm(filt(np.stack([np.tanh(drive*sum(w*np.sin((j+1)*p+c*.3*j) for j,w in enumerate(h))) for c in(0,1)]),lo,hi)*e),db,at
    return g
def HISS(lo,hi,dur,db,at=0,a=.01,rel=.05,chop=0):
    """tape or snow hiss; chop = how many dropouts a second"""
    def g(r,i,k):
        t=T(dur); e=np.clip(t/a,0,1)*np.clip((dur-t)/rel,0,1)
        if chop: n=max(2,int(dur*chop)); c=(r.random(n+1)>.38)*r.uniform(.4,1,n+1); s=c[(t/dur*n).astype(int)]; e=e*filt(s,None,400)[0]
        return 'hit',nrm(noise(r,dur,lo,hi)*e),db,at
    return g
def HET(f0,f1,dur,db,at=0,a=.01,rel=.04):
    """a radio being tuned: whistle sliding through zero beat"""
    def g(r,i,k):
        t=T(dur); u=t/dur; q=pick(f0,i); f=np.abs(q+(f1-q)*u**.8)+25*np.abs(drift(r,dur,18)); return 'body',nrm(np.stack([np.tanh(1.6*np.sin(ph(f)+c*.2)) for c in(0,1)])*np.clip(t/a,0,1)*np.clip((dur-t)/rel,0,1)),db,at
    return g
CLK=lambda db,at=0,f=2600:[N(1400,9000,.0022,db,at),M(f,STEEL[:5],.007,db-3,at)]   # relay click
BELL=lambda f,db,at=0,dec=.25:G(f,f,.1,dec,db,at,fm=1.1,rat=2.0,drive=.8,role='body')
def DEG(db,at=0,d=1.1):
    """degauss: thunk of current, then a warble that slows and dies"""
    return [G(150,48,.03,.09,db+2,at,drive=3),N(300,3500,.012,db-3,at),H(50,d,db,at,h=(1,.2,.9,.2,.7,.1,.5),am=.95,amh=(26,5),dec=d*.33,drive=3,rel=.1),H(1180,d*.8,db-15,at,f1=640,h=(1,.3),am=.8,amh=(26,6),dec=d*.25,drive=1)]
def loop_hum(s,r):
    s.motor(50,-7,.001,.5,h=(1,.55,.35,.2),lo=40,hi=1200); s.motor(150,-17,.001,.5,h=(1,.4,.3),hi=2500,amp=.8+.2*s.wob(.5)); s.add('hit',s.noise(500,7000,-3)*(.8+.2*s.wob(.6)),-21); s.add('low',s.noise(60,220)*(.7+.3*s.wob(.4)),-17)
    s.bits('hit',-27,r.uniform(0,8,9),lambda j:nrm(noise(r,.004,1500,9000)*ad(T(.004),.0002,.0011)))
def TONE(f0,f1,dur,db,at=0,dec=None,curve=1.,ring=0,crush=0,a=.002,rel=.02,vib=0,vr=6):
    """one clean oscillator gliding f0 to f1; ring = ring-modulator pitch, crush = sample-and-hold rate"""
    def g(r,i,k):
        t=T(dur); u=(t/dur)**curve; q=pick(f0,i)*k; f=q*(f1*k/q)**u*(1+vib*np.sin(2*np.pi*vr*t)); y=np.sin(ph(f)); y=y*np.sin(2*np.pi*ring*t) if ring else y
        if crush: n=int(FS/crush); y=np.round(y[(np.arange(len(y))//n)*n]*5)/5
        return 'body',nrm(y*np.clip(t/a,0,1)*np.clip((dur-t)/rel,0,1)*(np.exp(-t/dec) if dec else 1)),db,at
    return g
def VOX(f0,f1,dur,db,at=0,V=((700,1100,2500),(400,800,2300)),crush=7000):
    """a voice torn out of the broadcast: buzzing throat through moving vowel shapes"""
    def g(r,i,k):
        t=T(dur); u=t/dur; q=pick(f0,i); p=ph(q*(f1/q)**u*(1+.02*drift(r,dur,30)))/(2*np.pi)%1; src=(1-2*p)*np.exp(-3*p); o=0
        for x,w in((V[0],1-u),(V[1],u)):
            for j,fm in enumerate(x): o=o+filt(src*w,fm*.9,fm*1.1)[0]*(1,.7,.35)[j]
        n=int(FS/crush); o=o[(np.arange(len(o))//n)*n]; return 'body',nrm(np.tanh(3*nrm(o))*np.clip(t/.006,0,1)*np.clip((dur-t)/.07,0,1)),db,at
    return g
def SPR(f,dur,db,at=0,dec=.09,bend=.55):
    """a spring: every bounce is a falling chirp"""
    def g(r,i,k):
        t=T(dur); y=0
        for j in range(6): z=np.clip(t-j*.031,0,None); y=y+np.sin(2*np.pi*f*k*(z+bend*.03*(1-np.exp(-z/.03)))*(1+.05*j))*np.exp(-z/.02)*(t>=j*.031)*.72**j
        return 'body',nrm(y*np.exp(-t/dec)),db,at
    return g
def CRK(r0,r1,dur,db,at=0,f=420):
    """dry hinge: stick and slip, the rate bending from r0 to r1 a second"""
    def g(r,i,k):
        t=T(dur); n=np.floor(np.cumsum(r0*(r1/r0)**(t/dur)*(1+.25*drift(r,dur,25)))/FS); x=np.diff(n,prepend=0)*r.uniform(.5,1,len(t)); y=sum(filt(x,c*.93,c*1.07)[0]*w for c,w in((f,1),(f*2.3,.8),(f*4.1,.5)))
        return 'body',nrm(y*np.clip(t/.03,0,1)*np.clip((dur-t)/.05,0,1)),db,at
    return g
def REW(dur,db,at=0,f0=500,f1=3800,rate=(18,46)):
    """tape spooling past the head: chattering squeaks that speed up"""
    def g(r,i,k):
        t=T(dur); u=t/dur; c=ph(rate[0]*(rate[1]/rate[0])**u); j=(c/(2*np.pi)).astype(int); m=r.uniform(.6,1.7,j.max()+2)[j]; y=np.tanh(2*np.sin(ph(f0*(f1/f0)**u*m)))*np.clip(np.sin(c)+.4,0,1)
        return 'body',nrm(filt(y,300,8000)[0]*np.clip(t/.02,0,1)*np.clip((dur-t)/.06,0,1)),db,at
    return g
def ARC(dur,db,at=0,r0=60,r1=170):
    """a climbing spark: snapping pulses, no bass"""
    def g(r,i,k):
        t=T(dur); u=t/dur; n=np.floor(np.cumsum(r0*(r1/r0)**u*(1+.3*drift(r,dur,60)))/FS); x=np.diff(n,prepend=0); e=np.exp(-np.arange(int(.004*FS))/FS/.0007); z=fftconvolve(x,e)[:len(t)]*r.standard_normal(len(t))
        return 'hit',nrm(filt(z,1800,14000)[0]*np.clip((dur-t)/.12,0,1)),db,at
    return g
def BUB(n,lo,hi,dur,db,at=0,dec=.03,ra=STEEL):
    """loose bits landing"""
    def g(r,i,k):
        o=np.zeros((2,int(dur*FS)))
        for _ in range(n):
            b=int(min(r.exponential(dur*.3),dur*.8)*FS); m=modes(r,.12,r.uniform(lo,hi),ra[:4],dec)*r.uniform(.25,1); q=min(m.shape[1],o.shape[1]-b); o[:,b:b+q]+=m[:,:q]
        return 'body',nrm(o),db,at
    return g
s=lambda n,l,room=-20,**k:S(LEN[n],l,room=room,**k)
R={
'swing':(3,s('swing',[H((150,165,138),.34,0,0,f1=72,h=(1,.7,.35,.15),a=.11,rel=.18,drive=1.6,hi=1500),U(260,620,.33,-7,a=.45,q=3)])),
'swing_hit':(3,s('swing_hit',[M((820,700,930),(1,1.47,2.09,2.56,3.39,4.1),.11,0,wob=.006,bright=.2),N(1500,9000,.004,-3),G(170,80,.012,.03,-6)])),
'tuner':(3,s('tuner',[TONE((3400,3900,3000),420,.15,0,dec=.05,curve=.45),TONE((1700,1950,1500),210,.12,-9,dec=.04,curve=.45,crush=9000),N(3000,12000,.002,-6)],room=None)),
'scatter':(3,s('scatter',[N(120,3500,.075,0,a=.0008),N(120,900,.05,0),G((120,110,130),38,.03,.11,0,drive=5),M(1250,STEEL[:5],.012,-9,.29),N(1500,7000,.006,-8,.29),M(900,STEEL[:5],.016,-7,.39),N(900,6000,.008,-7,.39)],room=-11,size=1.8)),
'carrier':(3,s('carrier',[N(1100,9000,.005,0),G((720,790,670),150,.008,.016,-2,fm=1.5),G(190,80,.01,.022,-1,drive=3),HISS(2500,8000,.07,-14,.01,a=.002,rel=.05)],room=None)),
'lance_charge':(1,s('lance_charge',[x for i in range(4) for x in(TONE(520*2**(i*.75),760*2**(i*.75),.37,-5+i,i*.4,a=.02,rel=.05,vib=.012,vr=11+7*i),)]+[TONE(4200,9500,1.55,-17,0,a=1.,rel=.02)]+[x for i in range(4) for x in CLK(-12,i*.4,1500)],var=0,room=None)),
'lance_fire':(1,s('lance_fire',[TONE(5200,300,.75,0,0,dec=.28,curve=.6,ring=173,rel=.2),TONE(2600,150,.75,-3,0,dec=.3,curve=.6,ring=311,crush=11000,rel=.2),TONE(9000,2500,.2,-6,0,dec=.06)],room=-13,size=2,dark=5000)),
'hit':(3,s('hit',[HISS(1200,8500,.1,0,a=.001,rel=.07,chop=90),G((900,1040,800),310,.012,.02,-4,fm=2,rat=1.37),G(210,110,.01,.02,-5)],room=None)),
'kill':(3,s('kill',[TONE((7800,8800,6900),160,.3,0,0,dec=.2,curve=.35),N(1500,11000,.05,-4,a=.001),G(95,55,.02,.03,-3,.27),N(400,3000,.004,-6,.27)],room=None)),
'hurt':(3,s('hurt',[VOX((205,232,184),96,.27,0)],room=None)),
'dash':(1,s('dash',[REW(.28,0)],room=None)),
'jump':(1,s('jump',[SPR(330,.19,0)],room=None)),
'land':(1,s('land',[M(118,WOOD,.035,0,bright=.9),G(105,60,.015,.04,-2),N(150,900,.01,-8)],room=None)),
'pickup_shard':(1,s('pickup_shard',[BELL(1175,-1,0,.03),BELL(1760,0,.035,.03),N(4000,11000,.003,-14)],room=None,var=0)),
'pickup_scrap':(1,s('pickup_scrap',[M(1850,STEEL[:6],.022,0,var=0),M(2500,STEEL[:5],.016,-3,.03,var=0),N(2500,9000,.002,-7)],room=None,var=0)),
'breach':(1,s('breach',[x for i in range(4) for x in(H((415,554)[i%2],.235,-1,i*.245,h=(1,.1,.8,.1,.6,.1,.4),drive=4,rel=.02,hi=4200),)]+[HISS(1200,9000,.95,-13,0,a=.6,rel=.05)],room=-14,var=0)),
'place':(1,s('place',[M(92,(1,1.51,2.2,2.74,3.6,4.9,6.3,8.1),.3,0,wob=.003,bright=.15),M(231,STEEL,.2,-3,.012,bright=.2),G(80,40,.03,.09,-6),BUB(9,900,2200,.6,-13,.1)],room=-12,size=2)),
'levelup':(1,s('levelup',[HET(1500,20,.26,-9,0),HISS(1500,8000,.28,-13,0,rel=.12),BELL(587,-3,.22,.13),BELL(880,-2,.32,.14),BELL(1175,-1,.42,.13),H(147,.5,-15,.22,a=.05,rel=.25)],var=0,room=-15)),
'grenade_throw':(1,s('grenade_throw',[*CLK(-3,0,1900),U(450,1700,.24,-1,.03,a=.4),H(300,.2,-13,.05,f1=520,a=.05,rel=.1)])),
'grenade_burst':(1,s('grenade_burst',[H(100,1.18,0,0,h=(1,.15,.8,.1,.5,.1,.35),am=1.,amh=(15,3.2),dec=.5,drive=3,rel=.2,a=.012),TONE(740,310,1.1,-8,0,dec=.4,vib=.09,vr=9)],room=-18)),
'barrel':(1,s('barrel',[N(45,700,.2,0,a=.002),N(700,7000,.03,-5),G(75,26,.09,.28,-1,drive=5),M(196,(1,1.35,1.9,2.6,3.2),.16,-1,.015,wob=.012,wf=5,bright=.2),BUB(26,1100,4200,.8,-5,.18,dec=.025)],room=-9,size=2.6,var=0)),
'spike':(1,s('spike',[M(2900,(1,1.31,1.73,2.2,2.9),.09,0,bright=.1),U(2500,9500,.12,-3,q=3,a=.6),N(5000,14000,.004,-6)],room=None)),
'shock':(1,s('shock',[ARC(.58,0),TONE(420,980,.55,-14,0,crush=5000,rel=.2)],room=-20)),
'organ_chord':(1,s('organ_chord',[H(f,1.45,-3-j,0,h=(1,.55,.3,.35,.1,.2),a=.04,rel=.6,drive=.9,am=.12,amh=5.5,hi=5000) for j,f in enumerate((261.63,329.63,392.))]+[H(130.81,1.45,-5,0,h=(1,.4,.2),a=.05,rel=.6,drive=.9),HISS(800,5000,.12,-15,0,a=.004,rel=.1)],room=-11,size=2.2,var=0)),
'booth_open':(1,s('booth_open',[BELL(988,0,0,.06),BELL(784,0,.11,.08),V(190,150,.26,-15)],var=0,room=None)),
'buy':(1,s('buy',[M(2100,STEEL[:6],.03,-3,0,var=0),M(2700,STEEL[:6],.03,-4,.05,var=0),*CLK(-2,.11,1300),BELL(1175,-3,.14,.06)],var=0)),
'crate_open':(1,s('crate_open',[CRK(26,95,.4,0,.03),M(190,WOOD,.05,-3,.44),G(90,50,.02,.05,-3,.44)],room=-14)),
'boss_in':(1,s('boss_in',[VOX(62,41,1.95,0,0,V=((300,640,2200),(560,900,2400)),crush=5000),H(41.2,1.95,-3,0,a=.4,rel=.5,drive=5,hi=900),G(70,28,.09,.35,-3,1.2,drive=4)],room=-8,size=3,var=0)),
'boss_down':(1,s('boss_down',[TONE(1300,38,2.2,0,0,curve=.55,crush=6000,vib=.05,vr=7,rel=.5),H(180,2.2,-5,0,f1=22,drive=3,rel=.6,hi=2500),BUB(22,300,1300,1.9,-8,.15,dec=.06),HISS(1500,8000,.5,-10,1.9,a=.002,rel=.45)],room=-10,size=2.4,var=0)),
'floor_up':(1,s('floor_up',[V(48,96,1.25,0,buzz=.6),CRK(9,30,1.2,-10,.05,f=300),BELL(1319,-1,1.32,.2),BELL(1047,-1,1.55,.24)],room=-12,size=2,var=0)),
'surface':(1,s('surface',[HISS(700,8000,1.0,0,0,a=.01,rel=.95,chop=20)]+[TONE(f,f,3.3-.1*j,-3-.7*j,.6+.1*j,a=.5,rel=1.8,vib=.002,vr=4.5+.3*j) for j,f in enumerate((146.8,220,293.7,370,440,587.3))]+[BELL(f,-6-j,1.25+.2*j,.5) for j,f in enumerate((587.3,740,880,1174.7))],room=-8,size=3,dark=3600,var=0)),
'ui_click':(1,s('ui_click',CLK(0,0,2400),room=None,var=0)),
'ui_back':(1,s('ui_back',[M(640,WOOD[:3],.01,0,var=0)],room=None,var=0)),
'amb_hum':(1,L(8.,loop_hum)),
}
assert set(R)==set(LEN)
