/* Interfaz de las páginas. El motor (engine.js) y los dibujos (icons.js) se cargan cuando hacen falta. */
{
const $=i=>document.getElementById(i),C=JSON.parse($('cfg').textContent),R=C.root;
const once=window.__once??={},load=u=>once[u]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete once[u];no(Error('carga'))};document.head.append(s)});
const engine=()=>Promise.all(['icons.js','engine.js'].map(f=>load(R+'assets/'+f+C.v)));
const pdfKit=()=>Promise.all([engine(),load(R+'assets/jspdf.js'+C.v),load(R+'assets/pdf-fonts.js'+C.v)]);
const press=(el,i)=>[...el.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
const dl=window.__dl??=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
const WAIT='PDFを作っています…',DONE='できました。A4の紙に、倍率100%で印刷してください。',BAD='保存できませんでした。もう一度お試しください。';
async function save(btn,make,file){
 const m=$('msg');if(btn.getAttribute('aria-busy')==='true')return;btn.setAttribute('aria-busy','true');m.textContent=WAIT;
 try{await pdfKit();await document.fonts.ready;await new Promise(r=>setTimeout(r,30));const blob=make().output('blob'),D=dl&&await Promise.race([dl,new Promise(r=>setTimeout(r,4000))]);
  if(D)await D.save({filename:file,data:blob});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}m.textContent=DONE}
 catch(e){m.textContent=BAD}btn.removeAttribute('aria-busy');
}
const dlg=$('dlg'),zoom=h=>{$('big').innerHTML=h;dlg.showModal()};
if(dlg){$('x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}

if(C.page==='pack'){
 let age=C.age,alt=[0,0,0,0,0],P,wk;const rot=['-1.5deg','1deg','-.6deg','1.2deg','-1deg'],top=[0,16,22,16,0],name=()=>$('name').value;
 const pg=i=>svg(sheet(P[i],{day:i+1,name:name()}),P[i].t);
 const draw=()=>{P=pack(age,wk,alt);$('days').innerHTML=P.map((s,i)=>`<li style="padding-top:${top[i]}px"><div class="pin" style="transform:rotate(${rot[i]})"><svg viewBox="0 0 18 40" aria-hidden="true"><path d="M2 2h6v36H4z" fill="#f0b45f"/><path d="M10 2h6l-2 36h-4z" fill="#dd9a3f"/><path d="M1 15h16v5H1z" fill="#8a7468"/></svg><button data-z="${i}" aria-label="${i+1}日目 ${s.t}。大きく見る">${pg(i)}</button></div><div class="cap">${i+1}日目　${s.t}<button class="re" data-r="${i}">別の問題</button></div></li>`).join('');if($('card'))$('card').innerHTML=svg(stamps(name()),'シールカード')};
 engine().then(()=>{wk=weekNo();draw();$('name').oninput=draw}).catch(()=>$('msg').textContent='読みこめませんでした。ページを開きなおしてください。');
 const ab=$('ages');if(ab)ab.onclick=async e=>{const b=e.target.closest('button');if(!b)return;await engine();age=+b.dataset.a;alt=[0,0,0,0,0];press(ab,age-3);$('msg').textContent='';draw()};
 $('days').onclick=e=>{const r=e.target.closest('[data-r]'),z=e.target.closest('[data-z]');if(r){const i=+r.dataset.r;alt[i]++;draw();document.querySelector(`[data-r="${i}"]`).focus({preventScroll:true})}else if(z)zoom(pg(+z.dataset.z))};
 $('dl').onclick=e=>save(e.currentTarget,()=>packPdf(age,wk,name(),alt,{ans:$('oa').checked,card:$('oc').checked}),`asobi-print-${age}sai.pdf`);
}
if(C.page==='game'){
 let o=0,n=1,seed=C.seed;const O=()=>C.opts[o],name=()=>$('name').value;
 const set=k=>{const q=O();return q.f?Array.from({length:k},(_,i)=>{const s=MAKE[q.k](q.a,rng(seed+i),0,q.f);s.k=q.k;return s}):q.c?[letter(q.c,q.w)]:many(q.k,q.a,k,seed)};
 const draw=async()=>{await engine();$('paper').innerHTML=svg(sheet(set(1)[0],{name:name()}),C.n)};
 if($('opts'))$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;o=+b.dataset.i;press($('opts'),o);$('msg').textContent='';draw()};
 if($('num'))$('num').onclick=e=>{const b=e.target.closest('button');if(!b)return;n=+b.dataset.n;press($('num'),[...$('num').children].indexOf(b))};
 if($('re'))$('re').onclick=()=>{seed=Math.floor(Math.random()*99991);$('msg').textContent='';draw()};
 $('name').oninput=draw;
 $('dl').onclick=e=>save(e.currentTarget,()=>manyPdf(set(n),O().l||'',name(),$('oa')?$('oa').checked:false),`asobi-print-${C.file}.pdf`);
 if(C.draw)draw();
 (window.requestIdleCallback||setTimeout)(()=>engine().catch(()=>{}));
}
}
