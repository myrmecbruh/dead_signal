"""Dead Signal models. blender -b --factory-startup --python models.py -- <out folder> <shots folder> [names]
Coordinates here are the game's: Y up, metres, weapons point to -Z, plate centrepieces face +Z. Colour is per vertex; material "glow" marks the parts the game lights."""
import bpy,bmesh,sys,math,random,os
from mathutils import Vector as V, Matrix as M, Euler
from mathutils.bvhtree import BVHTree
OUT,SHOTS,*ONLY=sys.argv[sys.argv.index('--')+1:]
STEEL=(.4,.41,.45);DARK=(.12,.12,.145);GUN=(.22,.23,.27);BONE=(.8,.75,.66);TAPE=(.17,.14,.12);BAKE=(.34,.15,.09);COPPER=(.72,.36,.17);RUST=(.36,.19,.12);RUB=(.07,.07,.08);BRASS=(.66,.5,.24)
TEAL=(.36,.88,.9);ORNG=(1,.62,.25);RED=(1,.35,.3);PALE=(.55,.85,1)
O={}; cur=None
def part(n,piv=(0,0,0)):
    global cur; O[n]=cur=dict(bm=bmesh.new(),piv=V(piv)); L=cur['bm'].loops.layers.float_color.new('Color'); cur['L']=L
def paint(fs,col,g,ch=()):
    cur.setdefault('n',0); cur['n']+=len(fs)
    for f in fs:
        k=(1.45 if f in ch else 1)*random.uniform(.94,1.05); f.material_index=1 if g else 0; f.smooth=False
        for l in f.loops: l[cur['L']]=(*[min(1,c*(1 if g else k)) for c in col],1)
def B(c,s,col,bev=.0,rot=(0,0,0),g=0,top=(1,1)):
    """box; bev = chamfer in metres, top = scale of the upper face (x,z)"""
    bm=cur['bm']; r=bmesh.ops.create_cube(bm,size=1); vs=r['verts']
    for v in vs:
        t=v.co.y>0; v.co=V((v.co.x*s[0]*(top[0] if t else 1),v.co.y*s[1],v.co.z*s[2]*(top[1] if t else 1)))
    fs=list({f for v in vs for f in v.link_faces}); ch=set()
    if bev:
        e=list({e for v in vs for e in v.link_edges}); q=bmesh.ops.bevel(bm,geom=e,offset=min(bev,min(s)*.45),segments=1,affect='EDGES',profile=.5); fs=list({f for v in q['verts'] for f in v.link_faces}); vs=list({v for f in fs for v in f.verts})   # bevel rebuilds every face, so collect them afresh
        big=sorted(fs,key=lambda f:-f.calc_area())[:6]; ch=set(fs)-set(big)
    m=M.Translation(V(c))@Euler(rot,'YXZ').to_matrix().to_4x4()
    for v in vs: v.co=m@v.co
    paint(fs,col,g,ch)
def C(a,b,r,col,n=8,r2=None,g=0,cap=1,roll=None):
    """tube from a to b"""
    bm=cur['bm']; a,b=V(a),V(b); r2=r if r2 is None else r2; d=(b-a).normalized(); q=V((0,0,1)).rotation_difference(d); roll=math.pi/n if roll is None else roll
    ring=lambda p,R:[bm.verts.new(p+q@V((math.cos(roll+i*math.tau/n)*R,math.sin(roll+i*math.tau/n)*R,0))) for i in range(n)]
    A,Z=ring(a,r),ring(b,r2); fs=[bm.faces.new((A[i],A[(i+1)%n],Z[(i+1)%n],Z[i])) for i in range(n)]
    if cap: fs+=[bm.faces.new(A[::-1]),bm.faces.new(Z)]
    paint(fs,col,g)
def R(c,ax,rad,r,col,n=12,m=4,g=0,arc=1.):
    bm=cur['bm']; q=V((0,0,1)).rotation_difference(V(ax).normalized()); c=V(c); k=n if arc>=1 else n+1; rs=[]
    for i in range(k):
        t=i*math.tau*arc/n; rs.append([bm.verts.new(c+q@V((math.cos(t)*(rad+r*math.cos(u)),math.sin(t)*(rad+r*math.cos(u)),r*math.sin(u)))) for u in [(j+.5)*math.tau/m for j in range(m)]])
    paint([bm.faces.new((rs[i][j],rs[(i+1)%k][j],rs[(i+1)%k][(j+1)%m],rs[i][(j+1)%m])) for i in range(n if arc>=1 else n) for j in range(m)],col,g)
def cable(pts,r,col,n=5):
    for a,b in zip(pts,pts[1:]): C(a,b,r,col,n,cap=0)
def dish(c,ax,rad,dep,col,n=10):
    """open bowl with a back, facing ax"""
    c,ax=V(c),V(ax).normalized(); C(c-ax*dep,c,rad*.28,col,n,rad,cap=0); C(c,c-ax*dep*.75,rad*.94,tuple(x*.7 for x in col),n,rad*.12,cap=0); C(c-ax*dep*1.25,c-ax*dep*.75,rad*.3,DARK,6)
    C(c-ax*dep*.8,c+ax*rad*.35,rad*.05,STEEL,4)

