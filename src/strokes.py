import json,math,re,io,numpy as np,cv2,base64
from svgelements import Path
R=['あいうえおかきく','けこさしすせそた','ちつてとなにぬね','のはひふへほまみ','むめもやゆよらり','るれろわをん']
D='''あ 52,67,135,55 92,36,90,150 123,73,100,115
い 253,60,262,120 338,72,366,122
う 492,42,530,54 472,86,515,76
え 698,43,735,58 676,90,738,78
お 868,85,934,73 900,42,901,130 946,62,980,83
か 1066,90,1130,78 1116,41,1098,95 1158,74,1197,124
き 1287,76,1368,60 1304,99,1376,88 1313,40,1360,115 1295,126,1310,155
く 1560,40,1505,98
け 60,200,56,270 85,234,162,224 130,190,133,260
こ 272,211,340,215 266,276,290,302
さ 457,236,562,215 500,194,540,262 474,276,500,306
し 686,198,684,270
す 861,228,987,213 933,188,936,240
せ 1060,250,1196,229 1155,194,1150,250 1104,208,1106,270
そ 1300,205,1355,195
た 1482,227,1554,214 1522,189,1505,270 1545,243,1594,238 1540,287,1565,306
ち 48,379,123,369 84,340,74,400
つ 244,388,310,372
て 451,376,510,362
と 690,348,712,395 755,380,700,410
な 865,372,937,360 912,340,890,400 950,366,980,388 940,397,943,440
に 1090,352,1083,420 1118,374,1176,365 1122,425,1145,445
ぬ 1291,360,1302,420 1347,344,1325,400
ね 1514,343,1510,420 1480,390,1520,377
の 103,514,90,560
は 264,500,258,570 289,531,366,522 333,493,335,550
ひ 459,515,505,505
ふ 712,500,740,525 703,548,725,570 656,583,668,608 757,570,782,600
へ 858,567,905,532
ほ 1086,502,1079,570 1112,512,1182,504 1118,541,1184,537 1157,514,1158,560
ま 1288,525,1376,516 1298,552,1376,547 1338,492,1341,550
み 1503,515,1548,503 1579,545,1565,590
む 42,688,108,678 75,643,76,700 138,664,165,695
め 270,660,280,715 327,646,305,700
も 500,642,493,700 469,684,520,686 467,713,520,719
や 652,706,710,682 707,647,733,664 674,655,700,720
ゆ 870,671,875,730 933,645,938,700
よ 1136,686,1176,681 1130,647,1135,710
ら 1311,646,1345,665 1305,675,1298,715
り 1514,648,1512,700 1560,646,1565,700
る 64,813,118,803
れ 282,796,277,870 246,843,287,830
ろ 473,812,530,801
わ 690,795,687,870 656,843,700,830
を 871,817,940,808 912,793,880,862 975,843,930,870
ん 1120,799,1090,870'''
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
f=TTFont('lib/node_modules/@fontsource/klee-one/files/klee-one-japanese-600-normal.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();em=f['head'].unitsPerEm
def ink(ch):
    g=gs[cm[ord(ch)]];p=SVGPathPen(gs);g.draw(p);P=Path(p.getCommands());s=82/em;x0=50-g.width*s/2;I=np.zeros((1000,1000),np.uint8);cs=[]
    for sub in P.as_subpaths():
        q=Path(sub);n=400;cs.append(np.array([[ (q.point(t/n).x*s+x0)*10,(81-q.point(t/n).y*s)*10] for t in range(n+1)]).round().astype(np.int32))
    A=np.zeros((1000,1000),np.int32)
    for c in cs:
        T=np.zeros((1000,1000),np.uint8);cv2.fillPoly(T,[c],1);a=cv2.contourArea(c.astype(np.float32),True);A+=T.astype(np.int32)*(1 if a>0 else -1)
    return (A!=0).astype(np.uint8)
out={};bad=[]
for l in D.split('\n'):
    ch,*st=l.split();ro=[i for i,r in enumerate(R) if ch in r][0];co=R[ro].index(ch);I=ink(ch);ys,xs=np.where(I>0);bb=(xs.min()/10,ys.min()/10,xs.max()/10,ys.max()/10)
    S=[]
    for s in st:
        a,b,c,d=map(float,s.split(','));S.append([(a-co*205.4)/2.02,(b-ro*150.7)/2.01,(c-co*205.4)/2.02,(d-ro*150.7)/2.01])
    k=open(f'ref/kanjivg/kanji/0{ord(ch):04x}.svg').read();K=[Path(d) for d in re.findall(r'<path id="kvg:0[0-9a-f]{4}-s\d+"[^>]* d="([^"]+)"',k)]
    if len(K)!=len(S):bad.append((ch,'numero de trazos',len(S),len(K)));continue
    pts=np.array([[p.point(t/30).x,p.point(t/30).y] for p in K for t in range(31)]);kb=(pts[:,0].min(),pts[:,1].min(),pts[:,0].max(),pts[:,1].max())
    m=lambda x,y:((x-kb[0])/(kb[2]-kb[0]+1e-9)*(bb[2]-bb[0])+bb[0],(y-kb[1])/(kb[3]-kb[1]+1e-9)*(bb[3]-bb[1])+bb[1])
    KS=[(m(p.point(0).x,p.point(0).y),m(p.point(.25).x,p.point(.25).y)) for p in K]
    dt=cv2.distanceTransform(1-I,cv2.DIST_L2,5)/10
    for i,s in enumerate(S):
        ds=[math.dist(s[:2],q[0]) for q in KS];j=int(np.argmin(ds));v=(s[2]-s[0],s[3]-s[1]);w=(KS[i][1][0]-KS[i][0][0],KS[i][1][1]-KS[i][0][1]);cos=(v[0]*w[0]+v[1]*w[1])/(math.hypot(*v)*math.hypot(*w)+1e-9)
        far=dt[int(np.clip(s[1]*10,0,999)),int(np.clip(s[0]*10,0,999))]
        if j!=i or ds[i]>16 or cos<.4 or far>3:bad.append((ch,i+1,'cerca de',j+1,round(ds[i],1),'cos',round(cos,2),'tinta',round(float(far),1)))
    # sitio libre para el número, cerca del inicio
    used=[];N=[]
    for s in S:
        v=np.array([s[2]-s[0],s[3]-s[1]]);v/=np.linalg.norm(v);best=None
        for r in(7,8.5,10):
            for a in range(0,360,15):
                x=s[0]+r*math.cos(math.radians(a));y=s[1]+r*math.sin(math.radians(a))
                if not(5<x<95 and 5<y<95):continue
                free=min(dt[int(y*10),int(x*10)],5.5);o=min([9]+[math.dist((x,y),u) for u in used]);back=-(math.cos(math.radians(a))*v[0]+math.sin(math.radians(a))*v[1])
                sc=free*2+min(o,9)*1.5+back*3-r*.7
                if best is None or sc>best[0]:best=(sc,x,y,free)
        used.append(best[1:3]);N.append([round(best[1],1),round(best[2],1)])
        if best[3]<3.6:bad.append((ch,'numero toca tinta',len(N),round(float(best[3]),1)))
    out[ch]=N
print(len(out),'avisos',bad);json.dump(out,open('strokes.json','w'),ensure_ascii=False,separators=(',',':'))
k=base64.b64encode(open('lib/node_modules/@fontsource/klee-one/files/klee-one-japanese-600-normal.woff2','rb').read()).decode()
c=''.join(f'<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff" stroke="#999"/><text x="50" y="81" font-size="82" text-anchor="middle" fill="#3d2c28" font-family="KL">{h}</text>'+''.join(f'<text x="{x}" y="{y+3.3}" font-size="9.5" font-weight="900" text-anchor="middle" fill="#d6453a" font-family="sans-serif">{i+1}</text>' for i,(x,y) in enumerate(n))+'</svg>' for h,n in out.items())
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1640,'height':900})
    g.set_content(f'<!DOCTYPE html><style>@font-face{{font-family:KL;src:url(data:font/woff2;base64,{k})}}body{{margin:0;display:grid;grid-template-columns:repeat(12,1fr);gap:4px}}svg{{display:block}}</style>'+c);g.wait_for_timeout(500);g.screenshot(path='kana.png',full_page=True)
