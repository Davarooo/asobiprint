/* Motor de hojas de あそびプリント. Una hoja es una lista de figuras en milímetros:
   se dibuja igual en pantalla (SVG) y en el PDF (vectorial). */
const INK='#3d2c28',RED='#d6453a',GREY='#c7bdb6',PALE='#e6b9b1',W=210,H=297;
const SITE='あそびプリント';
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const line=(p,o={})=>({L:p,s:INK,w:.6,...o}),oval=(x,y,a,b,o={})=>({E:[x,y,a,b],...o}),text=(t,x,y,z,o={})=>({T:String(t),x,y,z,f:INK,a:'middle',...o});
const box=(x,y,w,h,o={})=>line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],{c:1,...o});
/* dibujo centrado en x,y con lado z. m: color | line (colorear) | shade (sombra) */
const icon=(n,x,y,z,m='color')=>({I:n,x,y,z,m});
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* recorre una lista completa antes de repetir: turno = semana */
const turn=(list,age,kind,n,salt=0)=>{const k=list.length,c=Math.floor(n/k);return shuffle(list,rng(hash(age,kind,c,salt)))[((n%k)+k)%k]};

const PAIRS=[['rabbit-face','carrot','うさぎさんを にんじんまで つれていって あげよう。'],['bear','honey-pot','くまさんを はちみつまで つれていって あげよう。'],['penguin','fish','ペンギンさんを さかなまで つれていって あげよう。'],['honeybee','sunflower','みつばちさんを ひまわりまで つれていって あげよう。'],['dog-face','bone','いぬさんを ほねまで つれていって あげよう。'],['chipmunk','chestnut','りすさんを くりまで つれていって あげよう。'],['mouse-face','cheese-wedge','ねずみさんを チーズまで つれていって あげよう。'],['monkey-face','banana','さるさんを バナナまで つれていって あげよう。'],['automobile','house','くるまを おうちまで はしらせよう。'],['elephant','red-apple','ぞうさんを りんごまで つれていって あげよう。'],['cat-face','fish','ねこさんを さかなまで つれていって あげよう。'],['rocket','star','ロケットを ほしまで とばそう。']];
const COUNT=['red-apple','strawberry','carrot','fish','star','rabbit-face','cat-face','bear','butterfly','lady-beetle','tulip','cherry-blossom','mushroom','cherries','balloon','umbrella','automobile','baby-chick','doughnut','candy','penguin','peach','frog','turtle','chestnut','rice-ball'];
const GROUPS=[['cat-face','dog-face','rabbit-face','bear','panda','lion','fox','mouse-face','frog','pig-face','koala','monkey-face'],['red-apple','strawberry','banana','grapes','peach','pear','cherries','pineapple','watermelon'],['automobile','bus','fire-engine','police-car','airplane','tractor','helicopter','sailboat','rocket','locomotive'],['fish','whale','dolphin','octopus','crab','turtle','penguin','squid','shrimp'],['tulip','sunflower','cherry-blossom','deciduous-tree','evergreen-tree','mushroom'],['birthday-cake','cupcake','doughnut','candy','soft-ice-cream','lollipop']];
const TWINS=[['cat-face','fox'],['bear','koala'],['bus','fire-engine'],['automobile','police-car'],['fish','tropical-fish'],['peach','tangerine'],['evergreen-tree','deciduous-tree'],['duck','baby-chick'],['whale','dolphin'],['sauropod','t-rex'],['dog-face','bear'],['mouse-face','hamster'],['cupcake','soft-ice-cream'],['pear','red-apple'],['owl','penguin'],['tulip','sunflower']];
const SHADOW=['rabbit-face','elephant','penguin','turtle','fish','whale','octopus','crab','snail','butterfly','duck','owl','sauropod','t-rex','rocket','bus','airplane','locomotive','sailboat','helicopter','umbrella','house','castle','banana','carrot','mushroom','soft-ice-cream','star','crescent-moon','tulip','evergreen-tree','crown','key','pencil','teapot','t-shirt','chicken','kangaroo','camel','trophy','chipmunk'];
const COLOR={3:['fish','red-apple','house','automobile','star','umbrella','cat-face','bear','rabbit-face','mushroom','tulip','balloon','frog','pig-face','baby-chick','pear','bell','t-shirt','evergreen-tree','penguin','rice-ball','whale','peach','cherries','dog-face'],4:['snail','turtle','elephant','bus','duck','owl','rocket','birthday-cake','soft-ice-cream','sailboat','butterfly','lady-beetle','octopus','cupcake','grapes','strawberry','watermelon','panda','lion','teddy-bear','sunflower','crown','kangaroo','hedgehog'],5:['castle','locomotive','fire-engine','unicorn','tractor','helicopter','butterfly','crab','snowman','robot','sunflower','trumpet','lollipop','soccer-ball','camel','tropical-fish','pineapple','honeybee','police-car']};
/* cuántos puntos necesita cada dibujo para reconocerse (medido y revisado a ojo) */
const DOTS={4:['star','house','red-apple','fish','tulip','evergreen-tree','crescent-moon','carrot','top-hat','bell','mushroom','umbrella','pear','t-shirt','whale','baby-chick','bus','turtle','snail','penguin','duck','peach','cupcake','crown','pencil','key','soft-ice-cream','strawberry','rice-ball','bone','trophy','bear'],5:['cat-face','rabbit-face','whale','duck','rocket','bus','fish','dolphin','penguin','turtle','chicken','umbrella','house','tulip','baby-chick','sailboat','snail','elephant','crown','automobile','airplane','cupcake','strawberry','trophy','star','carrot','key','teapot','owl','deciduous-tree','evergreen-tree','fox','mouse-face','banana','seal','soft-ice-cream','cherry-blossom','bread','police-car'],6:['sauropod','t-rex','butterfly','teapot','rocket','airplane','elephant','cat-face','rabbit-face','dolphin','locomotive','tractor','fire-engine','octopus','chipmunk','kangaroo','camel','castle','helicopter','chicken','cherry-blossom','unicorn','horse-face','owl','squid','sunflower','snail','seal','duck','hedgehog','sailboat','fish','trophy','deciduous-tree','crown']};
const HIRA4=['し','く','つ','へ','い','こ','り','う','て','と','の','ひ','ろ','る','そ','か'],HIRA5=[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'];
const WORDS=[['いぬ','dog-face'],['ねこ','cat-face'],['うさぎ','rabbit-face'],['くま','bear'],['ぞう','elephant'],['かに','crab'],['たこ','octopus'],['さかな','fish'],['かめ','turtle'],['あひる','duck'],['りんご','red-apple'],['いちご','strawberry'],['ぶどう','grapes'],['すいか','watermelon'],['きのこ','mushroom'],['ほし','star'],['つき','crescent-moon'],['いえ','house'],['くるま','automobile'],['かさ','umbrella'],['かぎ','key'],['もも','peach'],['なし','pear'],['みかん','tangerine'],['ひよこ','baby-chick'],['うし','cow-face'],['うま','horse-face'],['さくら','cherry-blossom'],['ぶた','pig-face'],['くり','chestnut'],['いか','squid'],['えび','shrimp'],['りす','chipmunk'],['かえる','frog'],['くじら','whale'],['さる','monkey-face']];

/* ---------- juegos: cada uno devuelve {t:título, q:consigna, tip, items, ans, ok} ---------- */
const inside=[()=>true,(x,y)=>x*x+y*y<=1.02,(x,y)=>{const X=x*1.17,Y=-y*1.2+.1;return(X*X+Y*Y-1)**3-X*X*Y**3<=0}];
function maze(age,r,wk){
 const n=[6,9,11,15][age-3],v=age===3?0:[0,1,2][(wk+age)%3],m=v?n:Math.round(n*1.22),size=170,c=size/n,x0=20,y0=(v?74:60)+(v===1?4:0),id=(x,y)=>y*n+x,ok=[];
 for(let y=0;y<m;y++)for(let x=0;x<n;x++)ok[id(x,y)]=inside[v]((x+.5)/n*2-1,(y+.5)/m*2-1);
 const D=[[0,-1],[1,0],[0,1],[-1,0]],open=new Set,key=(a,b)=>a<b?a+'-'+b:b+'-'+a,nb=i=>D.map(([a,b])=>{const x=i%n+a,y=(i/n|0)+b;return x<0||y<0||x>=n||y>=m||!ok[id(x,y)]?-1:id(x,y)});
 const s0=ok.indexOf(true,id(n>>1,m>>1)),seen=new Set([s0]),st=[s0];
 while(st.length){const i=st[st.length-1],f=nb(i).filter(j=>j>=0&&!seen.has(j));if(!f.length){st.pop();continue}const j=f[Math.floor(r()*f.length)];open.add(key(i,j));seen.add(j);st.push(j)}
 const walk=s=>{const pr=new Map([[s,-1]]),q=[s];for(const i of q)for(const j of nb(i))if(j>=0&&!pr.has(j)&&open.has(key(i,j))){pr.set(j,i);q.push(j)}return[pr,q.filter(i=>nb(i).includes(-1))]};
 let a,b;if(v){a=walk(s0)[1].pop();b=walk(a)[1].pop()}else{a=0;b=n*m-1}
 const pr=walk(a)[0],path=[];for(let i=b;i>=0;i=pr.get(i))path.push(i);
 const P=i=>[x0+(i%n+.5)*c,y0+((i/n|0)+.5)*c],pair=turn(PAIRS,age,'maze',wk),out=[],w=[2.2,1.7,1.4,1.1][age-3];
 for(const[i,f]of[[a,'#ffc9cf'],[b,'#ffe48f']])out.push(oval(...P(i),c*.47,c*.47,{f}));
 const wall=(x,y,h)=>{const A=h?[x,y-1]:[x-1,y],B=[x,y],g=q=>q[0]>=0&&q[1]>=0&&q[0]<n&&q[1]<m&&seen.has(id(...q))?id(...q):-1,p=g(A),q=g(B);return(p>=0||q>=0)&&!(p>=0&&q>=0&&open.has(key(p,q)))};
 for(let y=0;y<=m;y++)for(let x=0,s=-1;x<=n;x++){const k=x<n&&wall(x,y,1);if(k&&s<0)s=x;if(!k&&s>=0){out.push(line([[x0+s*c,y0+y*c],[x0+x*c,y0+y*c]],{w}));s=-1}}
 for(let x=0;x<=n;x++)for(let y=0,s=-1;y<=m;y++){const k=y<m&&wall(x,y,0);if(k&&s<0)s=y;if(!k&&s>=0){out.push(line([[x0+x*c,y0+s*c],[x0+x*c,y0+y*c]],{w}));s=-1}}
 out.push(icon(pair[0],...P(a),c*.78),icon(pair[1],...P(b),c*.78));
 if(v){const y=v===1?64:63;out.push(oval(28,y,8,8,{f:'#ffc9cf'}),oval(182,y,8,8,{f:'#ffe48f'}),icon(pair[0],28,y,12.5),icon(pair[1],182,y,12.5),text('スタート',38.5,y+1.9,5,{a:'start',b:1}),text('ゴール',171.5,y+1.9,5,{a:'end',b:1}))}
 return{t:'めいろ',q:pair[2],tip:'まず指で道をなぞり、そのあと鉛筆でかくと進めやすくなります。',items:out,ans:[line(path.map(P),{s:RED,w:Math.max(1.3,c*.15)})],ok:path.length>n&&seen.size===ok.filter(Boolean).length};
}
function trace(age,r,wk){
 const out=[],fs=[
  t=>0,t=>Math.sin(t*Math.PI*4)*12,t=>(Math.abs((t*4)%2-1)-.5)*26,t=>12-Math.abs(Math.sin(t*Math.PI*3))*24,t=>Math.sin(t*Math.PI*2)*15,t=>(Math.floor(t*5-1e-9)%2?-1:1)*10,t=>-12+Math.abs(Math.sin(t*Math.PI*4))*24,t=>(Math.abs((t*6)%2-1)-.5)*20];
 const pick=[fs[wk%2?0:4],...shuffle([1,2,3,5,6,7],r).slice(0,3).map(i=>fs[i])],ps=shuffle(PAIRS,r).slice(0,4);
 pick.forEach((f,i)=>{const y=82+i*51,q=[];for(let k=0;k<=240;k++)q.push([56+k*98/240,y+f(k/240)]);
  out.push(line(q,{s:'#fbe3a4',w:9}));let acc=0,on=[q[0]],vis=1;for(let k=1;k<q.length;k++){acc+=dist(q[k],q[k-1]);on.push(q[k]);if(acc>=(vis?3.2:2.6)){if(vis)out.push(line(on,{s:'#8a776f',w:1.1}));vis=!vis;on=[q[k]];acc=0}}if(vis&&on.length>1)out.push(line(on,{s:'#8a776f',w:1.1}));
  out.push(icon(ps[i][0],36,y,28),icon(ps[i][1],174,y,28))});
 return{t:'せんを かこう',q:'てんせんの うえを ゆっくり なぞろう。',tip:'左から右へなぞります。はみ出しても大丈夫です。',items:out,ans:[],free:1,ok:true};
}
function group(out,k,n,x,y,w,h){/* n dibujos ordenados dentro de una caja */
 const cols=n<=5?n:Math.ceil(n/2),rows=n<=5?1:2,z=Math.min(w/cols,h/rows,25)*.92;for(let i=0;i<n;i++){const row=Math.floor(i/cols),col=i%cols;out.push(icon(k,x+z/.92*(col+.5),y+h/2+(row-(rows-1)/2)*z/.92,z))}}
function count(age,r,wk){
 const top={3:3,4:5,5:10}[age],lo=age===5?4:1,out=[],ans=[],n=4,h=54;let ns=shuffle(Array.from({length:top-lo+1},(_,i)=>i+lo),r);while(ns.length<n)ns=ns.concat(shuffle(ns,r));if(ns[2]===ns[3])[ns[1],ns[3]]=[ns[3],ns[1]];ns=ns.slice(0,n);
 const ks=shuffle(COUNT,rng(hash(age,'count',Math.floor(wk/6)))).slice(wk%6*4,wk%6*4+4);
 ns.forEach((v,i)=>{const y=58+i*h;group(out,ks[i],v,20,y+3,age===3?80:130,h-8);
  if(age===3)[1,2,3].forEach((t,j)=>{const x=122+j*29;out.push(oval(x,y+h/2-1,11.5,11.5,{s:INK,w:.8}),text(t,x,y+h/2+4.3,15,{b:1}));if(t===v)ans.push(oval(x,y+h/2-1,13.5,13.5,{s:RED,w:1.6}))});
  else{out.push(box(160,y+h/2-15,30,28,{w:1}));ans.push(text(v,175,y+h/2+5.5,19,{b:1,f:RED}))}
  if(i<n-1)out.push(line([[20,y+h-1],[190,y+h-1]],{s:'#e4d8cd',w:.5}))});
 return{t:'いくつかな',q:age===3?'かずを かぞえて、あう すうじに まるを つけよう。':'かずを かぞえて、しかくに すうじを かこう。',tip:'指で1つずつさわりながら、声に出して数えてみましょう。',items:out,ans,ok:ks.length===4&&new Set(ks).size===4};
}
function add(age,r,wk){
 const out=[],ans=[],h=54,ks=shuffle(COUNT,rng(hash('add',Math.floor(wk/6)))).slice(wk%6*4,wk%6*4+4),seen=new Set;let good=true;
 for(let i=0;i<4;i++){let a,b;do{a=int(r,1,5);b=int(r,1,5)}while(seen.has(a+'+'+b));seen.add(a+'+'+b);const y=58+i*h,z=13.2,g=(n,x)=>{const c=n<=3?n:Math.ceil(n/2),rw=n<=3?1:2;for(let k=0;k<n;k++){const ro=Math.floor(k/c),inrow=ro?n-c:c;out.push(icon(ks[i],x+((k%c)-(inrow-1)/2)*(z+1),y+17+(ro-(rw-1)/2)*(z+.6),z))}};
  g(a,40);g(b,97);out.push(text('+',68.5,y+19.5,13,{b:1,f:RED}));
  out.push(text(a,40,y+45,14,{b:1}),text('+',68.5,y+45,13,{b:1}),text(b,97,y+45,14,{b:1}),text('=',126,y+45,13,{b:1}),box(146,y+13,34,34,{w:1}));ans.push(text(a+b,163,y+37,20,{b:1,f:RED}));if(a+b>10)good=false;
  if(i<3)out.push(line([[20,y+h-1],[190,y+h-1]],{s:'#e4d8cd',w:.5}))}
 return{t:'たしざん',q:'ぜんぶで いくつかな。しかくに こたえを かこう。',tip:'むずかしいときは、絵を全部数えてたしかめましょう。',items:out,ans,ok:good};
}
function odd(age,r,wk){
 const n=age===3?3:age===4?4:5,rows=4,out=[],ans=[],h=54,used=new Set;let good=true;
 for(let i=0;i<rows;i++){let a,b;let g=0;do{if(age===6||(age===5&&i>1)){[a,b]=shuffle(TWINS[int(r,0,TWINS.length-1)],r)}else{const[x,y]=shuffle(GROUPS,r);a=x[int(r,0,x.length-1)];b=y[int(r,0,y.length-1)]}}while((used.has(a)||used.has(b))&&g++<60);used.add(a);used.add(b);
  const p=int(r,0,n-1),st=170/n,z=Math.min(36,st*.8),y=58+i*h+h/2-1;if(a===b)good=false;for(let k=0;k<n;k++)out.push(icon(k===p?b:a,20+st*(k+.5),y,z));ans.push(oval(20+st*(p+.5),y,z*.6,z*.6,{s:RED,w:1.6}));
  if(i<rows-1)out.push(line([[20,58+(i+1)*h-1],[190,58+(i+1)*h-1]],{s:'#e4d8cd',w:.5}))}
 return{t:'なかまはずれ',q:'1つだけ ちがう えに まるを つけよう。',tip:'「どこがちがうかな？」と聞いて、お子さまの言葉で説明してもらいましょう。',items:out,ans,ok:good};
}
function shadow(age,r,wk){
 const n=age<5?4:5,out=[],ans=[],L=shuffle(SHADOW,rng(hash(age,'sh',Math.floor(wk/6)))),ks=L.slice(wk%6*n,wk%6*n+n);let p;do p=shuffle([...ks.keys()],r);while(p.some((v,i)=>v===i));
 const h=216/n,z=Math.min(42,h*.86);ks.forEach((k,i)=>{const y=58+h*(i+.5),j=p.indexOf(i),yy=58+h*(j+.5);out.push(icon(k,43,y,z),oval(76,y,1.8,1.8,{f:INK}),icon(ks[p[i]],167,y,z,'shade'),oval(134,y,1.8,1.8,{f:INK}));ans.push(line([[76,y],[134,yy]],{s:RED,w:1.4}))});
 return{t:'かげは どれかな',q:'おなじ かたちの かげと せんで むすぼう。',tip:'耳やしっぽなど、形の特徴があるところを見くらべてみましょう。',items:out,ans,ok:new Set(ks).size===n};
}
function pattern(age,r,wk){
 const out=[],ans=[],pats=shuffle(age===6?['ABCABC','AABBAA','ABBABB','ABACAB','AABAAB']:['ABABAB','ABCABC','AABBAA','AABAAB','ABBABB'],r).slice(0,4),h=54,next={ABABAB:'A',ABCABC:'A',AABBAA:'B',AABAAB:'A',ABBABB:'A',ABACAB:'A'};
 pats.forEach((pt,i)=>{const g=shuffle(GROUPS[int(r,0,GROUPS.length-1)],r),y=58+i*h+h/2-1,z=20,full=pt+next[pt],last=5,sh=full.slice(0,6);
  [...sh].forEach((c,k)=>{const x=30+k*24;if(k<last)out.push(icon(g['ABC'.indexOf(c)],x,y,z));else{out.push(box(x+3,y-15,30,30,{w:1}));ans.push(icon(g['ABC'.indexOf(c)],x+18,y,z))}});
  if(i<3)out.push(line([[20,58+(i+1)*h-1],[190,58+(i+1)*h-1]],{s:'#e4d8cd',w:.5}))});
 return{t:'つぎは なにかな',q:'じゅんばんを よく みて、しかくに はいる えを かこう。',tip:'左から順番に絵の名前を言うと、きまりに気づきやすくなります。',items:out,ans,ok:true};
}
function more(age,r,wk){
 const out=[],ans=[],h=72,hi=age===3?4:6;let ks=shuffle(COUNT,rng(hash(age,'more',Math.floor(wk/4)))).slice(wk%4*6,wk%4*6+6);
 for(let i=0;i<3;i++){let a,b;do{a=int(r,1,hi);b=int(r,1,hi)}while(a===b);const y=58+i*h;[[a,20,ks[i*2]],[b,109,ks[i*2+1]]].forEach(([n,x,k])=>{out.push(box(x,y,81,h-8,{w:.9}));const c=n<4?n:Math.ceil(n/2),rw=n<4?1:2,z=22;for(let q=0;q<n;q++){const ro=Math.floor(q/c),inr=ro?n-c:c;out.push(icon(k,x+40.5+((q%c)-(inr-1)/2)*24.5,y+h/2-4+(ro-(rw-1)/2)*26,z))}});
  const x=a>b?20:109;ans.push(box(x-1.5,y-1.5,84,h-5,{s:RED,w:1.8}))}
 return{t:'どちらが おおい',q:'おおい ほうに まるを つけよう。',tip:'左右の絵を1つずつ線でむすぶと、どちらが多いかくらべられます。',items:out,ans,ok:ks.length===6};
}
const cell=(out,x,y,c,ch,f,st)=>{out.push(box(x,y,c,c,{w:.7}));for(let k=1.5;k<c;k+=3.6){const e=Math.min(c-.5,k+1.9);out.push(line([[x+c/2,y+k],[x+c/2,y+e]],{s:PALE,w:.35}),line([[x+k,y+c/2],[x+e,y+c/2]],{s:PALE,w:.35}))}if(ch)out.push(text(ch,x+c/2,y+c*.5+c*.31,c*.82,{k:1,f}));if(st&&STROKES[ch])STROKES[ch].forEach(([a,b],i)=>out.push(text(i+1,x+a*c/100,y+(b+3.4)*c/100,c*.1,{b:1,f:RED})))};
function hira(age,r,wk){
 const src=age===4?HIRA4:HIRA5,s=age===4?wk*4:wk*4,ls=[0,1,2,3].map(i=>src[(s+i)%src.length]),out=[],c=age===4?48:38,n=age===4?3:4,gap=age===4?13:6;
 ls.forEach((ch,j)=>{for(let i=0;i<n;i++)cell(out,20+i*(c+gap),59+j*53.5+(age===4?0:4),c,i===n-1&&age===5?'':ch,i?'#cfc6bf':INK,!i)});
 return{t:'ひらがな',q:'おてほんを みて、うすい もじを なぞろう。',tip:age===4?'赤い数字は、書きはじめの場所と書き順です。大きくゆっくり書きましょう。':'赤い数字は、書きはじめの場所と書き順です。最後のますは自分で書いてみましょう。',items:out,ans:[],free:1,ok:ls.every(Boolean)};
}
function word(age,r,wk){
 const L=shuffle(WORDS,rng(hash('w',Math.floor(wk/12)))),ws=L.slice(wk%12*3,wk%12*3+3),out=[];
 ws.forEach(([w,k],j)=>{const y=60+j*73,c=29;out.push(icon(k,41,y+31,38));[...w].forEach((ch,i)=>{cell(out,74+i*(c+2),y,c,ch,'#cfc6bf');cell(out,74+i*(c+2),y+c+4,c,'',INK)});if(j<2)out.push(line([[20,y+67.5],[190,y+67.5]],{s:'#e4d8cd',w:.5}))});
 return{t:'ことばを かこう',q:'うえの だんは なぞって、したの だんは じぶんで かこう。',tip:'書く前に、絵を見ながら言葉を声に出してみましょう。',items:out,ans:[],free:1,ok:ws.length===3&&ws.every(w=>ICONS[w[1]]&&[...w[0]].length<=4)};
}
function color(age,r,wk,name){
 const k=name||turn(COLOR[Math.min(5,age)],age,'color',wk);
 return{t:'ぬりえ',q:'すきな いろで ぬろう。',tip:'どんな色でも大丈夫です。どうしてその色にしたのか聞いてみましょう。',items:[icon(k,105,160,176,'line'),text(ICONS[k].j,105,268,11,{b:1,f:'#b3a69d'})],ans:[],free:1,sample:k,ok:!!ICONS[k],fig:k};
}
/* una sola letra: modelo grande con orden de trazos, dibujos que empiezan por ella y casillas */
function letter(ch,ws=[]){
 const out=[],c=82;cell(out,20,58,c,ch,INK,1);
 ws.slice(0,2).forEach(([w,k],i)=>{const y=ws.length>1?58+i*42:79;out.push(icon(k,130,y+20,36),text(w,152,y+23.5,8,{a:'start',b:1}))});
 if(!ws.length)for(const[x,y]of[[112,58],[153,58],[112,99],[153,99]])cell(out,x,y,37,ch,'#cfc6bf');
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)cell(out,20+i*43.5,150+j*43.5,39.5,j===2&&i>1?'':ch,'#cfc6bf');
 return{t:`ひらがな「${ch}」`,q:'あかい すうじの じゅんばんに、うすい もじを なぞろう。',tip:'大きな文字を指でなぞってから鉛筆で書くと、覚えやすくなります。',items:out,ans:[],free:1,ok:true,k:'letter'};
}
function num(age,r,wk){
 const out=[],h=54,ks=shuffle(COUNT,r);
 for(let i=0;i<4;i++){const d=(wk*4+i)%10+1,y=58+i*h,c=25,t=String(d),cs=d>5?5:d,rw=d>5?2:1,z=11.5;for(let q=0;q<d;q++){const ro=Math.floor(q/5),inr=ro?d-5:cs;out.push(icon(ks[i],49+((q%5)-(inr-1)/2)*12,y+26+(ro-(rw-1)/2)*13,z))}
  for(let q=0;q<4;q++){const x=84+q*27;cell(out,x,y+13,c,'',INK);out.push(text(t,x+c/2,y+13+c*.79,c*(d>9?.66:.84),{k:1,f:q?'#cfc6bf':INK}))}
  if(i<3)out.push(line([[20,y+h-1],[190,y+h-1]],{s:'#e4d8cd',w:.5}))}
 return{t:'すうじを かこう',q:'えの かずを かぞえて、うすい すうじを なぞろう。',tip:'「いち、に、さん」と絵を数えてから書くと、数と数字がむすびつきます。',items:out,ans:[],free:1,ok:true};
}
function masu(mode,r,wk){
 const n=mode===0||mode===4?5:10,v=[0,0,1,2,2][mode],op=['+','−','×'][v],dig=[0,1,2,3,4,5,6,7,8,9];let top=shuffle(dig,r).slice(0,n),side=shuffle(dig,r).slice(0,n);
 if(n===5){top=shuffle([1,2,3,4,5],r);side=shuffle([1,2,3,4,5],r)}if(v===1)top=top.map(t=>t+10);
 const c=n===5?28:15.4,x0=105-c*(n+1)/2,y0=60,out=[],ans=[],z=n===5?11:6.2,f=(a,b)=>v===0?a+b:v===1?a-b:a*b;let ok=true;
 out.push({L:[[x0,y0],[x0+c*(n+1),y0],[x0+c*(n+1),y0+c],[x0+c,y0+c],[x0+c,y0+c*(n+1)],[x0,y0+c*(n+1)]],c:1,f:'#d8f2e6'});
 for(let i=0;i<=n+1;i++){const w=i<2||i===n+1?1:.35;out.push(line([[x0+i*c,y0],[x0+i*c,y0+c*(n+1)]],{w}),line([[x0,y0+i*c],[x0+c*(n+1),y0+i*c]],{w}))}
 const put=(t,i,j,o)=>text(t,x0+(i+.5)*c,y0+(j+.5)*c+z*.36,z,o);out.push(put(op,0,0,{b:1,f:RED}));top.forEach((t,i)=>out.push(put(t,i+1,0,{b:1})));side.forEach((q,j)=>{out.push(put(q,0,j+1,{b:1}));top.forEach((t,i)=>{const a=f(t,q);if(a<0)ok=false;ans.push(put(a,i+1,j+1,{f:RED}))})});
 const y=y0+c*(n+1)+16;out.push(text('タイム：_____ 分 _____ 秒',x0,y,5.5,{a:'start'}),text(`正解：_____ / ${n*n}`,x0+c*(n+1),y,5.5,{a:'end'}));
 return{t:`${n*n}マス計算`,q:['上の数と左の数をたしましょう。','上の数から左の数をひきましょう。','上の数と左の数をかけましょう。'][v],tip:'毎日同じ時間に1枚ずつ。タイムを書いておくと、成長がわかります。',items:out,ans,ok};
}
const NDOT=/*N*/{"4":{"star":15,"house":12,"red-apple":15,"evergreen-tree":19,"crescent-moon":18,"carrot":17,"top-hat":12,"bell":12,"mushroom":15,"pear":17,"t-shirt":12,"baby-chick":17,"bus":12,"turtle":14,"penguin":13,"duck":16,"peach":15,"cupcake":12,"pencil":12,"strawberry":13,"bear":14},"5":{"cat-face":18,"rabbit-face":25,"duck":18,"rocket":18,"bus":18,"fish":23,"penguin":18,"turtle":18,"umbrella":26,"house":18,"tulip":25,"baby-chick":18,"sailboat":18,"elephant":20,"crown":25,"automobile":18,"airplane":27,"cupcake":18,"strawberry":18,"star":18,"carrot":20,"owl":18,"deciduous-tree":18,"evergreen-tree":19,"fox":18,"seal":19,"cherry-blossom":21,"bread":18},"6":{"sauropod":30,"t-rex":31,"butterfly":30,"rocket":30,"airplane":30,"elephant":30,"cat-face":30,"rabbit-face":30,"dolphin":32,"tractor":30,"chipmunk":30,"kangaroo":45,"camel":30,"castle":30,"helicopter":33,"cherry-blossom":30,"unicorn":30,"horse-face":30,"owl":30,"sunflower":39,"seal":30,"duck":30,"sailboat":30,"fish":30,"deciduous-tree":30,"crown":30}}/*N*/;
function dotPts(k,N){/* empieza por el punto más alto y parte siempre el tramo que peor imita el contorno */
 const c=ICONS[k].c,L=c.length,D=[0];for(let i=0;i<L;i++)D.push(D[i]+dist(c[i],c[(i+1)%L]));
 const st=c.reduce((a,p,i)=>p[1]<c[a][1]-.01?i:a,0),at=i=>c[i%L],len=(a,b)=>D[b>=L?b-L:b]+(b>=L?D[L]:0)-D[a>=L?a-L:a]-(a>=L?D[L]:0),far=(a,b)=>{const A=at(a),B=at(b),w=dist(A,B)||1e-6;let m=-1,q=a;for(let i=a+1;i<b;i++){if(len(a,i)<.85||len(i,b)<.85)continue;const p=at(i),e=a+L===b?dist(A,p):Math.abs((B[0]-A[0])*(A[1]-p[1])-(A[0]-p[0])*(B[1]-A[1]))/w+(p[2]?.12:0);if(e>m){m=e;q=i}}return[m,q]};
 let ks=[st,st+L];while(ks.length-1<N){let best=-1,at_=0,ins=0;for(let i=0;i<ks.length-1;i++){const a=ks[i],b=ks[i+1],l=len(a,b);if(b-a<2||l<1.7)continue;let[e,q]=far(a,b);if(e<0)continue;if(e<.18){let t=a+1;while(t<b-1&&len(a,t)<l/2)t++;q=t}const v=Math.max(0,e)*5+l*.3;if(v>best){best=v;at_=i+1;ins=q}}if(best<0)break;ks.splice(at_,0,ins)}
 return ks.slice(0,-1).map(i=>[at(i)[0],at(i)[1]]);
}
function dots(age,r,wk,name,nd){
 const k=name||turn(Object.keys(NDOT[age]),age,'dots',wk),N=nd||NDOT[age][k],I=ICONS[k],raw=dotPts(k,N);let x0=99,y0=99,x1=-99,y1=-99;for(const p of raw){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
 const S=Math.min(150/(x1-x0),186/(y1-y0),6.4),ox=105-(x0+x1)/2*S,oy=163-(y0+y1)/2*S,pts=raw.map(p=>[ox+p[0]*S,oy+p[1]*S]),z={4:6.6,5:5.6,6:4.6}[age],n=pts.length;
 const area=pts.reduce((a,p,i)=>{const q=pts[(i+1)%n];return a+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1,out=[{I:k,x:ox+16*S,y:oy+16*S,z:34*S,m:'inner'}],used=[],obs=[];
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],m=Math.ceil(dist(a,b)/1.2);for(let q=0;q<=m;q++)obs.push([a[0]+(b[0]-a[0])*q/m,a[1]+(b[1]-a[1])*q/m])}
 let tight=9;pts.forEach((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],base=Math.atan2(-(b[0]-a[0])*area,(b[1]-a[1])*area),wd=String(i+1).length*z*.56;let best,bs=-1e9,bg;
  for(const d of[0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,2.6,-2.6,3.1])for(const e of[0,1.4,3]){const R=z*.62+1.6+e,x=p[0]+Math.cos(base+d)*(R+wd*.25),y=p[1]+Math.sin(base+d)*R;let g=9;for(const q of pts)g=Math.min(g,Math.max(Math.abs(q[0]-x)-wd/2-1.1,Math.abs(q[1]-y)-z*.36-1.1));for(const q of used)g=Math.min(g,Math.max(Math.abs(q[0]-x)-(wd+q[2])/2,Math.abs(q[1]-y)-z*.74));let h=9;for(const q of obs)h=Math.min(h,Math.max(Math.abs(q[0]-x)-wd/2,Math.abs(q[1]-y)-z*.36));
   const sc=Math.min(g,.7)*10+Math.min(h,.4)*8-Math.abs(d)-e*1.2;if(sc>bs){bs=sc;best=[x,y,wd];bg=g}}
  tight=Math.min(tight,bg);used.push(best);out.push(text(i+1,best[0],best[1]+z*.35,z,{b:i===0,f:i===0?RED:INK}));out.push(oval(p[0],p[1],i?1:1.6,i?1:1.6,{f:i?INK:RED}))});
 return{t:'てんつなぎ',q:`1から${N}まで じゅんばんに つなごう。なにが でてくるかな？`,tip:'できあがったら、好きな色でぬってみましょう。',items:out,ans:[line([...pts,pts[0]],{s:RED,w:1.3}),text(I.j,105,274,9,{b:1,f:RED})],ok:n===N&&tight>-.05,tight,raw,fig:k};
}
const MAKE={num,masu,maze,trace,count,add,odd,shadow,pattern,more,hira,word,color,dots};
const POOL={3:[['maze'],['trace'],['count'],['color'],['odd','shadow','more']],4:[['maze'],['hira'],['count'],['dots'],['shadow','color','odd','more']],5:[['maze'],['hira'],['count'],['dots'],['pattern','shadow','odd','color']],6:[['maze'],['word'],['add'],['dots'],['shadow','pattern','odd']]};
/* varias hojas del mismo juego */
const many=(k,a,n,seed)=>Array.from({length:n},(_,i)=>{const s=MAKE[k](a,rng(hash(k,a,seed,i)),seed+i);s.k=k;return s});
const manyPdf=(ss,label,name,ans)=>{const pg=ss.map((s,i)=>sheet(s,{day:ss.length>1?i+1:0,name}));if(ans&&ss.some(s=>s.ans.length||s.sample))for(let i=0;i<ss.length;i+=5)pg.push(answers(ss.slice(i,i+5),label,i));return pdf(pg)};
/* paquete: edad + semana deciden todo. alt cambia un solo día */
function pack(age,week,alt=[0,0,0,0,0]){
 const ks=POOL[age].map(p=>p[week%p.length]),rest=shuffle(ks.slice(1),rng(hash(age,week,'o'))),ord=[ks[0],...rest];
 return ord.map((k,i)=>{const wk=week+alt[i]*7,s=MAKE[k](age,rng(hash(age,week,k,alt[i])),wk);s.k=k;return s});
}
const weekNo=(d=new Date)=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,28))/6048e5);

