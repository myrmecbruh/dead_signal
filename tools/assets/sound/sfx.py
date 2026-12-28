"""Dead Signal sound effects: analog, electrical, tape and radio. R = {name: (takes, recipe)}; the brief's lengths are in LEN."""
from kit import *
LEN=dict(swing=.4,swing_hit=.4,tuner=.22,scatter=.5,carrier=.12,lance_charge=1.6,lance_fire=.8,hit=.15,kill=.5,hurt=.3,dash=.3,jump=.2,land=.2,pickup_shard=.12,pickup_scrap=.12,breach=1.,place=.8,levelup=.8,grenade_throw=.3,grenade_burst=1.2,barrel=1.,spike=.3,shock=.6,organ_chord=1.5,booth_open=.3,buy=.3,crate_open=.6,boss_in=2.,boss_down=2.5,floor_up=2.,surface=4.,ui_click=.08,ui_back=.08,amb_hum=8.)
def H(f,dur,db,at=0,f1=None,h=(1,.6,.45,.3,.25,.18),a=.004,rel=.05,drive=2,am=0,amh=0,role='body',lo=40,hi=7000,dec=None):
    """mains hum / carrier: a buzzy steady tone, optional slide to f1 and tremolo (depth am, rate amh or (start,end))"""
    def g(r,i,k):
        t=T(dur); u=t/dur; F=f*((f1 or f)/f)**u*(1+.002*drift(r,dur,30)); p=ph(F); e=np.clip(t/a,0,1)*np.clip((dur-t)/rel,0,1)*(np.exp(-t/dec) if dec else 1)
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
s=lambda n,l,room=-20,**k:S(LEN[n],l,room=room,**k)
R={
'swing':(3,s('swing',[U(280,(1500,1900,1300),.3,0,0,q=2.4,a=.5),H(95,.28,-11,0,f1=150,a=.09,rel=.12,am=.4,amh=34),HISS(3000,9000,.24,-15,.03,a=.1,rel=.1,chop=40)])),
'swing_hit':(3,s('swing_hit',[G((190,170,210),62,.018,.055,0,drive=3),M((330,295,370),STEEL,.07,-5,wob=.004),N(700,6000,.012,-3),HISS(1500,8000,.2,-9,.01,a=.002,rel=.15,chop=55),K(9,.03,-13)])),
'tuner':(3,s('tuner',[N(900,9500,.007,-1),G((1500,1650,1380),210,.013,.03,-3,fm=1.2),G(230,85,.015,.035,-1,drive=3),HET(2300,500,.13,-15,.02),*CLK(-14,.09)])),
'scatter':(3,s('scatter',[N(180,7000,.05,0,a=.0006),G((165,150,180),45,.03,.1,0,drive=4),H(110,.3,-9,.0,f1=62,dec=.09,drive=4),HISS(1200,8000,.34,-10,.02,a=.003,rel=.25,chop=48),*CLK(-12,.3,1500),*CLK(-13,.38,1900)],room=-15)),
'carrier':(3,s('carrier',[N(1100,9000,.005,0),G((720,790,670),150,.008,.016,-2,fm=1.5),G(190,80,.01,.022,-1,drive=3),HISS(2500,8000,.07,-14,.01,a=.002,rel=.05)],room=None)),
'lance_charge':(1,s('lance_charge',[x for i in range(4) for x in(H([147,196,262,349][i],.4 if i<3 else .38,-8+i*1.5,i*.4,f1=[165,220,294,392][i],a=.02,rel=.03,am=.3+.12*i,amh=16+9*i,hi=2600+1400*i),*CLK(-6+i,i*.4,1500+350*i))]+[HISS(2500,9000,1.55,-20,0,a=1.3,rel=.03)],var=0)),
'lance_fire':(1,s('lance_fire',[N(500,9000,.02,0),G(2400,130,.05,.16,-1,fm=2.2,rat=1.41),G(140,44,.04,.16,0,drive=4),H(98,.7,-5,.01,f1=55,am=.6,amh=(60,18),dec=.22,drive=4),HISS(1500,9000,.6,-11,.02,a=.003,rel=.5,chop=60),K(26,.12,-12)],room=-14,size=1.5)),
'hit':(3,s('hit',[HISS(1200,8500,.1,0,a=.001,rel=.07,chop=90),G((900,1040,800),310,.012,.02,-4,fm=2,rat=1.37),G(210,110,.01,.02,-5)],room=None)),
'kill':(3,s('kill',[HISS(900,8500,.42,0,a=.001,rel=.34,chop=46),HET((1700,2100,1450),-90,.4,-7,.01,rel=.2),G(180,50,.05,.09,-2,drive=3),K(16,.1,-11),N(500,6000,.012,-3)])),
'hurt':(3,s('hurt',[G((210,190,230),70,.04,.08,0,drive=4),H((233,220,247)[0],.24,-4,0,f1=139,h=(1,.8,.7,.6,.5,.4),drive=5,rel=.12,hi=3800),HISS(600,5000,.16,-7,a=.001,rel=.12,chop=70)])),
'dash':(1,s('dash',[U(500,3200,.28,0,q=2,a=.3),H(130,.25,-11,0,f1=310,a=.04,rel=.1),HISS(3500,9500,.22,-13,.02,a=.05,rel=.12)])),
'jump':(1,s('jump',[U(400,1300,.16,-4,a=.25),G(120,235,.05,.05,0,drive=2,role='low'),N(700,4000,.006,-9)])),
'land':(1,s('land',[G(150,58,.02,.05,0,drive=3),M(240,STEEL[:6],.03,-9),N(300,3000,.012,-5)])),
'pickup_shard':(1,s('pickup_shard',[BELL(1175,-1,0,.03),BELL(1760,0,.035,.03),N(4000,11000,.003,-14)],room=None,var=0)),
'pickup_scrap':(1,s('pickup_scrap',[M(1850,STEEL[:6],.022,0,var=0),M(2500,STEEL[:5],.016,-3,.03,var=0),N(2500,9000,.002,-7)],room=None,var=0)),
'breach':(1,s('breach',[H(73,.95,-3,0,f1=104,a=.25,rel=.12,am=.6,amh=(9,26),drive=5),HISS(700,7500,.95,-4,0,a=.4,rel=.15,chop=34),HET(300,2300,.8,-10,.1,a=.3),M(150,STEEL,.16,-6,.0,wob=.01),G(95,40,.05,.14,-1,.0,drive=3),*[N(900,7000,.008,-5-j,.12+.17*j+.03*(j%2)) for j in range(5)]],room=-14,size=1.4)),
'place':(1,s('place',[G(120,38,.05,.17,-5,drive=4),M(210,STEEL,.15,-1,wob=.004),N(250,3600,.03,-1),*CLK(-8,.2,1200),*CLK(-9,.29,1600),H(100,.45,-15,.25,a=.05,rel=.2),K(12,.1,-17)],room=-13,size=1.6)),
'levelup':(1,s('levelup',[HET(1500,20,.26,-9,0),HISS(1500,8000,.28,-13,0,rel=.12),BELL(587,-3,.22,.13),BELL(880,-2,.32,.14),BELL(1175,-1,.42,.13),H(147,.5,-15,.22,a=.05,rel=.25)],var=0,room=-15)),
'grenade_throw':(1,s('grenade_throw',[*CLK(-3,0,1900),U(450,1700,.24,-1,.03,a=.4),H(300,.2,-13,.05,f1=520,a=.05,rel=.1)])),
'grenade_burst':(1,s('grenade_burst',[*DEG(0),HISS(900,7000,.6,-12,.01,a=.002,rel=.55)],room=-15,size=1.5)),
'barrel':(1,s('barrel',[N(90,4500,.12,0,a=.0008),G(130,32,.06,.24,0,drive=5),N(1200,9000,.02,-3),M(140,STEEL,.14,-9,.02,wob=.01),HISS(500,6000,.8,-11,.05,a=.01,rel=.7,chop=24),K(26,.22,-13,.04)],room=-12,size=1.8,var=0)),
'spike':(1,s('spike',[N(900,8000,.006,0),M(620,STEEL,.05,-3),U(900,4200,.1,-7,a=.2),G(170,75,.015,.035,-3,drive=3),*CLK(-11,.16,1400)])),
'shock':(1,s('shock',[G(170,50,.04,.12,0,drive=4),H(100,.5,-2,0,h=(1,.3,.9,.3,.8,.3,.7),dec=.17,drive=6,am=.5,amh=(55,24)),K(34,.09,-5),HISS(2000,9000,.3,-9,0,a=.001,rel=.28,chop=70)],room=-15)),
'organ_chord':(1,s('organ_chord',[H(f,1.45,-3-j,0,h=(1,.55,.3,.35,.1,.2),a=.04,rel=.6,drive=.9,am=.12,amh=5.5,hi=5000) for j,f in enumerate((261.63,329.63,392.))]+[H(130.81,1.45,-5,0,h=(1,.4,.2),a=.05,rel=.6,drive=.9),HISS(800,5000,.12,-15,0,a=.004,rel=.1)],room=-11,size=2.2,var=0)),
'booth_open':(1,s('booth_open',[*CLK(-2,0,1500),H(100,.25,-6,.03,a=.03,rel=.1),HET(150,950,.16,-9,.08),*CLK(-6,.17,2200)])),
'buy':(1,s('buy',[M(2100,STEEL[:6],.03,-3,0,var=0),M(2700,STEEL[:6],.03,-4,.05,var=0),*CLK(-2,.11,1300),BELL(1175,-3,.14,.06)],var=0)),
'crate_open':(1,s('crate_open',[*CLK(-1,0,1100),*CLK(-3,.07,1300),N(1800,8000,.07,-7,.09,a=.02),M(170,STEEL,.09,-5,.16,wob=.02,wf=9),V(140,260,.26,-11,.12),G(110,52,.03,.07,-1,.42,drive=3),N(200,2500,.015,-5,.42)],room=-15)),
'boss_in':(1,s('boss_in',[H(36.7,1.95,-1,0,f1=55,a=.5,rel=.35,drive=6,am=.5,amh=(4,15),hi=2200),H(38.9,1.95,-4,0,f1=58.3,a=.5,rel=.35,drive=6,hi=3000),HISS(400,6500,1.9,-9,0,a=1.2,rel=.3,chop=22),HET(2600,60,1.5,-14,.1,a=.6),G(110,30,.09,.3,0,1.3,drive=5),M(82,STEEL,.35,-6,1.3,wob=.01),N(150,5000,.05,-4,1.3)],room=-11,size=2.4,var=0)),
'boss_down':(1,s('boss_down',[G(120,28,.1,.4,0,0,drive=5),N(120,6000,.09,-2),H(110,2.,-3,.02,f1=27,am=.7,amh=(30,3),dec=.8,drive=5,rel=.4),HISS(700,8000,1.9,-7,.02,a=.003,rel=1.7,chop=26),HET(3200,30,1.5,-11,.08,rel=.4),K(44,.4,-11),H(293.7,.9,-13,1.45,a=.3,rel=.4,h=(1,.3,.2),drive=.9),H(440,.9,-15,1.45,a=.3,rel=.4,h=(1,.3),drive=.9)],room=-11,size=2.2,var=0)),
'floor_up':(1,s('floor_up',[V(55,120,1.1,-7),HISS(900,6500,1.2,-11,0,a=.2,rel=.4,chop=16),HET(1900,15,1.1,-12,.05,a=.2)]+[H(f,1.75-.22*j,-6,.22+.22*j,h=(1,.35,.25,.1),a=.05,rel=.5,drive=.9,am=.1,amh=5) for j,f in enumerate((146.8,220,293.7,440))]+[*CLK(-6,1.15,1300),G(105,46,.04,.1,-3,1.15,drive=3)],room=-12,size=2,var=0)),
'surface':(1,s('surface',[HISS(700,8000,1.3,-6,0,a=.02,rel=.9,chop=20),HET(2400,8,1.2,-10,0,rel=.2)]+[H(f,3.9-.7-.1*j,-6-.7*j,.65+.1*j,h=(1,.4,.28,.14,.08),a=.35,rel=1.6,drive=.9,am=.08,amh=4.6+.3*j,hi=5200) for j,f in enumerate((146.8,220,293.7,370,440,587.3))]+[BELL(f,-9-j,1.25+.17*j,.5) for j,f in enumerate((587.3,740,880,1174.7))],room=-10,size=2.8,dark=3200,var=0)),
'ui_click':(1,s('ui_click',CLK(0,0,2400),room=None,var=0)),
'ui_back':(1,s('ui_back',CLK(0,0,1300)+[G(420,260,.01,.012,-6)],room=None,var=0)),
'amb_hum':(1,L(8.,loop_hum)),
}
assert set(R)==set(LEN)