# ---------------- weapons
def w_breaker():
    part('w_breaker'); C((0,0,.15),(0,0,-.62),.026,STEEL,6)
    for i in range(6): C((0,0,.125-i*.045),(0,0,.09-i*.045),.036,TAPE if i%2 else (.24,.2,.17),7)
    B((0,0,.165),(.085,.085,.05),BONE,.015); R((0,0,-.17),(0,0,1),.034,.012,BONE,8)
    B((0,.0,-.66),(.12,.12,.16),BONE,.025); B((0,.0,-.66),(.128,.05,.09),TEAL,g=1); C((0,0,-.735),(0,.03,-.80),.045,STEEL,6,.04)
    for s in(-1,1): B((s*.032,.085,-.80),(.04,.15,.045),STEEL,.01,(-.5,0,0),top=(.7,.35))
    B((0,-.085,-.66),(.07,.1,.06),STEEL,.012,top=(1.4,1.4)); C((0,.062,-.66),(0,.075,-.66),.024,DARK,6)
    for v in cur['bm'].verts: v.co.z*=.85
def grip(z=0,col=TAPE): 
    B((0,-.045,z+.02),(.062,.15,.085),col,.016,(-.28,0,0),top=(1,.9))
    for i in range(3): B((0,-.02-i*.034,z+.018-i*.01+.002),(.07,.012,.092),DARK,rot=(-.28,0,0))
    R((0,-.012,z-.075),(1,0,0),.034,.007,GUN,8); B((0,-.012,z-.065),(.014,.045,.014),BONE,rot=(.3,0,0))
def w_tuner():
    part('w_tuner'); grip(); B((0,.085,-.09),(.105,.125,.36),BAKE,.02); B((0,.155,-.09),(.07,.02,.3),GUN,.006); B((0,.085,-.275),(.112,.13,.03),BRASS,.008); B((0,.085,.092),(.09,.105,.02),DARK,.006)
    C((0,.095,-.28),(0,.095,-.40),.032,GUN,8); C((0,.095,-.40),(0,.095,-.50),.024,STEEL,8); C((0,.095,-.50),(0,.095,-.58),.017,STEEL,8); C((0,.095,-.565),(0,.095,-.6),.027,BRASS,8)
    for s in(-1,1): C((s*.05,.082,-.13),(s*.064,.082,-.13),.05,BRASS,12); C((s*.062,.082,-.13),(s*.07,.082,-.13),.041,BONE,12); B((s*.0735,.098,-.13),(.006,.036,.008),RED,g=1); C((s*.066,.082,-.13),(s*.08,.082,-.13),.012,DARK,6)
    B((-.054,.085,-.02),(.006,.05,.06),TEAL,g=1); B((.054,.085,-.02),(.006,.05,.06),TEAL,g=1); B((0,.17,.01),(.03,.02,.07),TEAL,g=1)
    for i in range(3): B((0,.1-i*.022,.103),(.06,.009,.006),STEEL)
    B((0,.178,-.25),(.012,.03,.02),BONE)
def w_scatter():
    part('w_scatter'); grip(.02); B((0,.075,-.03),(.12,.13,.28),GUN,.022); B((0,.147,-.03),(.06,.02,.22),DARK,.006); B((0,.05,.15),(.085,.1,.12),BAKE,.02,(.2,0,0)); B((0,.035,.215),(.09,.12,.025),RUB,.008,(.2,0,0))
    for i,(x,y) in enumerate([(0,.1),(-.04,.085),(.04,.085),(-.022,.045),(.022,.045)]):
        C((x,y,-.16),(x,y,-.52),.021,STEEL if i%2 else (.5,.5,.53),6); C((x,y,-.5),(x,y,-.6),.014,BRASS,6); C((x,y,-.6),(x,y,-.615),.02,DARK,6)
    for z in(-.2,-.47): B((0,.073,z),(.135,.105,.028),DARK,.012)
    for s in(-1,1):
        for i in range(3): B((s*.061,.095,-.09+i*.045),(.006,.05,.02),ORNG,g=1)
    B((0,.13,-.47),(.014,.03,.02),ORNG,g=1); C((.062,.05,.04),(.09,.05,.04),.012,STEEL,6)
    part('pump',(0,.02,-.33)); B((0,.015,-.33),(.105,.06,.16),BAKE,.018)
    for i in range(3): B((0,.013,-.285-i*.045),(.112,.05,.014),TAPE)
