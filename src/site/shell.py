import re,glob,json,os,base64,shutil
P='../preview/';O='../vista/';shutil.rmtree(O,ignore_errors=True);os.makedirs(O+'assets')
pg={}
for f in glob.glob(P+'**/index.html',recursive=True):
    h=open(f).read();u=os.path.dirname(f)[len(P):];b=re.search('<body>\n(.*)</body>',h,re.S)[1];b=re.sub(r'<script src=.*?</script>\n?','',b)
    b=re.sub(r'"root":"[^"]*"','"root":"","draw":1',b);b=re.sub(r'<img src="[./]*img/([^"]+)\.webp"',r'<img data-i="\1"',b);b=b.replace(' loading="lazy"','').replace(' fetchpriority="high"','')
    def ln(m):
        q=m[1].split('#');t=os.path.normpath(os.path.join('/'+u,q[0])).replace('/index.html','').strip('/');return 'href="#'+(q[1] if len(q)>1 and q[1] else (t.replace('/','-') or 'inicio'))+'"'
    b=re.sub(r'href="((?!https?:|mailto:|#)[^"]*index\.html[^"]*)"',ln,b);pg[u.replace('/','-') or 'inicio']=[re.search('<title>(.*?)</title>',h)[1],b]
json.dump(pg,open(O+'pages.json','w'),ensure_ascii=False)
im={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('../public/img/*.webp') if os.path.basename(f)[:2] in('t-','p-') or 'sticker' in f}
json.dump(im,open(O+'thumbs.json','w'))
for f in('engine.js','icons.js','jspdf.js','pdf-fonts.js','zmg-500.woff2','zmg-900.woff2','klee.woff2','style.css'):shutil.copy('../public/assets/'+f,O+'assets/'+f)
open(O+'assets/app.js','w').write('function boot()'+open('app.js').read())
open(O+'index.html','w').write('''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>Vista previa de asobiprint.com</title>
<meta name="claude:search" content="Vista previa privada de una web japonesa de hojas para imprimir para niños de 3 a 6 años: paquete semanal, laberintos, unir puntos, hiragana, números, sumas y dibujos para colorear. Cada página lleva arriba una nota en español. Fondo verde menta, amarillo y rosado.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="assets/style.css"></head><body>
<p style="padding:24px">Cargando la vista previa…</p>
<script src="assets/app.js"></script>
<script>
{
let PG,TH;
const go=first=>{let k=decodeURIComponent(location.hash.slice(1))||'inicio',to='';if(!PG[k]){if(!first&&document.getElementById(k)){document.getElementById(k).scrollIntoView();return}to=k;k='inicio'}
 document.title=PG[k][0];document.body.innerHTML=PG[k][1];document.querySelectorAll('img[data-i]').forEach(e=>{const s=TH[e.dataset.i];if(s)e.src=s;else e.style.visibility='hidden'});
 if(document.getElementById('cfg'))boot();const t=to&&document.getElementById(to);t?t.scrollIntoView():scrollTo(0,0)};
Promise.all(['pages.json','thumbs.json'].map(f=>fetch(f).then(r=>r.json()))).then(([a,b])=>{PG=a;TH=b;go(1);addEventListener('hashchange',()=>go())}).catch(()=>{document.body.textContent='No se pudo cargar la vista previa. Recarga la página.'});
}
</script></body></html>
''')
