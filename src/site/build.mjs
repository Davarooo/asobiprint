import fs from 'fs';import path from 'path';import crypto from 'crypto';
import {GAMES,AGES,LETTERS,PICS,INFO} from './content.mjs';
const PRE=process.argv.includes('--preview'),OUT=PRE?'../preview':'../public',URL_='https://asobiprint.com/',DATE='2026-12-30';
const src=fs.readFileSync('../engine.js','utf8'),all=JSON.parse(fs.readFileSync('../icons.json')),ST=JSON.parse(fs.readFileSync('../strokes.json'));
const used=new Set([...src.matchAll(/'([a-z0-9-]+)'/g)].map(m=>m[1]).concat(PICS.map(p=>p.k))),IC=Object.fromEntries(Object.entries(all).filter(([k])=>used.has(k)));
const E=new Function('ICONS','STROKES',src+';return{MAKE,letter,many,sheet,svg,NDOT,stamps,rng}')(IC,ST);
fs.rmSync(OUT,{recursive:true,force:true});const put=(f,d)=>{f=path.join(OUT,f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,d)};
const code=src+fs.readFileSync('app.js','utf8')+fs.readFileSync('style.css','utf8')+JSON.stringify(IC),V='?v='+crypto.createHash('md5').update(code).digest('hex').slice(0,8);
put('assets/engine.js',src);put('assets/icons.js','const ICONS='+JSON.stringify(IC)+',STROKES='+JSON.stringify(ST)+';\n');put('assets/app.js',fs.readFileSync('app.js'));put('assets/style.css',fs.readFileSync('style.css','utf8').replace(/\.woff2\)/g,'.woff2'+V+')'));
fs.copyFileSync('/home/claude/t/package/dist/jspdf.umd.min.js',path.join(OUT,'assets/jspdf.js'));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LOGO='<svg width="34" height="38" viewBox="0 0 36 40" aria-hidden="true"><path d="M3 3h22l8 8v26H3z" fill="#fff" stroke="#4a3530" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 3v8h8" fill="#ffdc73" stroke="#4a3530" stroke-width="2.5" stroke-linejoin="round"/><circle cx="13" cy="20" r="2" fill="#4a3530"/><circle cx="23" cy="20" r="2" fill="#4a3530"/><path d="M12 26c3 4 9 4 12 0" fill="none" stroke="#c94536" stroke-width="2.5" stroke-linecap="round"/></svg>';
const shots=[],pages=[],BG=['sun','mint','rose','sky'],HEX={sun:'#ffdc73',mint:'#bfe9d6',rose:'#ffd3cc',sky:'#c6e6f5'};
const shot=(f,items,crop)=>{if(!shots.some(s=>s.f===f))shots.push({f,svg:E.svg(items,''),crop})};
function page(p){/* p: u (ruta con / final), t, d, bg, main, cfg, bc[[nombre,ruta]], og */
 const up='../'.repeat(p.u.split('/').length-1)||'./',L=(u,h='')=>PRE?up+u+'index.html'+h:(up+u+h).replace(/^\.\/(?=.)/,'')||'./',ld=[];
 if(p.bc)ld.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['ホーム',''],...p.bc].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:URL_+u}))});else ld.push({'@context':'https://schema.org','@type':'WebSite',name:'あそびプリント',url:URL_,inLanguage:'ja'});
 const main=p.main(L,up);
 const h=`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>${esc(p.t)}</title>
${PRE&&p.u===''?'<meta name="claude:search" content="Vista previa privada de una web japonesa de hojas para imprimir para niños de 3 a 6 años: paquete semanal, laberintos, unir puntos, hiragana, números, sumas y dibujos para colorear. Cada página lleva arriba una nota en español.">\n':''}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(p.d)}">
${p.noindex||PRE?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${URL_+p.u}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="あそびプリント"><meta property="og:title" content="${esc(p.t)}"><meta property="og:description" content="${esc(p.d)}"><meta property="og:url" content="${URL_+p.u}"><meta property="og:image" content="${URL_}assets/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${HEX[p.bg]}">
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}assets/icon.png">
<link rel="preload" href="${up}assets/zmg-900.woff2${V}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/style.css${V}">
<script type="application/ld+json">${JSON.stringify(ld.length>1?ld:ld[0])}</script>
</head>
<body>
${PRE?`<div class="nota" lang="es"><b>Vista previa.</b> ${p.es}</div>\n`:''}<div class="${p.bg}">
<header class="w top"><a class="logo" href="${L('')}">${LOGO}あそびプリント</a><nav aria-label="メニュー"><a href="${L('')}">1週間パック</a><a href="${L('','#sheets')}">プリント一覧</a><a href="${L('hiragana/')}">ひらがな</a><a href="${L('nurie/')}">ぬりえ</a></nav></header>
${p.bc?`<nav class="w bc" aria-label="パンくず"><a href="${L('')}">ホーム</a>${p.bc.map(([n,u],i)=>i<p.bc.length-1?` › <a href="${L(u)}">${n}</a>`:` › <span aria-current="page">${n}</span>`).join('')}</nav>`:''}
${main}
<footer class="mint"><div class="w"><nav aria-label="フッター">${[3,4,5,6].map(a=>`<a href="${L(a+'sai/')}">${a}歳のプリント</a>`).join('')}${INFO.map(i=>`<a href="${L(i.s+'/')}">${i.h}</a>`).join('')}</nav><p>ご家庭、園、学校での印刷と配布は自由です。</p></div></footer>
${p.cfg?`<dialog id="dlg"><button id="x">とじる</button><div id="big"></div></dialog>
<script type="application/json" id="cfg">${JSON.stringify({...p.cfg,root:up,v:V}).replace(/</g,'\\u003c')}</script>
<script src="${up}assets/app.js${V}" defer></script>`:''}
${PRE?'':`<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "15b03a6979e04900815cc1f6a20c678e"}'></script>\n`}</body>
</html>
`;
 put(p.u+'index.html',h);pages.push(p);
}
const img=(up,f,alt,w,h,lazy=1)=>`<img src="${up}img/${f}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${lazy?' loading="lazy"':' fetchpriority="high"'} decoding="async">`;
const grid=(L,up,gs)=>`<ul class="grid">${gs.map((g,i)=>`<li><a href="${L(g.s+'/')}"><span class="th ${BG[(i+1)%4]}">${img(up,'t-'+g.s,'',300,300)}</span><b>${g.n}</b><small>${g.o[0].a>=3&&g.k!=='masu'&&g.o.length>1&&/^\d歳$/.test(g.o[0].l)?g.o[0].l+'から':({hira:'4歳から',num:'3歳から',add:'6歳から',word:'5歳から',trace:'3歳から',masu:'小学生から'})[g.k]||''}</small></a></li>`).join('')}</ul>`;
const cols=x=>`<div class="cols">${x.map(([h,b])=>`<section><h2>${h}</h2><p>${b}</p></section>`).join('')}</div>`;
const nameBox='<div class="row"><label class="lab" for="name">なまえ（なくてもOK）</label><input class="name" id="name" maxlength="12" autocomplete="off" placeholder="さくら"></div>';
const packUI=(age,pick)=>`<div class="ctl">${pick?`<div><span class="lab" id="al">お子さまの年齢</span><div class="pick" id="ages" role="group" aria-labelledby="al">${[3,4,5,6].map(a=>`<button data-a="${a}" aria-pressed="${a===age}">${a}歳</button>`).join('')}</div></div>`:''}<div class="nm"><label class="lab" for="name">なまえ（なくてもOK）</label><input class="name" id="name" maxlength="12" autocomplete="off" placeholder="さくら"></div><button class="go" id="dl">5日分をダウンロード</button></div>
<div class="opt"><label class="chk"><input type="checkbox" id="oa" checked>答えをつける</label><label class="chk"><input type="checkbox" id="oc" checked>シールカードをつける</label></div><p class="msg" id="msg" role="status"></p></div>
<div class="rope" tabindex="0" aria-label="5日分の見本"><div class="in"><svg viewBox="0 0 1280 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q640 76 1280 4" fill="none" stroke="#4a3530" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><ol class="days" id="days"></ol></div></div></div>`;
/* imágenes de muestra */
const SEED=11,G0=g=>g.k==='masu'?1:0,sd=g=>({hira:12,num:10,dots:5}[g.k]??SEED),first=g=>E.many(g.k,g.o[0].a,1,sd(g))[0];
for(const g of GAMES){const s=first(g);shot(g.s,E.sheet(s,{}));shot('t-'+g.s,s.items,g.k==='color'?[12,64,186,186]:[12,52,186,186])}
shot('sticker',E.stamps(''));
/* portada */
page({u:'',t:'あそびプリント｜3歳から6歳の無料プリントを1週間分まとめて印刷',d:'3歳・4歳・5歳・6歳の無料プリントサイト。迷路、点つなぎ、ひらがな、かずなど、ちがう遊びの5日分を1つのPDFで印刷できます。答えつき、登録なし。',bg:'mint',es:'Portada. Eliges la edad y descargas las 5 hojas de la semana. Más abajo están todos los tipos de hoja, las páginas por edad y la tarjeta de stickers.',cfg:{page:'pack',age:4},
 main:(L,up)=>`<main><div class="w"><div class="hero"><h1>今週のプリント、<br>まとめて印刷。</h1><p>3歳から6歳まで。迷路や数など、ちがう遊びの5日分が1つのPDFになります。無料で、登録もいりません。</p></div>${packUI(4,1)}
<section class="band" id="sheets" style="background:var(--cream)"><div class="w"><h2 class="h">1種類だけ選ぶ</h2><p class="sub">種類を決めて、1枚から10枚までまとめて印刷できます。問題は毎回変わります。</p>${grid(L,up,GAMES)}</div></section>
<section class="band rose"><div class="w two"><div><h2 class="h">1枚できたら、シールを1つ。</h2><p>パックにはシールカードがついています。1枚終わるたびにシールをはって、4週間で20個たまったら完成です。</p><p>パックの中身は毎週月曜日に変わります。</p></div><div class="paper" id="card">${img(up,'sticker','4週間分のシールカード',700,990)}</div></div></section>
<section class="band sun"><div class="w"><h2 class="h">年齢から選ぶ</h2><div class="ages">${[3,4,5,6].map(a=>`<a href="${L(a+'sai/')}">${a}歳</a>`).join('')}</div></div></section>
<section class="band" style="background:var(--cream)"><div class="w">${cols([['毎日ちがう遊びだから続く','同じ種類のプリントが続くと、子どもはあきてしまいます。パックは、線をかく、数える、考えるなど、ちがう遊びを1日1枚ずつ組み合わせています。'],['答えは1枚にまとめました','5日分の答えが1ページに入っているので、紙をむだにしません。見くらべるだけで、すぐに丸つけができます。'],['家にプリンターがなくても','PDFを保存すれば、コンビニのコピー機でも印刷できます。くわしくは<a href="'+L('insatsu/')+'">印刷のしかた</a>をごらんください。']])}</div></section></main>`});
/* edades */
for(const a of[3,4,5,6]){const g=AGES[a],gs=GAMES.filter(x=>x.k!=='masu'&&x.o.some(o=>o.a===a&&(x.k!=='num'))||(a===3&&['num','trace'].includes(x.k))||(a===4&&['num','trace'].includes(x.k))||(a===5&&x.k==='word')||(a===6&&['hira','masu','color'].includes(x.k)));
 page({u:a+'sai/',t:g.t,d:g.d,bg:'mint',es:g.es,bc:[[g.h,a+'sai/']],cfg:{page:'pack',age:a},main:(L,up)=>`<main><div class="w"><div class="hero"><h1>${g.h}</h1><p>${g.p}</p></div>${packUI(a,0)}
<section class="band" style="background:var(--cream)"><div class="w">${cols(g.x)}</div></section><section class="band sun"><div class="w"><h2 class="h">${a}歳におすすめのプリント</h2><p class="sub">気に入った種類だけ、何枚でも印刷できます。</p>${grid(L,up,gs)}<p style="margin:30px 0 0">ほかの年齢：${[3,4,5,6].filter(b=>b!==a).map(b=>`<a href="${L(b+'sai/')}">${b}歳のプリント</a>`).join('　')}</p></div></section></main>`})}
/* controles de una hoja */
const ctl=(p)=>`${p.opts?`<div class="row"><span class="lab" id="ol">${p.ol}</span><div class="pick" id="opts" role="group" aria-labelledby="ol">${p.opts.map((o,i)=>`<button data-i="${i}" aria-pressed="${!i}">${o.l}</button>`).join('')}</div></div>`:''}${p.many?`<div class="row"><span class="lab" id="nl">枚数</span><div class="pick" id="num" role="group" aria-labelledby="nl">${[1,3,5,10].map((n,i)=>`<button data-n="${n}" aria-pressed="${!i}">${n}枚</button>`).join('')}</div></div>`:''}${nameBox}${p.ans?'<label class="chk"><input type="checkbox" id="oa" checked>答えをつける</label>':''}<div class="acts"><button class="go" id="dl">PDFをダウンロード</button>${p.many?'<button class="btn" id="re">別の問題</button>':''}</div><p class="msg" id="msg" role="status"></p>`;
const CAT=['どうぶつ','海の生きもの','虫','鳥','乗りもの','食べもの','花と自然','身のまわり'];
const pics=(L,up,l)=>`<ul class="grid pics">${l.map(q=>`<li><a href="${L('nurie/'+q.s+'/')}">${img(up,'p-'+q.s,'',220,220)}<b>${q.n}</b></a></li>`).join('')}</ul>`;
const packCta=(L,t)=>`<section class="band sky"><div class="w two" style="justify-content:space-between"><div><h2 class="h">${t}</h2><p>迷路、かず、点つなぎなど、ちがう遊びの5日分を1つのPDFで印刷できます。</p></div><a class="go" href="${L('')}">1週間パックを見る</a></div></section>`;
GAMES.forEach((g,i)=>{const s=first(g),free=!!s.free&&g.k!=='color';
 page({u:g.s+'/',t:g.t,d:g.d,bg:BG[i%4],es:g.es,bc:[[g.h||g.n+'プリント',g.s+'/']],cfg:{page:'game',n:g.h||g.n+'プリント',file:g.s,seed:sd(g),opts:g.o.map(o=>({...o,k:g.k}))},
 main:(L,up)=>`<main><div class="w game"><div><h1>${g.h||g.n+'プリント'}</h1><p class="lead">${g.p}</p>${ctl({opts:g.o.length>1?g.o:null,ol:g.k==='masu'?'種類':g.k==='hira'?'むずかしさ':'年齢',many:1,ans:!free&&g.k!=='color'})}</div><div class="paper" id="paper">${img(up,g.s,(g.h||g.n+'プリント')+'の見本（'+g.o[0].l+'）',1000,1414,0)}</div></div>
${g.k==='hira'?`<section class="band" style="background:var(--cream)"><div class="w"><h2 class="h">1文字ずつ練習する</h2><p class="sub">苦手な字だけを、大きなお手本と書き順つきで印刷できます。</p><ul class="kana">${[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめも'].map(kana(L)).join('')}${[...'や ゆ よらりるれろわ を ん'].map(kana(L)).join('')}</ul></div></section>`:''}
${g.k==='color'?`<section class="band" style="background:var(--cream)"><div class="w"><h2 class="h">好きな絵を選ぶ</h2><p class="sub">全部で${PICS.length}種類あります。</p>${CAT.map(c=>`<h3 style="font-size:21px;margin-bottom:12px">${c}</h3>${pics(L,up,PICS.filter(q=>q.g===c))}`).join('')}</div></section>`:''}
<section class="band" style="background:var(--cream)"><div class="w">${cols(g.x)}</div></section>${packCta(L,'ほかの遊びも、1週間分まとめて')}
<section class="band" style="background:var(--cream)"><div class="w"><h2 class="h" style="margin-bottom:22px">ほかのプリント</h2>${grid(L,up,GAMES.filter(x=>x!==g).slice(0).sort((a,b)=>((GAMES.indexOf(a)-i+14)%14)-((GAMES.indexOf(b)-i+14)%14)).slice(0,6))}</div></section></main>`})});
function kana(L){return ch=>{if(ch===' ')return'<li aria-hidden="true"></li>';const l=LETTERS.find(x=>x.c===ch);return`<li><a href="${L('hiragana/'+l.r+'/')}" aria-label="ひらがな「${ch}」のプリント">${ch}</a></li>`}}
/* letras */
const byName={};for(const[k,v]of Object.entries(IC))if(!/[ァ-ヶ]/.test(v.j))(byName[v.j[0]]??=[]).push([v.j,k]);
LETTERS.forEach((l,i)=>{const seen=new Set,ws=(byName[l.c]||[]).filter(([w])=>w.length<=6&&!seen.has(w)&&seen.add(w)).slice(0,2),s=E.letter(l.c,ws),u='hiragana/'+l.r+'/',pv=LETTERS[(i+45)%46],nx=LETTERS[(i+1)%46],n=ST[l.c].length;shot('h-'+l.r,E.sheet(s,{}));
 const like={さ:'きち',ち:'さら',き:'さ',ぬ:'めね',め:'ぬ',ね:'れわ',れ:'ねわ',わ:'ねれ',ら:'ちろ',ろ:'る',る:'ろ',は:'ほけ',ほ:'はま',ま:'ほも',い:'り',り:'い',た:'な',な:'た',こ:'に',に:'こ',あ:'お',お:'あ',う:'ら',つ:'し',し:'つ',も:'し',く:'へ',へ:'く',け:'は'}[l.c];
 page({u,t:`ひらがな「${l.c}」のプリント｜書き順つきなぞり書き 無料`,d:`ひらがな「${l.c}」を練習できる無料プリントです。書き順の番号がついた大きなお手本と、なぞり書きのますで練習できます。「${l.c}」のつく言葉も紹介。`,bg:BG[(i+1)%4],es:`Página de la letra «${l.c}» (${l.r}). Hay una igual para cada una de las 46 letras.`,bc:[['ひらがなプリント','hiragana/'],[`「${l.c}」`,u]],cfg:{page:'game',n:`ひらがな「${l.c}」`,file:'hiragana-'+l.r,seed:1,opts:[{c:l.c,w:ws}]},
 main:(L,up)=>`<main><div class="w game"><div><h1>ひらがな「${l.c}」</h1><p class="lead">「${l.c}」は${n}画です。${l.tip}</p>${ctl({})}</div><div class="paper" id="paper">${img(up,'h-'+l.r,`ひらがな「${l.c}」のなぞり書きプリント。書き順つき`,1000,1414,0)}</div></div>
<section class="band" style="background:var(--cream)"><div class="w">${cols([[/[をん]/.test(l.c)?`「${l.c}」を使う言葉`:l.c==='る'?'「る」のつく言葉':`「${l.c}」から始まる言葉`,l.w.map(w=>`「${w}」`).join('')+'。声に出して言ってから書くと、音と字が結びつきます。'],['書くときの順番','お手本の赤い数字は、書きはじめの場所と順番を表しています。まず指で大きくなぞり、次にうすい字をなぞり、最後のますは自分で書きます。'],...(like&&/^[ぁ-ん]+$/.test(like)?[['形が似ている字',`${[...like].filter(c=>ST[c]).map(c=>`<a href="${L('hiragana/'+LETTERS.find(x=>x.c===c).r+'/')}">「${c}」</a>`).join('')}と見くらべて、どこがちがうか話してみましょう。`]]:[])])}<p class="pn" style="margin:40px 0 0"><a href="${L('hiragana/'+pv.r+'/')}">← 「${pv.c}」</a><a href="${L('hiragana/')}">五十音の一覧</a><a href="${L('hiragana/'+nx.r+'/')}">「${nx.c}」 →</a></p></div></section>${packCta(L,'ひらがなも、かずも、迷路も')}</main>`})});
/* dibujos */
PICS.forEach((q,i)=>{const u='nurie/'+q.s+'/',dots=[4,5,6].filter(a=>E.NDOT[a][q.k]),s=E.MAKE.color(3,E.rng(1),0,q.k),same=PICS.filter(x=>x.g===q.g&&x!==q),rel=[...same.slice(same.findIndex(x=>PICS.indexOf(x)>i)>=0?same.findIndex(x=>PICS.indexOf(x)>i):0),...same].filter((x,j,a)=>a.indexOf(x)===j).slice(0,6);
 shot('n-'+q.s,E.sheet(s,{}));shot('p-'+q.s,[s.items[0]],[14,69,182,182]);
 const opts=[{l:'ぬりえ',k:'color',a:3,f:q.k},...dots.slice(0,2).map(a=>({l:`点つなぎ ${E.NDOT[a][q.k]}まで`,k:'dots',a,f:q.k}))].filter((o,j,a)=>a.findIndex(x=>x.l===o.l)===j);
 page({u,t:`${q.n}のぬりえ｜無料で印刷できるぬりえプリント`,d:`${q.n}のぬりえを無料で印刷できます。${dots.length?'同じ絵の点つなぎプリントもあります。':''}線がはっきりした、A4サイズのPDFです。登録はいりません。`,bg:BG[(i+2)%4],es:`Dibujo para colorear${dots.length?', también en versión de unir puntos':''}. Hay ${PICS.length} páginas como esta, una por dibujo.`,bc:[['ぬりえプリント','nurie/'],[q.n,u]],cfg:{page:'game',n:q.n+'のぬりえ',file:'nurie-'+q.s,seed:1,opts},
 main:(L,up)=>`<main><div class="w game"><div><h1>${q.n}のぬりえ</h1><p class="lead">${q.h}</p>${ctl({opts:opts.length>1?opts:null,ol:'遊び方'})}</div><div class="paper" id="paper">${img(up,'n-'+q.s,q.n+'のぬりえ',1000,1414,0)}</div></div>
<section class="band" style="background:var(--cream)"><div class="w"><h2 class="h" style="margin-bottom:20px">${q.g}のぬりえ</h2>${pics(L,up,rel)}${dots.length?`<p>「点つなぎ」を選ぶと、数字を順番につないで${q.n}を完成させるプリントに変わります。できあがったら、そのまま色をぬって遊べます。</p>`:''}<p><a href="${L('nurie/')}">ぬりえの一覧を見る</a></p></div></section>${packCta(L,'ほかの遊びも、1週間分まとめて')}</main>`})});
/* informativas */
for(const i of INFO)page({u:i.s+'/',t:i.t+'｜あそびプリント',d:i.d,bg:'mint',es:i.es,bc:[[i.h,i.s+'/']],main:(L)=>`<main style="background:var(--cream)"><div class="w art"><h1>${i.h}</h1>${PRE?i.b.replace(/href="\.\.\/(\w+)\/"/g,'href="../$1/index.html"'):i.b}</div></main>`});
put('assets/icon.svg',LOGO.replace('width="34" height="38" ','').replace('viewBox="0 0 36 40"','xmlns="http://www.w3.org/2000/svg" viewBox="-2 0 40 40"').replace(' aria-hidden="true"',''));
if(!PRE){
 const er=fs.readFileSync(path.join(OUT,'contact/index.html'),'utf8').replace(/(href|src)="\.\.\//g,'$1="/').replace(/<title>.*?<\/title>/,'<title>ページが見つかりません｜あそびプリント</title>').replace(/<link rel="canonical"[^>]*>/,'<meta name="robots" content="noindex">').replace(/<script type="application\/ld\+json">.*?<\/script>\n/,'').replace(/<nav class="w bc"[\s\S]*?<\/nav>/,'').replace(/<div class="w art">[\s\S]*?<\/div><\/main>/,'<div class="w art"><h1>ページが見つかりません</h1><p>ページが移動したか、アドレスがちがうようです。</p><p><a class="go" href="/">1週間パックを見る</a></p></div></main>');put('404.html',er);
 put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>`<url><loc>${URL_+p.u}</loc><lastmod>${DATE}</lastmod></url>`).join('\n')+'\n</urlset>\n');
 put('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${URL_}sitemap.xml\n`);
 put('.nojekyll','');
 // Verificación de Bing Webmaster Tools: no borrar o el sitio deja de estar verificado
 put('BingSiteAuth.xml','<?xml version="1.0"?>\n<users>\n\t<user>4E57BF7400A92C902F7F6CA9CE8FFF6E</user>\n</users>\n');
}
fs.writeFileSync('../shots.json',JSON.stringify(shots));console.log(OUT,pages.length,'páginas',shots.length,'imágenes');