def w_carrier():
    part('w_carrier'); grip(.04); B((0,.075,-.06),(.095,.12,.36),GUN,.018); B((0,.07,.19),(.07,.085,.16),DARK,.015); B((0,.055,.275),(.075,.14,.03),RUB,.01)
    C((0,.085,-.24),(0,.085,-.5),.037,STEEL,8); C((0,.085,-.5),(0,.085,-.6),.018,GUN,6); C((0,.085,-.585),(0,.085,-.63),.03,DARK,6)
    for i in range(4): R((0,.085,-.27-i*.065),(0,0,1),.037,.011,RED if i%2 else DARK,8,4,g=i%2)
    C((-.02,-.06,-.14),(.075,-.06,-.14),.095,DARK,12); C((-.03,-.06,-.14),(-.018,-.06,-.14),.075,STEEL,12); C((-.038,-.06,-.14),(-.028,-.06,-.14),.03,RED,8,g=1)
    for a in range(4): t=a*math.pi/2+.4; B((-.034,-.06+math.cos(t)*.052,-.14+math.sin(t)*.052),(.008,.02,.02),DARK)
    cable([(-.03,-.0,-.2),(-.075,.05,-.22),(-.08,.1,-.17),(-.045,.125,-.1)],.013,RED); cable([(.05,.0,-.2),(.085,.05,-.24),(.05,.08,-.3)],.012,RUB)
    B((0,.15,-.05),(.03,.03,.22),STEEL,.006); B((0,.172,.03),(.05,.03,.03),DARK,.006); B((0,.172,.047),(.026,.014,.006),RED,g=1)
    for s in(-1,1): B((s*.049,.09,.05),(.006,.03,.07),RED,g=1)
def w_lance():
    part('w_lance'); grip(.05); B((0,.075,.03),(.115,.13,.24),(.25,.25,.32),.022); B((0,.07,.17),(.09,.1,.07),DARK,.018)
    for s in(-1,1): B((s*.034,.075,-.36),(.022,.045,.6),(.33,.33,.4),.006); C((s*.063,.06,.07),(s*.063,.06,-.05),.022,COPPER,6)
    C((0,.075,-.08),(0,.075,-.66),.014,PALE,6,g=1); B((0,.075,-.675),(.105,.075,.035),DARK,.01); C((0,.075,-.69),(0,.075,-.72),.026,PALE,8,.018,g=1)
    B((0,.15,.03),(.05,.025,.18),GUN,.008); B((0,.166,.05),(.026,.01,.1),PALE,g=1); cable([(.05,.12,.06),(.085,.15,-.0),(.075,.13,-.08),(.045,.09,-.11)],.011,RUB); cable([(-.05,.12,.06),(-.085,.15,-.0),(-.075,.13,-.08),(-.045,.09,-.11)],.011,RUB)
    for i in range(4): B((0,.024,-.16-i*.14),(.05,.03,.03),DARK)
    for i in range(4):
        z=-.16-i*.14; part(f'coil{i+1}',(0,.075,z))
        for d in(-.02,0,.02): R((0,.075,z+d),(0,0,1),.067 if d else .074,.0135,COPPER,10,3)
# ---------------- plate centrepieces
def bolts(p,r,h,col=STEEL):
    for x,z in p: C((x,0,z),(x,h,z),r,col,6)
def p_mast():
    A=(1,.55,.12); part('p_mast'); B((0,.09,0),(1.0,.18,1.0),GUN,.05); bolts([(x*.38,z*.38) for x in(-1,1) for z in(-1,1)],.055,.24)
    C((0,.15,0),(0,1.85,0),.13,STEEL,8,.085); C((0,.18,0),(0,.42,0),.24,DARK,8,.15); C((0,1.8,0),(0,1.92,0),.16,DARK,8)
    for a in range(3): t=a*math.tau/3+.5; C((math.cos(t)*.44,.16,math.sin(t)*.44),(0,1.25,0),.03,STEEL,4)
    B((0,.78,.13),(.26,.4,.16),(.33,.29,.26),.03); B((0,.84,.215),(.14,.08,.02),A,g=1); R((0,1.45,0),(0,1,0),.12,.03,A,8,4,g=1); cable([(.1,.7,.12),(.2,1.0,.08),(.16,1.5,0),(.06,1.8,0)],.022,RUB)
    part('head',(0,1.95,0)); B((0,2.0,-.06),(.34,.22,.36),(.34,.36,.42),.04); dish((0,2.0,.3),(0,0,1),.27,.16,(.62,.6,.56)); C((0,2.0,.34),(0,2.0,.44),.045,A,6,g=1)
    for s in(-1,1): B((s*.18,2.0,-.06),(.03,.12,.2),A,g=1)
    C((.1,2.08,-.18),(.1,2.2,-.18),.012,STEEL,4)