/* ---------- hoja completa ---------- */
function sheet(s,o){
 const nm=(o.name||'').trim();
 return[...(o.day?[oval(29,25,9.5,9.5,{f:'#ffdc73',s:INK,w:.7}),text(o.day,29,29.2,12,{b:1})]:[]),text(s.t,o.day?43:20,28.6,Math.min(10.5,(o.day?69:92)/s.t.length),{a:'start',b:1}),
  text(s.q,20,43.5,5.3,{a:'start'}),text('なまえ',116,23,4.6,{a:'start'}),line([[132,24],[190,24]],{w:.4}),...(nm?[text(nm,161,22.3,6,{b:1})]:[]),text('がつ',159,33.5,4.6,{a:'start'}),text('にち',181,33.5,4.6,{a:'start'}),line([[146,34.5],[157,34.5]],{w:.4}),line([[169.5,34.5],[180,34.5]],{w:.4}),
  ...s.items,text('おうちの方へ',20,285,3.5,{a:'start',b:1,f:'#7d6a61'}),text(s.tip,43,285,3.5,{a:'start',f:'#7d6a61'}),text(SITE,190,291.5,3.3,{a:'end',f:'#7d6a61'})];
}
const place=(it,s,dx,dy)=>it.map(o=>{const p={...o};if(o.L)p.L=o.L.map(q=>[q[0]*s+dx,q[1]*s+dy]);if(o.E)p.E=[o.E[0]*s+dx,o.E[1]*s+dy,o.E[2]*s,o.E[3]*s];if(o.x!=null){p.x=o.x*s+dx;p.y=o.y*s+dy;p.z=o.z*s}if(o.w)p.w=o.w*s;return p});
function answers(ss,label,from=0){
 const out=[text('こたえ',20,29,10.5,{a:'start',b:1}),text(`${label?label+' ・ ':''}おうちの方が見てください`,190,28,4.6,{a:'end',f:'#7d6a61'})];
 ss.forEach((s,i)=>{const x=[14,76,138,45,107][i],y=i<3?38:162;out.push(box(x,y,58,116,{w:.4,s:'#cdbfb5',f:'#fff'}),oval(x+6,y+6.5,3.8,3.8,{f:'#ffdc73',s:INK,w:.4}),text(from+i+1,x+6,y+8.2,4.8,{b:1}),text(s.t,x+12,y+8.1,4.4,{a:'start',b:1}));
  const kk=.318,b=place([...s.items.map(o=>s.sample&&o.I?{...o,m:'color'}:o),...s.ans],kk,x+29-105*kk,y+14-50*kk);out.push(...b);if(s.free)out.push(text('答えはありません',x+29,y+111,3.6,{f:'#7d6a61'}))});
 return out;
}
function stamps(name){
 const nm=(name||'').trim(),out=[text(nm?`${nm}の シールカード`:'シールカード',105,36,13,{b:1}),text('1まい できたら、シールを 1つ はろう。',105,49,6)];
 for(let w=0;w<4;w++){const y=84+w*47;out.push(text(`${w+1}しゅうめ`,20,y+1.8,5.2,{a:'start',b:1}));for(let d=0;d<5;d++){const x=61+d*29.5;out.push(oval(x,y,13,13,{f:['#fff6d8','#ffe9e5','#e4f6ed','#e4f3fb'][w],s:'#a08a7e',w:.6,da:1}),text(w*5+d+1,x,y+2.6,7.5,{f:'#b9aba2'}))}}
 out.push(text('ぜんぶ はれたら おめでとう！',92,264,6.5,{b:1}),icon('trophy',153,261,24),text(SITE,190,291.5,3.3,{a:'end',f:'#7d6a61'}));return out;
}

