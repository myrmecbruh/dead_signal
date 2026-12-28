"""helpers: call REAPER through the connector, and load Surge XT factory patches into tracks by editing their state chunks"""
import json,os,re,base64,subprocess,struct,tempfile,glob
RM=os.environ.get('REAPER_MCP',r'Z:\Claude_playground\reaper-mcp');TMP=os.environ['TEMP'];CD=os.path.join(TMP,'rchunk');os.makedirs(CD,exist_ok=True)
PAT=os.path.join(os.environ['LOCALAPPDATA'],r'Programs\Common\VST3\Surge Synth Team\SurgeXTData\patches_factory')
def call(calls,quiet=True):
    f=os.path.join(tempfile.gettempdir(),'rp_calls.json');json.dump(calls,open(f,'w'))
    r=subprocess.run([RM+r"\venv\Scripts\python.exe",RM+r"\mcp_call.py",f],capture_output=True,text=True,timeout=300)
    bad=[l for l in r.stdout.splitlines() if l.startswith('ERR')]
    if bad: raise RuntimeError('\n'.join(bad)+r.stdout[-1500:])
    return r.stdout
def script(name): return call([["script_run",{"script_path":"claude/"+name,"wait_seconds":10}]])
def get_chunks():
    for f in glob.glob(CD+'/get_*.txt'): os.remove(f)
    script('chunkmode_get.lua');script('chunks.lua');n=len(glob.glob(CD+'/get_*.txt'));return [open(f'{CD}/get_{i}.txt').read() for i in range(n)]
def surge_state(fxp,old):
    """old: decoded bytes after REAPER's header line. Surge's VST3 component state is its patch without the 60-byte fxp header"""
    comp=open(fxp,'rb').read()[0x3c:];assert comp[:4]==b'sub3',fxp
    n=struct.unpack('<I',old[:4])[0];return struct.pack('<I',len(comp))+old[4:8]+comp+old[8+n:]
def with_patch(chunk,fxp):
    m=re.search(r'(<VST "VST3i: Surge XT[^\n]*\n)(.*?)(\n\s*>)',chunk,re.S);L=[l.strip() for l in m.group(2).split('\n')];ind=re.match(r'\s*',m.group(2).split('\n')[0]).group(0)
    d=[base64.b64decode(l) for l in L];b=surge_state(fxp,b''.join(d[1:-1]));h=bytearray(d[0]);
    i=len(h)-12;old=struct.unpack('<I',h[i:i+4])[0];assert old==len(b''.join(d[1:-1])),(old,)
    h[i:i+4]=struct.pack('<I',len(b));body=[base64.b64encode(bytes(h)).decode()]+[base64.b64encode(b[j:j+210]).decode() for j in range(0,len(b),210)]+[base64.b64encode(d[-1]).decode()]
    return chunk[:m.start(2)]+'\n'.join(ind+x for x in body)+chunk[m.end(2):]
def set_patches(pmap):
    """pmap: {track index: 'Pads/Still'}"""
    ch=get_chunks()
    for i,p in pmap.items(): open(f'{CD}/set_{i}.txt','w').write(with_patch(ch[i],os.path.join(PAT,p+'.fxp')))
    script('chunkmode_set.lua');script('chunks.lua');left=glob.glob(CD+'/set_*.txt');assert not left,left
def fresh():
    """save the open project to a scratch file first, so starting a new one never stops at a 'save?' question"""
    return [["project_save_as",{"path":os.path.join(TMP,'rp_scratch.rpp')}],["project_new",{}]]