def p_lamp():
    A=(1,.36,.14); part('p_lamp'); C((0,0,0),(0,.1,0),.48,GUN,10,.42); C((0,.1,0),(0,.95,0),.07,STEEL,8); C((0,.1,0),(0,.25,0),.16,DARK,8,.09); C((0,.55,0),(0,.68,0),.11,DARK,8)
    for a in range(3): t=a*math.tau/3+.3; B((math.cos(t)*.4,.05,math.sin(t)*.4),(.22,.1,.12),RUB,.02,(0,-t,0))
    B((0,.42,.1),(.2,.2,.1),(.33,.27,.27),.02); B((0,.45,.155),(.1,.05,.015),A,g=1)
    cable([(.08,.45,.08),(.24,.3,.1),(.3,.08,.3),(.46,.03,.42)],.022,RUB)
    part('head',(0,1.22,0)); B((0,.97,0),(.62,.06,.1),DARK,.012)
    for s in(-1,1): B((s*.3,1.12,0),(.04,.34,.1),DARK,.01); C((s*.27,1.24,0),(s*.36,1.24,0),.055,BONE,6)
    C((0,1.24,-.26),(0,1.24,.24),.21,(.3,.25,.27),10,.25); C((0,1.24,-.33),(0,1.24,-.26),.12,DARK,8,.2); C((0,1.24,.2),(0,1.24,.252),.215,A,10,g=1)
    for i in range(3): R((0,1.24,-.18+i*.1),(0,0,1),.225+i*.006,.018,DARK,10,4)
    for s,ax in((1,0),(-1,0),(1,1),(-1,1)):
        if ax: B((s*.3,1.24,.34),(.02,.34,.22),DARK,rot=(0,s*.45,0))
        else: B((0,1.24+s*.3,.34),(.34,.02,.22),DARK,rot=(-s*.45,0,0))
def p_booth():
    A=(1,.82,.2); part('p_booth'); B((0,.08,0),(1.5,.16,.8),DARK,.03); B((0,1.08,-.04),(1.4,1.9,.68),(.42,.4,.3),.06); B((0,2.1,.0),(1.5,.2,.8),(.3,.27,.18),.04); B((0,2.1,.405),(1.2,.11,.02),A,g=1)
    B((-.18,1.42,.3),(.86,.66,.1),DARK,.04); B((-.18,1.42,.355),(.7,.5,.02),(.5,.42,.14),g=1)
    for i in range(3): B((-.18,1.56-i*.13,.368),(.56-i*.12,.045,.008),A,g=1)
    B((.5,1.4,.3),(.26,.62,.08),STEEL,.02); B((.5,1.6,.345),(.13,.03,.02),DARK); B((.5,1.6,.35),(.05,.05,.02),A,g=1)
    for y in range(3):
        for x in range(2): B((.45+x*.1,1.46-y*.09,.35),(.065,.055,.03),BONE)
    B((0,.52,.3),(.98,.34,.08),STEEL,.02); B((0,.52,.342),(.84,.2,.01),RUB); B((0,.88,.31),(1.24,.05,.06),A,.0,g=1)
    for i in range(4): B((.0,.3-i*.04,.302),(1.1,.018,.01),DARK)
    for s in(-1,1): B((s*.68,1.08,.28),(.07,1.86,.09),(.3,.27,.18),.015); 
    B((-.62,.6,.33),(.06,.3,.05),RUST); C((.72,1.5,-.1),(.78,1.5,-.1),.12,DARK,8); cable([(.76,1.4,-.1),(.8,1.0,-.12),(.76,.5,-.2),(.72,.12,-.28)],.025,RUB)
def p_crate():
    A=(.92,.64,.12); W=(.46,.38,.27); part('p_crate'); B((0,.44,0),(1.56,.8,1.56),W,.04)
    for x in(-1,1):
        for z in(-1,1): B((x*.77,.45,z*.77),(.16,.9,.16),GUN,.03)
    for y in(.1,.82):
        for s in(-1,1): B((0,y,s*.79),(1.4,.11,.08),GUN,.015); B((s*.79,y,0),(.08,.11,1.4),GUN,.015)
    B((0,.47,.79),(.44,.3,.06),DARK,.02); B((0,.5,.826),(.28,.1,.015),A,g=1); B((0,.38,.83),(.1,.07,.03),BRASS)
    for s in(-1,1): B((s*.52,.47,.785),(.3,.1,.012),BONE,rot=(0,0,s*.7)); C((s*.8,.6,-.16),(s*.8,.6,.16),.025,STEEL,5); B((s*.79,.47,0),(.02,.3,.5),RUST)
    B((0,.852,0),(1.3,.02,1.3),A,g=1)
    part('lid',(0,.9,-.83)); B((0,1.02,0),(1.7,.2,1.7),W,.05)
    for s in(-1,1): B((s*.5,1.04,0),(.16,.24,1.72),GUN,.03); B((s*.5,.92,.83),(.12,.2,.07),STEEL,.015)
    B((0,1.125,0),(.6,.03,.4),BONE,.01); B((0,1.145,0),(.4,.012,.08),RED); B((0,.94,.852),(.7,.03,.012),A,g=1)
def p_rack():
    A=(1,.93,.5); part('p_rack')
    for s in(-1,1): B((s*.93,1.0,0),(.12,2.0,.14),GUN,.025); B((s*.93,.05,0),(.2,.1,.4),DARK,.025); C((s*.93,.08,-.16),(s*.93,.8,-.02),.025,STEEL,4)
    B((0,1.1,-.03),(1.76,1.5,.07),(.36,.33,.29),.015); B((0,1.95,.02),(1.8,.1,.14),GUN,.02); B((0,1.95,.095),(1.3,.04,.012),A,g=1)
    for y in(.62,1.12,1.6): B((0,y,.03),(1.7,.07,.06),STEEL,.012)
    for x in(-.6,0,.6):
        for y in(1.12,1.6): B((x,y,.07),(.1,.13,.03),DARK,.01); C((x,y,.07),(x,y-.02,.17),.018,BRASS,5); C((x,y-.02,.165),(x,y+.07,.185),.018,BRASS,5)
        B((x,1.36,.01),(.2,.3,.012),(.25,.23,.21)); B((x,.8,.012),(.24,.09,.015),BONE)
        B((x,.46,.09),(.36,.04,.2),DARK,.01); B((x,1.77,.012),(.05,.05,.015),A,g=1)
    B((.72,.32,.05),(.3,.2,.16),RUST,.02)
