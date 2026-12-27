"""Checks assets/tex: size, mode, mean, range and seams. python check_tex.py <tex folder> <sheet.png>"""
import sys,zlib,struct,os,numpy as np
def read(p):
    d=open(p,'rb').read(); i=8; z=b''
    while i<len(d):
        n,t=struct.unpack('>I4s',d[i:i+8]); c=d[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct,_,_,il=struct.unpack('>IIBBBBB',c)
        if t==b'IDAT': z+=c
    ch={0:1,2:3,4:2,6:4}[ct]; assert bd==8 and not il; r=np.frombuffer(zlib.decompress(z),np.uint8).reshape(h,w*ch+1); o=np.zeros((h,w*ch),int)
    for y in range(h):
        f=r[y,0]; v=r[y,1:].astype(int); up=o[y-1] if y else np.zeros(w*ch,int)
        if f==0: o[y]=v
        elif f==2: o[y]=(v+up)&255
        else:
            for x in range(w*ch):
                a=o[y,x-ch] if x>=ch else 0; b=up[x]; c=up[x-ch] if x>=ch else 0
                if f==1: q=a
                elif f==3: q=(a+b)//2
                else: pa,pb,pc=abs(b-c),abs(a-c),abs(a+b-2*c); q=a if pa<=pb and pa<=pc else b if pb<=pc else c
                o[y,x]=(v[x]+q)&255
    return o.reshape(h,w,ch),ct
if __name__=='__main__':
    D=sys.argv[1]; sheet=[]; bad=0
    for f in sorted(os.listdir(D)):
        if not f.endswith('.png'): continue
        a,ct=read(f'{D}/{f}'); g=a[...,0]; e=[]; h,w=g.shape
        if (w,h)!=(256,256): e.append('size')
        n='_n.' in f
        if ct!=(2 if n else 0): e.append(f'colour type {ct}')
        m=g.mean()/2.55; lo,hi=np.percentile(g,[1,99])/2.55
        if not n and not 48<=m<=61: e.append('mean')
        # a seam shows as a step across the wrap bigger than any step inside the picture
        for ax in (0,1):
            s=np.abs(np.diff(g,axis=ax)).mean(1-ax); w0=np.abs(np.take(g,0,ax)-np.take(g,-1,ax)).mean()
            if n:   # a groove centred on the seam flips its slope there, so the two sides must mirror instead of match
                q=a[...,1-ax]; mir=abs((np.take(q,0,ax)+np.take(q,-1,ax)).mean()/2-127.5); same=np.abs(np.take(q,0,ax)-np.take(q,-1,ax)).mean(); lim=np.abs(np.diff(q,axis=ax)).mean(1-ax).max()
                if same>lim*1.15+1 and mir>6: e.append(f'seam axis {ax}: {same:.1f} vs {lim:.1f}, mirror off {mir:.1f}')
                continue
            if w0>s.max()*1.15+1: e.append(f'seam axis {ax}: {w0:.1f} vs {s.max():.1f}')
        print(f'{f:20} {w}x{h} type {ct} mean {m:4.0f}% range {lo:3.0f}-{hi:3.0f}% {os.path.getsize(D+"/"+f)//1024} KB','FAIL '+', '.join(e) if e else 'ok'); bad+=len(e)
        if not n: sheet.append(np.tile(g,(2,2)))
    while len(sheet)%4: sheet.append(np.zeros((512,512),int))
    im=np.vstack([np.hstack(sheet[i:i+4]) for i in range(0,len(sheet),4)]).astype(np.uint8)
    k=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(sys.argv[2],'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',im.shape[1],im.shape[0],8,0,0,0,0))+k(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in im)))+k(b'IEND',b''))
    print('FAIL' if bad else 'PASS')
