import re,glob,os,subprocess,time,collections
from playwright.sync_api import sync_playwright
P='public/';bad=[];T=collections.Counter();D=collections.Counter()
for f in glob.glob(P+'**/*.html',recursive=True):
    h=open(f).read();b=os.path.dirname(f)
    T[re.search('<title>(.*?)</title>',h)[1]]+=1;D[re.search('name="description" content="(.*?)"',h)[1]]+=1
    if len(re.findall('<h1',h))!=1:bad.append((f,'h1'))
    if 'undefined' in h or 'NaN' in h:bad.append((f,'undefined'))
    for u in re.findall(r'(?:href|src)="([^"]+)"',h):
        if re.match('https?:|mailto:|#',u):continue
        q=u.split('?')[0].split('#')[0];p=P+q.lstrip('/') if q.startswith('/') else os.path.normpath(os.path.join(b,q))
        if os.path.isdir(p):p+='/index.html'
        if not os.path.exists(p):bad.append((f,u))
print('enlaces rotos',len(bad),bad[:6],'titulos repetidos',[t for t,n in T.items() if n>1],'desc rep',[t for t,n in D.items() if n>1][:3],'max titulo',max(map(len,T)),'max desc',max(map(len,D)))
s=subprocess.Popen(['python3','-m','http.server','8123','-d','public'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
B='http://localhost:8123/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':900})
    g.on('pageerror',lambda e:errs.append((g.url,str(e))));g.on('response',lambda r:errs.append((r.url,r.status)) if r.status>=400 else None)
    os.makedirs('dl',exist_ok=True);n=0
    urls=[os.path.dirname(f)[7:]+'/' for f in glob.glob(P+'**/index.html',recursive=True)];urls=[u.lstrip('/') for u in urls]
    wide=[]
    for u in urls:
        g.set_viewport_size({'width':360,'height':740});g.goto(B+u);
        if g.evaluate('document.documentElement.scrollWidth')>360:wide.append(u)
    print('paginas',len(urls),'anchas en 360',wide[:5])
    g.set_viewport_size({'width':1280,'height':900})
    games=[u for u in urls if u and u.count('/')==1 and 'id="cfg"' in open(P+u+'index.html').read()]+['','hiragana/a/','hiragana/ha/','hiragana/n/','nurie/neko/','nurie/kangaru/']
    for u in games:
        g.goto(B+u);g.fill('#name','さくら 優衣');k=max(1,g.locator('#opts button').count())
        for i in range(k):
            if g.locator('#opts').count():g.locator('#opts button').nth(i).click()
            if g.locator('#num').count():g.locator('#num button').nth(2).click()
            with g.expect_download(timeout=20000) as d:g.click('#dl')
            fn='dl/'+u.replace('/','_')+str(i)+'.pdf';d.value.save_as(fn);n+=1
        g.wait_for_function("document.getElementById('msg').textContent.startsWith('できました')")
        g.screenshot(path='dl/'+(u.replace('/','_') or 'home')+'.png',full_page=True)
    print('descargas',n)
    g.set_viewport_size({'width':390,'height':844})
    for u in('','meiro/','nurie/'):g.goto(B+u);g.wait_for_timeout(900);g.screenshot(path='dl/m_'+(u.replace('/','') or 'home')+'.png',full_page=True)
s.kill();print('errores',errs[:6])