def p_organ():
    A=(.55,1,.8); W=(.38,.3,.25); part('p_organ'); B((0,.09,0),(2.4,.18,1.2),DARK,.04); B((0,.62,.05),(2.1,.95,.8),W,.05); B((0,1.12,.42),(1.7,.08,.36),GUN,.02); B((0,1.24,.18),(1.9,.3,.2),W,.03)
    for i in range(11): B((-.66+i*.132,1.18,.46),(.1,.05,.24),BONE)
    for i in range(11):
        if i%7 not in(2,6): B((-.594+i*.132,1.215,.41),(.055,.04,.14),RUB)
    B((0,1.27,.287),(1.2,.05,.012),A,g=1)
    H=[2.2,2.8,3.3,3.5,3.1,2.65,2.05]
    for i,h in enumerate(H):
        x=-.96+i*.32; z=-.22-.08*(i%2); C((x,.9,z),(x,h-.22,z),.115,(.55,.5,.42) if i%2 else (.62,.57,.48),8,cap=0); C((x,h-.24,z),(x,h,z),.115,BRASS,8,.17,cap=0); C((x,h-.01,z),(x,h-.16,z),.155,DARK,8,.05,cap=0)
        C((x,h-.13,z),(x,h-.06,z),.06,A,5,g=1); C((x,1.62+(i%3)*.12,z+.09),(x,1.62+(i%3)*.12,z+.15),.09,DARK,6,.1); C((x,1.62+(i%3)*.12,z+.15),(x,1.62+(i%3)*.12,z+.155),.05,A,6,g=1)
    for s in(-1,1): C((s*.62,.6,.44),(s*.62,.6,.5),.3,DARK,10); C((s*.62,.6,.5),(s*.62,.6,.44),.25,(.25,.24,.24),10,.1); C((s*.62,.6,.46),(s*.62,.6,.51),.08,A,8,g=1); cable([(s*1.05,.5,.1),(s*1.16,.9,-.1),(s*1.12,1.6,-.3),(s*.9,1.9,-.34)],.04,RUB)
    B((0,.3,.5),(.5,.1,.16),STEEL,.02); B((0,2.0,-.42),(2.1,.09,.06),GUN)
def p_spire():
    A=(1,.76,.5); S=(.56,.54,.6); part('p_spire'); w=lambda y:1.3-y*.125
    for x in(-1,1):
        for z in(-1,1): B((x*1.3,.14,z*1.3),(.4,.28,.4),(.42,.41,.4),.05)
    Y=[.2,1.9,3.5,5.0,6.4,7.7]; cs=[(1,1),(-1,1),(-1,-1),(1,-1)]
    for k,(a,b) in enumerate(zip(Y,Y[1:])):
        for i,(x,z) in enumerate(cs):
            X,Z=cs[(i+1)%4]; p=lambda x,z,y:(x*w(y),y,z*w(y)); C(p(x,z,a),p(x,z,b),.085-.008*k,S if k%2 else (.6,.3,.22),4,cap=0); C(p(x,z,b),p(X,Z,b),.045,STEEL,4,cap=0); C(p(x,z,a),p(X,Z,b),.032,STEEL,4,cap=0); C(p(X,Z,a),p(x,z,b),.032,STEEL,4,cap=0)
    B((0,7.75,0),(.95,.1,.95),DARK,.02); C((0,7.8,0),(0,8.5,0),.14,S,8,.09); B((0,.75,0),(1.1,1.1,.8),(.36,.35,.38),.06); B((0,.95,.41),(.6,.2,.015),A,g=1); C((0,1.3,0),(0,7.7,0),.05,RUB,5,cap=0)
    dish((.0,3.6,1.12),(0,.1,1),.55,.28,(.66,.64,.6)); dish((-.95,5.1,0),(-1,.1,0),.42,.22,(.66,.64,.6)); dish((.3,6.3,-.78),(.2,.1,-1),.34,.18,(.66,.64,.6))
    for i in range(3): R((0,8.05+i*.16,0),(0,1,0),.2-.02*i,.035,COPPER,8,4)
    part('beacon',(0,8.75,0)); C((0,8.5,0),(0,8.56,0),.24,DARK,8); C((0,8.56,0),(0,8.86,0),.19,A,8,.16,g=1); C((0,8.86,0),(0,9.0,0),.22,DARK,8,.05)
    for i in range(4): t=i*math.pi/2+.78; C((math.cos(t)*.21,8.54,math.sin(t)*.21),(math.cos(t)*.19,8.88,math.sin(t)*.19),.018,STEEL,4,cap=0)
