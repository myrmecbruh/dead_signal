"""Checks assets/models against the brief, reading the files themselves. python check_glb.py <models folder>"""
import sys,os,json,struct
D=sys.argv[1]; bad=0
WANT={'w_breaker':(),'w_tuner':(),'w_scatter':(),'w_carrier':(),'w_lance':('coil1','coil2','coil3','coil4'),'p_mast':('head',),'p_lamp':('head',),'p_booth':(),'p_crate':('lid',),'p_rack':(),'p_organ':(),'p_spire':(),'p_van':(),'p_barricade':(),'prop_monitor':(),'prop_cabinet':(),'prop_rubble':(),'prop_lamp':(),'i_turret':(),'i_spikes':(),'i_snare':(),'i_mine':()}
MAX={'p_mast':(None,2.3,None),'p_lamp':(None,1.65,None),'p_booth':(1.6,2.25,.85),'p_crate':(1.75,1.25,1.75),'p_rack':(2.1,2.05,.45),'p_organ':(2.45,3.55,1.25),'p_spire':(3.05,9.05,3.05),'p_van':(4.3,2.45,2.3),'p_barricade':(2.5,1.15,None)}
for n,parts in WANT.items():
    p=f'{D}/{n}.glb'; e=[]
    if not os.path.exists(p): print(n,'MISSING'); bad+=1; continue
    d=open(p,'rb').read(); L=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+L]); A=j['accessors']; tri=0; lo=[9e9]*3; hi=[-9e9]*3
    def walk(i,off):
        global tri; k=j['nodes'][i]; t=[a+b for a,b in zip(off,k.get('translation',(0,0,0)))]
        if any(x in k for x in('rotation','scale','matrix')): e.append('transform left on '+k['name'])
        for q in j['meshes'][k['mesh']]['primitives']:
            tri+=A[q['indices']]['count']//3; a=A[q['attributes']['POSITION']]
            if 'COLOR_0' not in q['attributes']: e.append('no colours')
            for c in range(3): lo[c]=min(lo[c],a['min'][c]+t[c]); hi[c]=max(hi[c],a['max'][c]+t[c])
        for c in k.get('children',[]): walk(c,t)
    for i in j['scenes'][0]['nodes']: walk(i,(0,0,0))
    names=[k['name'] for k in j['nodes']]; s=[b-a for a,b in zip(lo,hi)]
    e+=[f'part {x} missing' for x in parts if x not in names]
    if tri>1500: e.append(f'{tri} triangles')
    if n[0]=='w':
        if not .6<=s[2]<=.95: e.append(f'length {s[2]:.2f}')
        if -lo[2]<hi[2]: e.append('points the wrong way')
    elif abs(lo[1])>.09: e.append(f'base at {lo[1]:.2f}')
    if n[:2]=='i_' and max(s[0],s[2])>1.31: e.append('too wide')
    e+=[f'axis {c} is {v:.2f}, limit {m}' for c,(v,m) in enumerate(zip(s,MAX.get(n,(None,)*3))) if m and v>m]
    print(f'{n:13} {tri:5} tris  {s[0]:.2f} x {s[1]:.2f} x {s[2]:.2f}  {len(d)//1024:3} KB  {",".join(names)}','  FAIL '+'; '.join(e) if e else ''); bad+=len(e)
print('FAIL' if bad else 'PASS',round(sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D))/1e6,2),'MB')
