import json,io,math,numpy as np,cv2,re
from svgelements import SVG,Path,Shape,Move,Line,Close,CubicBezier,QuadraticBezier,Arc
J=json.load(open('lib/node_modules/@iconify-json/fluent-emoji-flat/icons.json'));A=J['icons']
# nombre en japonés de cada dibujo
N=dict(x.split(':') for x in """cat-face:ねこ dog-face:いぬ rabbit-face:うさぎ bear:くま panda:パンダ koala:コアラ lion:ライオン fox:きつね mouse-face:ねずみ frog:かえる pig-face:ぶた hamster:ハムスター monkey-face:さる chicken:にわとり penguin:ペンギン elephant:ぞう turtle:かめ fish:さかな tropical-fish:ねったいぎょ whale:くじら spouting-whale:くじら dolphin:いるか octopus:たこ crab:かに snail:かたつむり butterfly:ちょうちょ honeybee:みつばち lady-beetle:てんとうむし duck:あひる owl:ふくろう swan:はくちょう sauropod:きょうりゅう t-rex:きょうりゅう rocket:ロケット automobile:くるま bus:バス fire-engine:しょうぼうしゃ police-car:パトカー airplane:ひこうき locomotive:きかんしゃ tractor:トラクター sailboat:ヨット helicopter:ヘリコプター umbrella:かさ house:いえ castle:おしろ red-apple:りんご banana:バナナ strawberry:いちご grapes:ぶどう watermelon:すいか cherries:さくらんぼ carrot:にんじん mushroom:きのこ soft-ice-cream:アイス birthday-cake:ケーキ cupcake:カップケーキ doughnut:ドーナツ candy:あめ lollipop:あめ balloon:ふうせん star:ほし sun-with-face:たいよう crescent-moon:つき snowman:ゆきだるま tulip:チューリップ sunflower:ひまわり cherry-blossom:さくら evergreen-tree:き deciduous-tree:き teddy-bear:ぬいぐるみ kite:たこ soccer-ball:ボール bell:ベル crown:おうかん key:かぎ pencil:えんぴつ backpack:リュック top-hat:ぼうし t-shirt:シャツ socks:くつした teapot:ポット seal:あざらし ewe:ひつじ cow-face:うし horse-face:うま hedgehog:はりねずみ chipmunk:りす bat:こうもり ghost:おばけ robot:ロボット rice-ball:おにぎり pear:なし peach:もも tangerine:みかん pineapple:パイナップル bread:パン hamburger:ハンバーガー trophy:トロフィー drum:たいこ trumpet:ラッパ hatching-chick:ひよこ baby-chick:ひよこ front-facing-baby-chick:ひよこ unicorn:ユニコーン cheese-wedge:チーズ bone:ほね chestnut:くり honey-pot:はちみつ garage:いえ school:えんしゃ shrimp:えび squid:いか camel:らくだ kangaroo:カンガルー""".split())
for d in('school','garage','kite','swan','spouting-whale','ghost','bat'):N.pop(d)
bad=[n for n in N if n not in A];print('faltan',bad)
def lum(c):
    c=c.lstrip('#');r,g,b=[int(c[i:i+2],16)/255 for i in(0,2,4)];return .3*r+.59*g+.11*b