def p_van():
    P=(.62,.6,.53); part('p_van')   # on its side: roof to +Z, wheels to -Z
    B((-.35,.92,.0),(3.4,1.8,1.9),P,.14); B((1.6,.92,-.22),(.95,1.72,1.4),P,.14); B((1.5,.92,.48),(.62,1.6,.34),(.08,.1,.12),.03,(0,.75,0)); B((-.35,1.0,.96),(2.9,.1,.04),STEEL); B((-.35,.5,.96),(2.9,.1,.04),STEEL)
    B((-.4,1.835,.1),(2.2,.02,.5),(.62,.2,.17)); B((.9,1.835,.12),(.4,.02,.6),(.08,.1,.12)); B((-.6,1.84,-.45),(1.2,.02,.12),RUST)
    B((-.1,.92,-.98),(3.7,.5,.12),DARK,.02)
    for x in(-1.35,1.25):
        for y in(.32,1.52): C((x,y-.13,-.92),(x,y+.13,-.92),.36,RUB,10); C((x,y+.125,-.92),(x,y+.15,-.92),.2,STEEL,8)
        C((x,.3,-.92),(x,1.5,-.92),.05,RUST,5)
    B((-2.06,.92,.0),(.06,1.5,1.5),(.5,.48,.43),.02); B((-2.1,.92,0),(.02,.03,1.4),DARK)
    for y in(.4,1.45): B((-2.09,y,-.7),(.03,.16,.14),RED,g=1); B((2.08,y,-.45),(.03,.2,.2),(.9,.85,.7),g=1)
    B((2.1,.92,-.72),(.1,1.6,.18),GUN,.03)
    for i in range(3): B((-1.2+i*.1,.93,.975),(.05,.5,.02),(.62,.2,.17))
    part('dish',(-.5,1.85,.35)); C((-.5,1.8,.35),(-.5,2.02,.35),.07,DARK,6); dish((-.42,2.12,.42),(.35,.8,.35),.56,.24,(.72,.7,.64),12)
def p_barricade():
    G=(.5,.5,.55); part('p_barricade')
    for s in(-1,1):
        for z in(-1,1): B((s*.88,.52,z*.17),(.1,1.08,.08),GUN,.015,(-z*.3,0,0))
        B((s*.88,.3,0),(.08,.07,.5),GUN)
    B((0,.93,.05),(2.4,.24,.07),BONE,.015); B((0,.58,.17),(2.3,.2,.07),BONE,.015)
    for i in range(5): B((-.96+i*.48,.93,.088),(.17,.235,.012),(.62,.2,.17),rot=(0,0,0)); 
    for i in range(4): B((-.72+i*.48,.58,.208),(.17,.195,.012),(.62,.2,.17))
    for s in(-1,1): C((s*1.0,1.05,.05),(s*1.0,1.1,.05),.07,DARK,6)
    bag=[(-.8,.1,.42,.1),(-.2,.1,.46,-.1),(.42,.1,.42,.12),(.95,.1,.4,-.2),(-.5,.27,.42,-.06),(.12,.27,.44,.08),(-.85,.1,-.42,.2),(.75,.1,-.42,-.1)]
    for x,y,z,r in bag: B((x,y,z),(.58,.19,.32),random.choice([(.45,.42,.36),(.4,.38,.33),(.5,.46,.39)]),.07,(0,r,random.uniform(-.05,.05)))
def prop_monitor():
    part('prop_monitor'); B((0,.4,.08),(.9,.74,.42),(.36,.34,.32),.05); B((0,.42,-.24),(.64,.52,.34),(.25,.24,.23),.06); B((-.09,.43,.29),(.62,.54,.04),DARK,.03); B((-.09,.43,.3),(.5,.42,.04),(.07,.1,.11),.04); B((.33,.43,.295),(.14,.5,.02),DARK)
    for i in range(3): C((.33,.6-i*.13,.3),(.33,.6-i*.13,.34),.04,BONE,6)
    B((.33,.23,.31),(.04,.03,.02),(.8,.1,.12),g=1); B((-.09,.43,.323),(.44,.018,.004),(.35,.45,.5),g=1); C((-.25,.76,-.0),(-.42,1.08,-.06),.012,STEEL,4); C((-.2,.76,-.0),(-.02,1.02,-.05),.012,STEEL,4)
    for s in(-1,1): B((s*.3,.02,.08),(.1,.05,.34),RUB)
def prop_cabinet():
    part('prop_cabinet'); B((0,.72,0),(.8,1.36,.66),(.33,.36,.33),.04); B((0,.04,0),(.74,.08,.6),DARK); B((0,.72,.335),(.68,1.22,.02),DARK)
    for i in range(4):
        y=1.2-i*.29; B((0,y,.345),(.64,.25,.03),(.4,.42,.38) if i!=2 else (.27,.28,.26),.012)
        for x in range(3): B((-.22+x*.09,y+.05,.365),(.05,.05,.015),[(.8,.1,.12),(1,.7,.2),(.3,.32,.3)][(x+i)%3],g=int((x+i)%3<2 and i!=2))
        C((.2,y,.36),(.2,y,.385),.05,BONE,6); B((-.1,y-.06,.365),(.3,.02,.02),STEEL)
    cable([(.36,1.2,-.2),(.46,.8,-.2),(.44,.3,-.1),(.5,.03,.1)],.025,RUB)