/* ---------- salida ---------- */
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),n2=x=>+x.toFixed(2);
const layers=(o)=>{const I=ICONS[o.I],m=o.m;return I.p.map(([d,f,s,w,ev,dark],i)=>m==='inner'&&!I.i.includes(i)?null:m==='shade'?{d,f:f?'#5b4a45':null,s:s?'#5b4a45':null,w,ev}:m==='color'?{d,f,s:s||INK,w:s?w:.8,ev,o:!s,ln:!!s}:{d,f:dark?INK:s?null:'#fff',s:INK,w:m==='inner'?.2:dark?.2:s?Math.min(.5,w):.36,ev}).filter(Boolean)};
const svg=(it,label)=>`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`+it.map(o=>{
 if(o.T!=null)return`<text x="${n2(o.x)}" y="${n2(o.y)}" font-size="${n2(o.z)}" text-anchor="${o.a}" fill="${o.f}"${o.k?' class="kl"':` font-weight="${o.b?900:500}"`}>${esc(o.T)}</text>`;
 if(o.E)return`<ellipse cx="${n2(o.E[0])}" cy="${n2(o.E[1])}" rx="${n2(o.E[2])}" ry="${n2(o.E[3])}" fill="${o.f||'none'}" stroke="${o.s||'none'}" stroke-width="${n2(o.w||0)}"${o.da?' stroke-dasharray="2 1.6"':''}/>`;
 if(o.I){const k=o.z/34;return`<g transform="translate(${n2(o.x-16*k)} ${n2(o.y-16*k)}) scale(${+k.toFixed(4)})" stroke-linejoin="round" stroke-linecap="round">`+layers(o).map(q=>`<path d="${q.d}" fill="${q.f||'none'}" stroke="${q.s||'none'}" stroke-width="${q.w}"${q.ev?' fill-rule="evenodd"':''}${q.o?' paint-order="stroke"':''}/>`).join('')+'</g>'}
 return`<path d="M${o.L.map(p=>n2(p[0])+' '+n2(p[1])).join('L')}${o.c?'Z':''}" fill="${o.f||'none'}" stroke="${o.s||'none'}" stroke-width="${n2(o.w||0)}" stroke-linecap="round" stroke-linejoin="round"/>`}).join('')+'</svg>';