f=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
out={};warn=[]
for n in N:
    if n in bad:continue
    b=A[n]['body']
    if re.search('clip-path|mask|Gradient|filter',b):warn.append(n);continue
    b=re.sub(r'<g fill="none">','<g>',b)
    svg=SVG.parse(io.StringIO(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">{b}</svg>'))
    ps=[];sil=np.zeros((1088,1088),np.uint8)
    for e in svg.elements():
        if not isinstance(e,Shape):continue
        p=Path(e);p.reify();ev='evenodd' in str(e.values.get('fill-rule','')) 
        fill=e.fill.hexrgb if e.fill is not None and e.fill.value is not None else None
        st=e.stroke.hexrgb if e.stroke is not None and e.stroke.value is not None else None
        if not fill and not st:continue
        d=[];poly=[];cur=[]
        for s in p:
            if isinstance(s,Move):
                if cur:poly.append(cur)
                cur=[(s.end.x,s.end.y)];d.append('M%s %s'%(f(s.end.x),f(s.end.y)));continue
            if isinstance(s,Close):d.append('Z');cur.append((s.end.x,s.end.y));continue
            if isinstance(s,Line):d.append('L%s %s'%(f(s.end.x),f(s.end.y)));cur.append((s.end.x,s.end.y));continue
            segs=list(s.as_cubic_curves()) if isinstance(s,Arc) else [s]
            for q in segs:
                if isinstance(q,QuadraticBezier):q=CubicBezier(q.start,q.start+(q.control-q.start)*(2/3),q.end+(q.control-q.end)*(2/3),q.end)
                d.append('C%s %s %s %s %s %s'%tuple(f(v) for v in(q.control1.x,q.control1.y,q.control2.x,q.control2.y,q.end.x,q.end.y)))
                for k in range(1,13):
                    t=k/12;z=q.point(t);cur.append((z.x,z.y))
        if cur:poly.append(cur)
        pts=[np.array([[x*32+32,y*32+32] for x,y in c]).round().astype(np.int32) for c in poly if len(c)>1]
        if not pts:continue
        a=np.concatenate(pts);w=(a.max(0)-a.min(0))/32
        if fill:
            for q in pts:cv2.fillPoly(sil,[q],255)
        else:
            sw=float(e.stroke_width or 1)
            for q in pts:cv2.polylines(sil,[q],False,255,max(1,round(sw*32)))
        dark=1 if fill and lum(fill)<.33 and w[0]*w[1]<14 else 0
        ps.append([''.join(d),fill,st,round(float(e.stroke_width or 0),2) if st else 0,1 if ev else 0,dark,a])
    # silueta para unir puntos
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29));S=cv2.morphologyEx(sil,cv2.MORPH_CLOSE,k)
    S=cv2.morphologyEx(S,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    cs,_=cv2.findContours(S,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cs=sorted(cs,key=cv2.contourArea,reverse=True)
    big=cs[0];share=cv2.contourArea(big)/sum(max(1,cv2.contourArea(c)) for c in cs)
    P=big[:,0,:].astype(float);L=len(P)
    g=cv2.getGaussianKernel(25,5)[:,0];P=np.stack([np.convolve(np.r_[P[-12:,i],P[:,i],P[:12,i]],g,'valid') for i in(0,1)],1)
    m=22;v1=P-np.roll(P,m,0);v2=np.roll(P,-m,0)-P
    ang=np.abs((np.arctan2(v2[:,1],v2[:,0])-np.arctan2(v1[:,1],v1[:,0])+np.pi)%(2*np.pi)-np.pi)*180/np.pi
    cor=[]
    for i in np.argsort(-ang):
        if ang[i]<48:break
        if all(min(abs(i-j),L-abs(i-j))>30 for j in cor):cor.append(int(i))
    cor.sort();step=13;idx=sorted(set(range(0,L,step))|set(cor));idx=[i for i in idx if i in cor or all(min(abs(i-j),L-abs(i-j))>7 for j in cor)]
    con=[[round((P[i][0]-32)/32,2),round((P[i][1]-32)/32,2)]+([1] if i in cor else []) for i in idx]
    # detalles interiores que no tocan el borde
    M=np.zeros_like(S);cv2.drawContours(M,[big],-1,255,-1);D=cv2.distanceTransform(M,cv2.DIST_L2,5)
    inn=[i for i,q in enumerate(ps) if min(D[min(1087,max(0,y)),min(1087,max(0,x))] for x,y in q[6])>34]
    ys,xs=np.where(sil>0)
    out[n]={'j':N[n],'p':[q[:6] for q in ps],'c':con,'i':inn,'s':round(share,3),'b':[round(v,2) for v in((xs.min()-32)/32,(ys.min()-32)/32,(xs.max()-32)/32,(ys.max()-32)/32)],'k':len(cor)}
print('sin usar',warn,len(out));json.dump(out,open('icons.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print(os.path.getsize('icons.json'))
print({n:(o['k'],o['s'],len(o['i'])) for n,o in out.items()})