def prop_rubble():
    part('prop_rubble'); random.seed(4)
    for x,z,s,h in[(-.3,.05,.52,.26),(.24,-.1,.56,.32),(.02,.3,.38,.2),(.42,.3,.26,.15),(-.5,-.28,.26,.16),(.0,-.4,.34,.18),(-.05,.0,.42,.38)]: B((x,h*.42,z),(s,h,s*.8),random.choice([(.4,.39,.38),(.34,.33,.33),(.45,.43,.4)]),.05,(random.uniform(-.25,.25),random.uniform(0,3),random.uniform(-.25,.25)),top=(.8,.75))
    for a,b in[((-.2,.2,.1),(-.55,.5,.25)),((.2,.25,-.1),(.5,.52,-.3)),((.05,.3,.05),(.1,.62,.2))]: C(a,b,.017,RUST,4)
def prop_lamp():
    part('prop_lamp'); B((0,.08,0),(.5,.16,.5),(.36,.35,.34),.04); C((0,.16,0),(0,2.7,0),.07,STEEL,6,.045); C((0,.16,0),(0,.5,0),.11,GUN,6,.08); C((0,2.65,0),(.42,2.85,0),.035,STEEL,5); B((.5,2.83,0),(.5,.1,.24),GUN,.03); B((.52,2.775,0),(.36,.03,.16),(1,.78,.4),g=1); B((0,1.2,.08),(.2,.28,.03),BONE,.01); B((0,1.2,.1),(.13,.05,.01),RED)
# ---------------- build-mode items
def i_turret():
    A=(1,.6,.2); part('i_turret')
    for a in range(3): t=a*math.tau/3+math.pi/2; C((math.cos(t)*.5,.04,math.sin(t)*.5),(0,.72,0),.04,STEEL,5); B((math.cos(t)*.52,.03,math.sin(t)*.52),(.17,.06,.12),RUB,.015,(0,-t,0))
    C((0,.6,0),(0,.86,0),.1,DARK,8); C((0,.35,0),(0,.6,0),.045,GUN,6)
    part('head',(0,.95,0)); B((0,1.0,-.04),(.34,.28,.46),(.36,.37,.42),.045); B((0,1.16,-.06),(.2,.06,.28),DARK,.015)
    for s in(-1,1): C((s*.075,1.0,.18),(s*.075,1.0,.56),.035,GUN,6); C((s*.075,1.0,.5),(s*.075,1.0,.6),.05,DARK,6); B((s*.173,1.02,-.08),(.012,.07,.22),A,g=1)
    C((-.17,.96,-.02),(-.3,.96,-.02),.13,DARK,8); B((0,1.08,.195),(.1,.05,.012),A,g=1); C((.1,1.18,-.18),(.1,1.42,-.2),.01,STEEL,4)
def i_spikes():
    A=(1,.3,.72); part('i_spikes'); B((0,.05,0),(1.3,.1,1.3),GUN,.03)
    for s in(-1,1): B((s*.6,.11,0),(.08,.05,1.24),A,.0,g=1); B((0,.105,s*.6),(1.1,.04,.08),STEEL)
    for x in(-1,0,1):
        for z in(-1,0,1): C((x*.36,.1,z*.36),(x*.36,.115,z*.36),.1,DARK,8)
    part('spikes',(0,.1,0))
    for x in(-1,0,1):
        for z in(-1,0,1): C((x*.36,.08,z*.36),(x*.36,.3,z*.36),.06,STEEL,6,.045,cap=0); C((x*.36,.3,z*.36),(x*.36,.62 if x or z else .72,z*.36),.05,BONE,6,.004)
def i_snare():
    A=(.66,.36,1); part('i_snare'); C((0,0,0),(0,.1,0),.6,GUN,10,.54); C((0,.1,0),(0,.5,0),.09,DARK,8,.07); 
    for i in range(5): R((0,.14+i*.075,0),(0,1,0),.3-i*.028,.034,COPPER,12,4)
    R((0,.115,0),(0,1,0),.47,.028,A,14,4,g=1); C((0,.5,0),(0,.62,0),.11,A,8,.07,g=1); C((0,.62,0),(0,.67,0),.09,DARK,8)
    for a in range(4): t=a*math.pi/2+.78; B((math.cos(t)*.5,.09,math.sin(t)*.5),(.16,.16,.12),DARK,.02,(0,-t,0)); C((math.cos(t)*.46,.1,math.sin(t)*.46),(math.cos(t)*.1,.52,math.sin(t)*.1),.014,RUB,4)
