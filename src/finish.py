import re,json,base64,glob,os,shutil,sys
from fontTools.ttLib import TTFont
from fontTools import subset,merge
from playwright.sync_api import sync_playwright
P='public/'
txt=''
for f in glob.glob(P+'**/*.html',recursive=True):txt+=re.sub(r'<script type="application/ld.*?</script>','',open(f).read())
eng=open(P+'assets/engine.js').read()+open(P+'assets/app.js').read()+''.join(v['j'] for v in json.load(open('icons.json')).values())
K={chr(c) for c in range(0x3041,0x3097)}|set('0123456789')
base={chr(c) for c in range(0x3041,0x3095)}|{chr(c) for c in range(0x30a1,0x30f7)}|{'ー','・'}|{chr(c) for c in range(0x20,0x7f)}|set('áéíóúñ¿¡«»、。「」：？！（）…−×　')
Z='/home/claude/t/zmg/package/files/';KL='lib/node_modules/@fontsource/klee-one/files/'
def font(d,w,chars):
    parts=[];cov=set()
    for f in sorted(glob.glob(f'{d}*-{w}-normal*.woff2'),key=lambda x:('-latin-' not in x,'-latin-ext' not in x,'japanese' not in x,x)):
        t=TTFont(f);want=(set(t.getBestCmap())&{ord(c) for c in chars})-cov
        if not want:continue
        o=subset.Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;o.drop_tables+=['vhea','vmtx','GSUB','GPOS','GDEF','BASE','STAT']
        z=subset.Subsetter(o);z.populate(unicodes=want);z.subset(t);t.flavor=None;n=f'_{len(parts)}.ttf';t.save(n);parts.append(n);cov|=want
    f=merge.Merger().merge(parts) if len(parts)>1 else TTFont(parts[0]);return f,cov
web=base|set(re.sub(r'\s','',txt+eng));pdf=base|set(re.sub(r'\s','',eng));out={}
for w in(500,900):
    f,c=font(Z,w,web);print(w,'web',len(c),'faltan',''.join(sorted(x for x in web if ord(x) not in c)));f.flavor='woff2';f.save(f'{P}assets/zmg-{w}.woff2')
    f,c=font(Z,w,pdf);f.save('_o.ttf');out['m' if w==500 else 'b']=base64.b64encode(open('_o.ttf','rb').read()).decode();out['has']=''.join(sorted(map(chr,c)))
f,c=font(KL,600,K);f.save('_o.ttf');out['k']=base64.b64encode(open('_o.ttf','rb').read()).decode();f.flavor='woff2';f.save(P+'assets/klee.woff2')
open(P+'assets/pdf-fonts.js','w').write('const FONT='+json.dumps(out,ensure_ascii=False)+';\n')
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
FF=''.join(f'@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b64(P+"assets/"+f)})}}' for n,w,f in(('ZMG',500,'zmg-500.woff2'),('ZMG',900,'zmg-900.woff2'),('KL',400,'klee.woff2')))
os.makedirs(P+'img',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1000,'height':1420})
    g.set_content('<!DOCTYPE html><style>'+FF+'body{margin:0}svg{display:block}svg text{font-family:ZMG}svg text.kl{font-family:KL}</style><p style="font:900 9px ZMG">あ</p><p style="font:500 9px ZMG">あ</p><p style="font:9px KL">あ</p><div id=o></div>');g.evaluate('document.fonts.ready');g.wait_for_timeout(400);g.evaluate('document.querySelectorAll("p").forEach(e=>e.remove())')
    import cv2,numpy as np
    for s in json.load(open('shots.json')):
        v,W=s['svg'],1000;H=1414
        if s.get('crop'):
            x,y,w,h=s['crop'];W=H=360 if s['f'][0]=='t' else 280;v=re.sub(r'viewBox="[^"]*"',f'viewBox="{x} {y} {w} {h}"',v,count=1)
        v=v.replace('<svg ',f'<svg width="{W}" height="{H}" style="background:#fff" ',1);g.evaluate('h=>{document.getElementById("o").innerHTML=h}',v)
        im=cv2.imdecode(np.frombuffer(g.locator('#o svg').screenshot(),np.uint8),1);cv2.imwrite(f'{P}img/{s["f"]}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82])
    pages=[s['svg'] for s in json.load(open('shots.json')) if s['f'] in('meiro','tentsunagi','hiragana','kazu')]
    logo=open(P+'assets/icon.svg').read()
    g.set_viewport_size({'width':1200,'height':630});g.set_content('<!DOCTYPE html><style>'+FF+'body{margin:0;width:1200px;height:630px;background:#bfe9d6;overflow:hidden;font-family:ZMG;color:#4a3530;position:relative}h1{font:900 66px/1.25 ZMG;margin:0;position:absolute;left:60px;top:150px}p{font:900 30px ZMG;position:absolute;left:62px;top:345px;margin:0}.l{position:absolute;left:60px;top:52px;display:flex;gap:16px;align-items:center;font:900 38px ZMG}.l svg{width:58px}.s{position:absolute;width:250px;background:#fff;box-shadow:0 12px 24px #2d6b5555}svg text{font-family:ZMG}svg text.kl{font-family:KL}.s svg{display:block;width:100%}</style><div class=l>'+logo+'あそびプリント</div><h1>今週のプリント、<br>まとめて印刷。</h1><p>3歳から6歳・無料・答えつき</p>'+''.join(f'<div class=s style="left:{x}px;top:{y}px;transform:rotate({r}deg)">{v}</div>' for v,x,y,r in zip(pages,(655,905,680,930),(-70,-40,310,335),(-3,2,2,-2))));g.wait_for_timeout(500);g.screenshot(path=P+'assets/og.png')
    g.set_viewport_size({'width':180,'height':180});g.set_content('<style>body{margin:0;background:#ffdc73;display:grid;place-items:center;height:180px}svg{width:120px}</style>'+logo);g.screenshot(path=P+'assets/icon.png')
for d in('assets','img'):
    shutil.rmtree('preview/'+d,ignore_errors=True);shutil.copytree(P+d,'preview/'+d)