const PT=72/25.4;
function pathPdf(d,k,x,y){/* M L C Z absolutos a operadores PDF */
 const f=v=>+v.toFixed(3),X=v=>f((v*k+x)*PT),Y=v=>f((H-(v*k+y))*PT);let out='';
 for(const[,c,a]of d.matchAll(/([MLCZ])([^MLCZ]*)/g)){const n=a.trim()?a.trim().split(/\s+/).map(Number):[];if(c==='Z')out+='h ';else{for(let i=0;i<n.length;i+=2)out+=X(n[i])+' '+Y(n[i+1])+' ';out+={M:'m',L:'l',C:'c'}[c]+' '}}return out;
}
const pic=o=>{const c=document.createElement('canvas'),k=14,F=`${o.b?900:500} ${o.z*k}px ZMG,"Hiragino Maru Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif`;let x=c.getContext('2d');x.font=F;const w=Math.ceil(x.measureText(o.T).width)+4;c.width=w;c.height=Math.ceil(o.z*k*1.5);x=c.getContext('2d');x.font=F;x.fillStyle=o.f;x.fillText(o.T,2,o.z*k*1.1);return[c.toDataURL('image/png'),w/k,c.height/k]};
function pdf(pages){
 const d=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true});d.setProperties({title:SITE,creator:SITE});
 for(const[k,n,st]of[['m','ZMG','normal'],['b','ZMG','bold'],['k','KL','normal']]){d.addFileToVFS(k+'.ttf',FONT[k]);d.addFont(k+'.ttf',n,st)}
 const raw=s=>d.internal.write(s);
 pages.forEach((it,i)=>{if(i)d.addPage();d.setLineCap('round');d.setLineJoin('round');
  for(const o of it){
   if(o.T!=null){if(!o.k&&[...o.T].some(c=>!FONT.has.includes(c))){const[u,w,h]=pic(o);d.addImage(u,'PNG',o.x-(o.a==='middle'?w/2:o.a==='end'?w:0),o.y-o.z*1.1,w,h);continue}d.setFont(o.k?'KL':'ZMG',o.b?'bold':'normal');d.setFontSize(o.z*PT);d.setTextColor(o.f);d.text(o.T,o.x,o.y,{align:{start:'left',middle:'center',end:'right'}[o.a]});continue}
   if(o.I){const k=o.z/34,x=o.x-16*k,y=o.y-16*k;for(const q of layers(o)){const p=pathPdf(q.d,k,x,y);if(q.f)d.setFillColor(q.f);if(q.s){d.setDrawColor(q.s);d.setLineWidth(q.w*k)}const F=q.ev?'f*':'f';if(q.f&&q.s&&q.o)raw(p+'S '+p+F);else if(q.f&&q.s)raw(p+(q.ev?'B*':'B'));else if(q.f)raw(p+F);else raw(p+'S')}continue}
   if(o.f)d.setFillColor(o.f);if(o.s){d.setDrawColor(o.s);d.setLineWidth(o.w)}if(o.da)d.setLineDashPattern([2,1.6],0);const m=o.f&&o.s?'FD':o.f?'F':'S';
   if(o.E)d.ellipse(...o.E,m);else d.lines(o.L.slice(1).map((p,k)=>[p[0]-o.L[k][0],p[1]-o.L[k][1]]),o.L[0][0],o.L[0][1],[1,1],m,!!o.c);if(o.da)d.setLineDashPattern([],0)}});
 return d;
}
const packPdf=(age,week,name,alt,opt)=>{const s=pack(age,week,alt);return pdf([...s.map((q,i)=>sheet(q,{day:i+1,name})),...(opt.ans?[answers(s,age+'歳')]:[]),...(opt.card?[stamps(name)]:[])])};