def i_mine():
    part('i_mine'); C((0,0,0),(0,.13,0),.34,GUN,10,.28); C((0,.13,0),(0,.19,0),.19,BAKE,8); C((0,.19,0),(0,.44,0),.14,(.75,.72,.66),8,.15,g=1); C((0,.44,0),(0,.55,0),.15,(.75,.72,.66),8,.05,g=1); C((0,.55,0),(0,.59,0),.03,DARK,6)
    for i in range(3): R((0,.24+i*.08,0),(0,1,0),.152,.008,DARK,8,3)
    for a in range(3): t=a*math.tau/3; C((math.cos(t)*.3,.08,math.sin(t)*.3),(math.cos(t)*.46,.02,math.sin(t)*.46),.03,STEEL,5); C((math.cos(t)*.22,.13,math.sin(t)*.22),(math.cos(t)*.22,.17,math.sin(t)*.22),.03,(1,.2,.2),6,g=1)

ALL={k:f for k,f in list(globals().items()) if callable(f) and k[:2] in('w_','p_','i_') or k.startswith('prop_')}
CV=M(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))   # game axes to Blender axes
def mats():
    r=[]
    for n in('paint','glow'):
        m=bpy.data.materials.get(n) or bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes.get('Principled BSDF')
        a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='Color'; t.links.new(a.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8
        if n=='glow': b.inputs['Emission Color'].default_value=(1,1,1,1); b.inputs['Emission Strength'].default_value=1
        r.append(m)
    return r
def run(name):
    bpy.ops.wm.read_factory_settings(use_empty=True); O.clear(); random.seed(name); ALL[name](); mt=mats(); obs=[]; tris=0
    # hollow shade: rays from every corner against the whole model, baked into the vertex colours
    vv=[];pp=[]
    for o in O.values():
        assert o['n']==len(o['bm'].faces),(name,'unpainted faces'); o['bm'].verts.index_update(); k=len(vv); vv+=[v.co.copy() for v in o['bm'].verts]; pp+=[[v.index+k for v in f.verts] for f in o['bm'].faces]
    tree=BVHTree.FromPolygons(vv,pp); lo=V([min(v[i] for v in vv) for i in range(3)]); hi=V([max(v[i] for v in vv) for i in range(3)]); size=max(hi-lo); rr=random.Random(1)
    D=[V((rr.gauss(0,1),rr.gauss(0,1),rr.gauss(0,1))).normalized() for _ in range(28)]
    for n,o in O.items():
        bm=o['bm']
        for f in bm.faces:
            f.normal_update(); c=f.calc_center_median()
            if f.material_index: continue
            for l in f.loops:
                p=l.vert.co.lerp(c,.08)+f.normal*size*.002; h=0
                for d in D:
                    d=d if d.dot(f.normal)>0 else -d; q=tree.ray_cast(p,d,size*.22)
                    if q[0] is not None: h+=1-q[3]/(size*.22)
                k=1-.62*min(1,h/len(D)*1.5); q=l[o['L']]; l[o['L']]=(q[0]*k,q[1]*k,q[2]*k,1)
        bmesh.ops.triangulate(bm,faces=bm.faces[:]); tris+=len(bm.faces)
        for v in bm.verts: v.co=CV@(v.co-o['piv'])
        me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); me.color_attributes.active_color=me.color_attributes['Color']; me.color_attributes.render_color_index=0
        for m in mt: me.materials.append(m)
        ob=bpy.data.objects.new(n,me); ob.location=CV@o['piv']; bpy.context.scene.collection.objects.link(ob); obs.append(ob)
    for ob in obs[1:]:
        loc=ob.location.copy(); ob.parent=obs[0]; ob.location=loc-obs[0].location
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb',export_format='GLB',export_yup=True,export_apply=True,export_texcoords=False,export_normals=True,export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False)
    print(f'MODEL {name} tris {tris} size {hi.x-lo.x:.2f} {hi.y-lo.y:.2f} {hi.z-lo.z:.2f} from y {lo.y:.2f} parts {",".join(O)}')
    s=bpy.context.scene; s.render.engine='BLENDER_WORKBENCH'; sh=s.display.shading; sh.light='STUDIO'; sh.color_type='VERTEX'; sh.show_cavity=False; sh.show_shadows=True; s.display.shadow_shift=.2; s.view_settings.view_transform='Standard'; s.render.film_transparent=False
    w=bpy.data.worlds.new('w'); s.world=w; w.color=(.1,.09,.13); sh.background_type='WORLD'; s.render.resolution_x=s.render.resolution_y=420
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera=cam; mid=CV@((lo+hi)/2)
    d=V((-1,1.0,.75)) if name[0]=='w' else V((.65,-1,.5)); d.normalize(); d=V((-1.3,-.75,.7)).normalized() if name[0]=='w' else d   # weapons: from behind, above and left, as the player sees them
    cam.data.type='ORTHO'; cam.data.ortho_scale=(hi-lo).length*.92; cam.data.clip_end=200; cam.location=mid+d*40; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); s.render.filepath=f'{SHOTS}/{name}.png'; bpy.ops.render.render(write_still=True)
for n in (ONLY or list(ALL)): run(n)
