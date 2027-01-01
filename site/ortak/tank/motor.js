/* Tank oyunlarının ortak motoru: öğren → sınav → final → garaj → arena.
   Oyun klasöründeki sorular.js bundan SONRA yüklenir; BOL, CARDS, Q ve AYAR değişkenlerini tanımlar, en sonda basla() çağırır.
   sorular.js aynı adlı bir işlev yazarsa buradaki işlevin yerine geçer (örnek: kelime-tanklari).
   AYAR: { kayit, final, dil, hiz, kaynak, bittiMetni, sinavMetni, finalMetni, finalKurali, durum(), finalListesi() } */
let S,GROUPS,SK=[],NQ=0,FINAL_N=0,LS;const QID={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TRM={'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'};
const fold=s=>String(s).toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>TRM[c]).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const defaults=()=>({bricks:0,earned:0,correct:0,wrong:0,learned:[false,false,false,false],need:{},testDone:false,finalPassed:false,finalBest:0,builds:{},wins:0,losses:0});
function load(){try{const r=JSON.parse(localStorage.getItem(AYAR.kayit));if(r&&typeof r==='object')return Object.assign(defaults(),r)}catch(e){}return defaults()}
const initNeed=()=>SK.forEach(k=>{if(typeof S.need[k]!=='number')S.need[k]=1});
function save(){try{localStorage.setItem(AYAR.kayit,JSON.stringify(S))}catch(e){}}
const allLearned=()=>S.learned.every(Boolean);
const mastered=()=>SK.filter(k=>S.need[k]===0).length;
const canSpeak=typeof window.speechSynthesis!=='undefined';
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang=AYAR.dil||'tr-TR';u.rate=AYAR.hiz||.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/[★▲●▬■♥→]/g,' ')};
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/* ---------- üst bar / adımlar ---------- */
let view='learn';
function updateTop(){
  document.getElementById('bankN').textContent=S.bricks;
  document.getElementById('bankS').textContent='LEGO parçası · toplam '+S.earned;
  const built=TANKS.filter(t=>isBuilt(t)).length,td=S.testDone||S.finalPassed;
  const items=[
    {id:'learn',n:'1',t:'Öğren',s:S.learned.filter(Boolean).length+'/4 bölüm',lock:false,done:allLearned()},
    {id:'test',n:'2',t:'Sınav',s:td?NQ+'/'+NQ:mastered()+'/'+NQ+' soru',lock:!allLearned(),done:td},
    {id:'final',n:'3',t:'Final',s:S.finalPassed?FINAL_N+'/'+FINAL_N+' geçti':FINAL_N+' soru · %100',lock:!td,done:S.finalPassed},
    {id:'garage',n:'4',t:'Garaj',s:built+'/'+TANKS.length+' tank',lock:!S.finalPassed,done:false},
    {id:'arena',n:'5',t:'Arena',s:S.wins+' galibiyet',lock:!S.finalPassed,done:false}];
  document.getElementById('steps').innerHTML=items.map(x=>`<button type="button" class="step ${x.id===view?'on':''} ${x.lock?'locked':''} ${x.done&&x.id!==view?'done':''}" data-v="${x.id}"><span class="n">${x.lock?LOCK:x.n}</span><span><span class="t">${x.t}</span><span class="s">${x.s}</span></span></button>`).join('');
  document.querySelectorAll('.step').forEach(b=>b.onclick=()=>setView(b.dataset.v));
}
function popBrick(){const b=document.getElementById('bank');const p=document.createElement('span');p.className='pop';p.textContent='+1';b.appendChild(p);setTimeout(()=>p.remove(),950)}
function grade(ok){if(ok){S.bricks++;S.earned++;S.correct++;popBrick()}else S.wrong++;save();updateTop()}
function setView(v){stopBattle();activeQ=null;view=v;updateTop();render();window.scrollTo({top:0,behavior:'instant'})}
function render(){({learn:renderLearn,test:renderTest,final:renderFinal,garage:renderGarage,arena:renderArena})[view]()}
const main=document.getElementById('main');
function lockPanel(title,items,btn){
  main.innerHTML=`<div class="lock"><h2>${title}</h2><p class="lead muted">Bu bölüm kilitli. Önce şu adımları tamamla:</p><ul class="checklist">${items.map(([ok,t])=>`<li class="${ok?'y':''}">${t}</li>`).join('')}</ul>${btn?`<button class="btn primary" id="lockGo" type="button">${btn[0]}</button>`:''}</div>`;
  if(btn)document.getElementById('lockGo').onclick=()=>setView(btn[1]);
}
function req(){const td=S.testDone||S.finalPassed;return [[allLearned(),'Öğren: 4 bölümün bilgi kartlarını çalış ve kontrol sorularını bitir ('+S.learned.filter(Boolean).length+'/4)'],[td,'Sınav: '+NQ+' sorunun hepsini doğru cevapla ('+(td?NQ:mastered())+'/'+NQ+')'],[S.finalPassed,'Final: '+FINAL_N+' sorudan '+FINAL_N+' doğru (%100)']]}

/* ---------- soru bileşeni ---------- */
let activeQ=null;
function srcTag(q){return q.src==='E'?`<span class="src e">${esc(AYAR.kaynak)}</span>`:q.src==='X'?`<span class="src x">Ek soru · ${esc(BOL[q.b].k)}</span>`:`<span class="src x">Kontrol · ${esc(BOL[q.b].t)}</span>`}
function prepQ(q){
  if(q.kind!=='mc'||q.fixed)return {...q};
  const ord=shuffle(q.o.map((_,k)=>k));return {...q,o:ord.map(k=>q.o[k]),a:ord.indexOf(q.a)};
}
function askQuestion(host,q0,cb,meta){
  const q=prepQ(q0),mc=q.kind==='mc';
  const ansText=mc?q.o[q.a]:q.ans;
  host.innerHTML=`<div class="q"><div class="q-head"><span class="q-kind">${esc(q.sec||BOL[q.b].t)}</span><span class="q-meta">${srcTag(q)}${meta?' · '+meta:''}</span></div>
  ${q.ctx?`<div class="ctx"><span class="lbl" style="margin:0 0 4px">Metin</span><p>${esc(q.ctx)}</p></div>`:''}
  ${q.fig?`<div class="fig">${q.fig}</div>`:''}
  <div class="q-main"><div class="q-prompt"><p class="big">${q.p}</p>${q.hint?`<p class="hint">${q.hint}</p>`:q.kind==='write'?'<p class="hint">Cevabı yaz. Büyük/küçük harf ve Türkçe karakterler (ç, ş, ı…) sorun değil.</p>':''}</div>
  ${mc?`<div class="opts ${q.o.length===2?'two':q.o.length===3?'three':''}">${q.o.map((o,k)=>`<button type="button" class="opt" data-k="${k}"><span class="key">${k+1}</span><span>${esc(o)}</span></button>`).join('')}</div>`
  :`<form class="write" id="wform" autocomplete="off"><input id="wr" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Cevabını yaz" aria-label="Cevap"><button class="btn primary" type="submit">Kontrol et</button></form>`}
  </div><div class="fb" id="fb" hidden></div></div>`;
  let answered=false;
  function finish(ok,given){
    if(answered)return;answered=true;grade(ok);
    if(mc)host.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const k=+b.dataset.k;if(k===q.a)b.classList.add('ok');else if(k===given)b.classList.add('no')});
    else{const inp=host.querySelector('#wr');inp.disabled=true;inp.classList.add(ok?'ok':'no');host.querySelector('#wform button').disabled=true}
    const fb=host.querySelector('#fb');fb.hidden=false;fb.className='fb '+(ok?'is-ok':'is-no');
    fb.innerHTML=`<div class="fb-top"><strong>${ok?'Doğru! +1 LEGO parçası':'Yanlış, bu soru tekrar gelecek.'}</strong>${ok?'':`<span>Doğru cevap: <b>${esc(ansText)}</b></span>`}${!ok&&!mc&&given?`<span class="given">Senin yazdığın: ${esc(given)}</span>`:''}</div>${q.exp?`<div class="mini"><p>${q.exp}</p></div>`:''}<div class="fb-act"><button class="btn primary" id="cont" type="button">Devam <kbd>Enter</kbd></button></div>`;
    const c=host.querySelector('#cont');c.onclick=()=>{activeQ=null;cb(ok)};c.focus({preventScroll:true});
  }
  if(mc)host.querySelectorAll('.opt').forEach(b=>b.onclick=()=>finish(+b.dataset.k===q.a,+b.dataset.k));
  else{const acc=new Set(q.acc.map(fold));host.querySelector('#wform').onsubmit=e=>{e.preventDefault();const v=host.querySelector('#wr').value;if(!v.trim())return;finish(acc.has(fold(v)),v.trim())};setTimeout(()=>{const i=host.querySelector('#wr');if(i&&!i.disabled)i.focus({preventScroll:true})},40)}
  activeQ={key(e){if(answered){if(e.key==='Enter'){e.preventDefault();host.querySelector('#cont')?.click()}return}if(mc&&/^[1-9]$/.test(e.key)){const k=+e.key-1;if(k<q.o.length)finish(k===q.a,k)}}};
}
const cardQ=i=>({kind:'mc',b:CARDS[i].b,src:'K',sec:CARDS[i].h,...CARDS[i].q,exp:CARDS[i].body});

/* ---------- 1. Öğren ---------- */
function renderLearn(){
  const g=LS.g,G=GROUPS[g],n=G.length;
  const chips=`<div class="chips">${BOL.map((b,k)=>`<button type="button" class="chip ${k===g?'on':''} ${S.learned[k]?'done':''}" data-g="${k}"><b>Bölüm ${k+1}</b><span>${esc(b.t)}</span></button>`).join('')}</div>`;
  if(LS.mode==='cards'){
    const i=G[LS.idx],c=CARDS[i],last=LS.idx===n-1;
    main.innerHTML=`<div class="sec-h"><h2>Öğren · Bölüm ${g+1}</h2><span class="tag">${esc(BOL[g].k)} · Kart ${LS.idx+1} / ${n}</span></div>${chips}
    <p class="kaz"><b>${esc(BOL[g].k)}</b> ${esc(BOL[g].s)}</p>
    <article class="kcard"><div class="kno" aria-hidden="true"><span>${LS.idx+1}</span><small>/ ${n}</small></div>
    <div class="kbody"><h3 class="ktitle">${esc(c.h)}</h3><div class="ktext">${c.body}</div>${c.fig?`<div class="fig">${c.fig}</div>`:''}
    <div class="ex"><div class="lbl" style="margin-top:0">Örnek</div><p>${c.ex}</p></div>
    ${canSpeak?`<button type="button" class="listen" id="sk">${SPK} Kartı dinle</button>`:''}</div></article>
    <div class="navrow"><button class="btn" id="prev" type="button" ${LS.idx===0?'disabled':''}>Geri</button>
    <div class="dots">${G.map((_,k)=>`<i class="${k===LS.idx?'on':LS.seen.has(k)?'seen':''}"></i>`).join('')}</div>
    <button class="btn primary" id="next" type="button">${last?'Kontrol sorularına geç':'İleri'} <kbd>→</kbd></button></div>`;
    if(canSpeak)document.getElementById('sk').onclick=()=>speak(c.h+'. '+plain(c.body)+' Örnek: '+plain(c.ex));
    document.getElementById('prev').onclick=()=>{LS.idx--;renderLearn()};
    document.getElementById('next').onclick=()=>{if(last){LS.mode='check';LS.queue=shuffle(G)}else{LS.idx++;LS.seen.add(LS.idx)}renderLearn()};
    activeQ={key(e){if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();document.getElementById('next').click()}else if(e.key==='ArrowLeft'&&LS.idx>0){LS.idx--;renderLearn()}}};
  }else if(LS.mode==='check'){
    main.innerHTML=`<div class="sec-h"><h2>Kontrol · Bölüm ${g+1}</h2><span class="tag">Kalan: ${LS.queue.length} · yanlışlar sona eklenir</span></div>${chips}<div id="qh"></div>`;
    askQuestion(document.getElementById('qh'),cardQ(LS.queue[0]),ok=>{const c=LS.queue.shift();if(!ok)LS.queue.push(c);if(!LS.queue.length){S.learned[g]=true;save();updateTop();LS.mode='done'}renderLearn()});
  }else{
    const nx=S.learned.indexOf(false);
    main.innerHTML=`<div class="sec-h"><h2>Bölüm ${g+1} tamam</h2></div>${chips}<p class="big-msg celebrate">${esc(BOL[g].t)}: kontrol bitti.</p>
    <p class="lead">${nx>=0?'Sıradaki bölüme geç. Dört bölüm bitince Sınav açılır.':'Dört bölüm bitti. Şimdi Sınav: '+NQ+' soru'+(AYAR.sinavMetni||'')+'. Hepsi doğru olmadan Final açılmaz.'}</p>
    <div class="row">${nx>=0?`<button class="btn primary" id="go" type="button">Bölüm ${nx+1}'e geç</button>`:`<button class="btn primary" id="go" type="button">Sınava başla</button>`}<button class="btn" id="again" type="button">Bu bölümün kartlarına tekrar bak</button></div>`;
    document.getElementById('go').onclick=()=>{if(nx>=0){LS={g:nx,mode:'cards',idx:0,seen:new Set([0]),queue:[]};renderLearn()}else setView('test')};
    document.getElementById('again').onclick=()=>{LS={g,mode:'cards',idx:0,seen:new Set([0]),queue:[]};renderLearn()};
  }
  main.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{LS={g:+b.dataset.g,mode:'cards',idx:0,seen:new Set([0]),queue:[]};renderLearn()});
}

/* ---------- 2. Sınav ---------- */
let recent=[];
function nextKey(){
  const open=Q.filter(q=>S.need[q.id]>0).map(q=>q.id);if(!open.length)return null;
  let c=open.filter(k=>!recent.includes(k));if(!c.length)c=open.filter(k=>k!==recent[recent.length-1]);if(!c.length)c=open;
  return pick(c);
}
function renderTest(){
  if(!allLearned())return lockPanel('Sınav',req().slice(0,1),['Öğren bölümüne git','learn']);
  if(S.finalPassed)return renderPractice();
  if(S.testDone){
    main.innerHTML=`<div class="lock"><p class="big-msg celebrate">${NQ} / ${NQ} doğru.</p><p class="lead">Sınavın tüm sorularını doğru cevapladın. Şimdi Final: ${FINAL_N} soru (${AYAR.bittiMetni||'her bölümden 5 soru, karışık'}). Garaj ve Arena yalnızca ${FINAL_N}/${FINAL_N} ile açılır.</p><button class="btn primary" id="go" type="button">Final'e geç</button></div>`;
    document.getElementById('go').onclick=()=>setView('final');return;
  }
  const k=nextKey(),q=QID[k],m=mastered(),retry=Q.filter(x=>S.need[x.id]===2).length;
  main.innerHTML=`<div class="sec-h"><h2>Sınav</h2><span class="tag">${m} / ${NQ} tamam${retry?' · '+retry+' soru tekrar bekliyor':''}</span></div>
  <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${NQ}" aria-valuenow="${m}"><i style="width:${m/NQ*100}%"></i></div>
  <div id="qh"></div>
  <details><summary class="muted" style="cursor:pointer">Bölüm durumu</summary>
  <div class="legend" style="margin:10px 0"><span><i style="background:var(--ok)"></i>doğru</span><span><i style="background:var(--line)"></i>sırada</span><span><i style="background:var(--bad)"></i>yanlış yapıldı, 2 kez doğru gerek</span></div>
  <div class="bstat">${AYAR.durum().map(([t,f])=>{const L=Q.filter(f);return `<div class="mcell"><span>${esc(t)} <em>${L.filter(x=>S.need[x.id]===0).length}/${L.length}</em></span><div class="segs" style="grid-template-columns:repeat(${L.length},1fr)">${L.map(x=>`<i class="${S.need[x.id]===0?'d':S.need[x.id]===2?'r':''}"></i>`).join('')}</div></div>`}).join('')}</div></details>`;
  askQuestion(document.getElementById('qh'),q,ok=>{
    S.need[k]=ok?Math.max(0,S.need[k]-1):2;recent.push(k);if(recent.length>8)recent.shift();
    if(Q.every(x=>S.need[x.id]===0))S.testDone=true;save();updateTop();renderTest();
  },S.need[k]===2?'Tekrar sorusu · 2 kez doğru gerek':'');
}
function renderPractice(){
  const all=[...Q,...CARDS.map((_,i)=>cardQ(i))],q=pick(all);
  main.innerHTML=`<div class="sec-h"><h2>Tekrar turu</h2><span class="tag">Her doğru cevap +1 LEGO parçası</span></div><p class="lead muted">Final'i geçtin. Burada rastgele sorularla tekrar yapıp garaj için parça biriktirebilirsin.</p><div id="qh"></div>`;
  askQuestion(document.getElementById('qh'),q,()=>renderPractice());
}

/* ---------- 3. Final ---------- */
let FS={run:false,list:[],pos:0,wrong:[],done:false};
const finalList=()=>shuffle(AYAR.finalListesi?AYAR.finalListesi():BOL.flatMap((_,b)=>shuffle(Q.filter(q=>q.b===b)).slice(0,5)).map(q=>q.id));
function renderFinal(){
  if(!(S.testDone||S.finalPassed||FS.done))return lockPanel('Final',req().slice(0,2),[allLearned()?'Sınava git':'Öğren bölümüne git',allLearned()?'test':'learn']);
  const N=FS.list.length||FINAL_N;
  if(FS.run){
    const k=FS.list[FS.pos];
    main.innerHTML=`<div class="sec-h"><h2>Final</h2><span class="tag">Soru ${FS.pos+1} / ${N} · yanlış: ${FS.wrong.length}</span></div><div class="prog"><i style="width:${FS.pos/N*100}%"></i></div><div id="qh"></div>`;
    askQuestion(document.getElementById('qh'),QID[k],ok=>{if(!ok)FS.wrong.push(k);FS.pos++;if(FS.pos>=N){FS.run=false;FS.done=true;finishFinal()}renderFinal()});
    return;
  }
  if(FS.done){
    const score=N-FS.wrong.length;
    if(!FS.wrong.length){
      main.innerHTML=`<div class="lock"><p class="big-msg celebrate">${N} / ${N}. Konuları %100 öğrendin.</p><p class="lead">Garaj ve Arena açıldı. Kazandığın ${S.bricks} LEGO parçasıyla ilk tankını kur.</p><button class="btn primary" id="go" type="button">Garaja git</button></div>`;
      document.getElementById('go').onclick=()=>setView('garage');
    }else{
      main.innerHTML=`<div class="lock"><p class="big-msg">${score} / ${N}</p><p class="lead">%100 olmadan garaj açılmaz. Yanlış yaptığın ${FS.wrong.length} soru Sınav'a geri döndü: her birini 2 kez doğru cevaplaman gerekiyor. Sonra Final'i yeniden çöz.</p>
      <div class="wlist">${FS.wrong.map(k=>{const q=QID[k];return `<div class="mini"><span class="tag">${esc(q.sec)}</span><p><b>${q.p}</b></p><p>Doğru cevap: <b>${esc(q.kind==='mc'?q.o[q.a]:q.ans||q.ref)}</b></p></div>`}).join('')}</div><button class="btn primary" id="go" type="button">Sınava dön</button></div>`;
      document.getElementById('go').onclick=()=>{FS.done=false;setView('test')};
    }
    return;
  }
  main.innerHTML=`<div class="lock"><h2>Final</h2>
  <p class="lead">${S.finalPassed?'Final\'i geçtin. İstersen tekrar çözebilirsin; sonuç kilitleri değiştirmez, doğrular yine parça kazandırır.':`${AYAR.finalMetni||`${FINAL_N} soru: ${NQ} soruluk bankadan <b>her bölümden 5 soru</b>, rastgele seçilir.`} Garaj ve Arena yalnızca <b>${FINAL_N} / ${FINAL_N}</b> ile açılır.`}</p>
  <ul class="checklist"><li>Sorular karışık sırayla gelir.</li><li>${AYAR.finalKurali||'Yazılı sorularda büyük/küçük harf ve Türkçe karakter farkı sorun değil.'}</li></ul>
  <button class="btn primary" id="go" type="button">Final'i başlat</button></div>`;
  document.getElementById('go').onclick=()=>{FS={run:true,list:finalList(),pos:0,wrong:[],done:false};renderFinal()};
}
function finishFinal(){
  const N=FS.list.length;
  if(S.finalPassed)return;
  if(!FS.wrong.length){S.finalPassed=true;S.finalBest=N}
  else{FS.wrong.forEach(k=>S.need[k]=2);S.testDone=false;S.finalBest=Math.max(S.finalBest,N-FS.wrong.length)}
  save();updateTop();
}

/* ---------- tanks ---------- */
const TANKS=[
{id:'sherman',name:'M4 Sherman',country:'ABD',year:'1942',era:'ww2',gun:'75 mm',mm:75,kmh:40,t:30,c:'#6c7a3a',L:10,slope:1,tx:3,tw:4,g:4,wheels:5,cupola:1,antenna:1,info:'2. Dünya Savaşı\'nda en çok üretilen Amerikan tankı.'},
{id:'t34',name:'T-34/76',country:'SSCB',year:'1940',era:'ww2',gun:'76,2 mm',mm:76,kmh:53,t:26.5,c:'#55703f',L:10,slope:1,tx:4,tw:4,g:4,wheels:5,info:'Eğimli zırhıyla tank tasarımını değiştiren Sovyet tankı.'},
{id:'pz4',name:'Panzer IV Ausf. H',country:'Almanya',year:'1943',era:'ww2',gun:'75 mm L/48',mm:75,kmh:38,t:25,c:'#6e7471',L:10,tx:3,tw:4,g:5,wheels:6,cupola:1,skirt:1,info:'Savaş boyunca üretilen Alman tankı. H modelinde yanlarda zırh etekleri var.'},
{id:'tiger',name:'Tiger I',country:'Almanya',year:'1942',era:'ww2',gun:'88 mm',mm:88,kmh:45,t:57,c:'#b29a5e',L:11,box:1,tx:3,tw:5,g:6,muzzle:1,wheels:6,cupola:1,info:'Kalın zırhı ve 88 mm topuyla ünlü ağır Alman tankı.'},
{id:'m48',name:'M48 Patton',country:'ABD',year:'1953',era:'cold',gun:'90 mm',mm:90,kmh:48,t:45,c:'#5e6838',L:11,slope:1,tx:3,tw:5,g:6,wheels:6,cupola:1,dome:1,info:'Soğuk Savaş\'ın Amerikan tankı. Türk Kara Kuvvetleri de uzun yıllar kullandı.'},
{id:'t55',name:'T-55',country:'SSCB',year:'1958',era:'cold',gun:'100 mm',mm:100,kmh:50,t:36,c:'#5a7048',L:11,slope:1,tx:4,tw:4,g:6,wheels:5,dome:1,info:'Tarihte en çok üretilen tank ailelerinden biri.'},
{id:'leo1',name:'Leopard 1',country:'Batı Almanya',year:'1965',era:'cold',gun:'105 mm',mm:105,kmh:65,t:40,c:'#4d5c3d',L:12,slope:1,tx:4,tw:5,g:7,wheels:7,skirt:1,cupola:1,info:'Batı Almanya\'nın savaş sonrası ilk ana muharebe tankı. Hızı öne çıkar.'},
{id:'m1',name:'M1 Abrams',country:'ABD',year:'1980',era:'modern',gun:'105 mm',mm:105,kmh:72,t:54,c:'#c3ad7c',L:12,slope:1,tx:3,tw:6,g:7,wheels:7,skirt:1,wedge:1,cupola:1,info:'Gaz türbini motorlu Amerikan ana muharebe tankı.'},
{id:'leo2',name:'Leopard 2A4',country:'Batı Almanya',year:'1985',era:'modern',gun:'120 mm',mm:120,kmh:68,t:55,c:'#3f4e3a',L:12,slope:1,tx:3,tw:6,g:7,wheels:7,skirt:1,cupola:1,info:'Türkiye\'nin de kullandığı Alman ana muharebe tankı.'},
{id:'altay',name:'Altay',country:'Türkiye',year:'2020\'ler',era:'modern',gun:'120 mm',mm:120,kmh:65,t:65,c:'#5d6b45',L:13,slope:1,tx:4,tw:6,g:8,wheels:7,skirt:1,wedge:1,cupola:1,antenna:1,info:'Türkiye\'nin yerli ana muharebe tankı.'}];
const ERA={ww2:'2. Dünya Savaşı',cold:'Soğuk Savaş',modern:'Modern'};
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function chunk(B,x0,x1,y,h,c,type,part,st){let x=x0;while(x1-x>1e-6){const r=x1-x;const w=r===4?2:r>=3?3:r;B.push({type,x,y,w,h,c,part,st});x+=w}}
function buildLayout(t){
  const B=[],L=t.L,tr='#2f3235',wh='#55595d',c=t.c,dk=shade(c,-.25);
  chunk(B,0,L,0,1,tr,'brick','Palet',true);
  for(let k=0;k<t.wheels;k++){const cx=.5+k*(L-1)/(t.wheels-1);B.push({type:'round',x:cx-.5,y:1,w:1,h:1,c:wh,part:'Tekerlek'})}
  if(t.skirt)chunk(B,1,L-1,1.35,.65,shade(c,-.1),'plate','Etek zırhı');
  chunk(B,0,L,2,1,c,'brick','Gövde',true);
  if(t.box)chunk(B,0,L,3,1,c,'brick','Üst gövde',true);
  else if(t.slope){chunk(B,0,L-2,3,1,c,'brick','Üst gövde',true);B.push({type:'slope',x:L-2,y:3,w:2,h:1,c,part:'Eğimli ön zırh'})}
  else chunk(B,0,L-1,3,1,c,'brick','Üst gövde',true);
  chunk(B,t.tx,t.tx+t.tw,4,1,shade(c,.06),'brick','Kule',true);
  if(t.wedge){chunk(B,t.tx,t.tx+t.tw-2,5,1,shade(c,.06),'brick','Kule üstü',true);B.push({type:'slope',x:t.tx+t.tw-2,y:5,w:2,h:1,c:shade(c,.06),part:'Ok başı kule zırhı'})}
  else if(t.dome)chunk(B,t.tx+1,t.tx+t.tw-1,5,1,shade(c,.06),'brick','Kule kubbesi',true);
  else if(t.box)chunk(B,t.tx,t.tx+t.tw,5,1,shade(c,.06),'brick','Kule üstü',true);
  else chunk(B,t.tx,t.tx+t.tw-1,5,1,shade(c,.06),'brick','Kule üstü',true);
  const gx=t.tx+t.tw;B.push({type:'brick',x:gx,y:4.1,w:.8,h:.8,c:dk,part:'Top kalkanı',st:false});
  let x=gx+.8;const end=gx+.8+t.g;while(end-x>1e-6){const w=Math.min(3,end-x);B.push({type:'bar',x,y:4.33,w,h:.34,c:'#3a3d3f',part:'Namlu'});x+=w}
  if(t.muzzle)B.push({type:'bar',x:end,y:4.2,w:.6,h:.6,c:'#2b2d2f',part:'Namlu freni'});
  if(t.cupola)B.push({type:'brick',x:t.tx+(t.dome?1.2:.5),y:6,w:1,h:.6,c:dk,part:'Komutan kubbesi',st:true});
  if(t.antenna)B.push({type:'bar',x:t.tx+.15,y:6,w:.1,h:2.1,c:'#2b2d2f',part:'Anten'});
  return B;
}
const LAY={};TANKS.forEach(t=>LAY[t.id]=buildLayout(t));
const placed=t=>Math.min(S.builds[t.id]||0,LAY[t.id].length);
const isBuilt=t=>placed(t)>=LAY[t.id].length;
const stats=t=>({hp:Math.round(70+t.t*1.1),dmg:Math.round(t.mm*.22),spd:Math.round(50+t.kmh*1.3),rel:+(.8+t.mm/200).toFixed(2)});
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function prep(cv){const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,w:r.width,h:r.height}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawBrick(c,b,X,Y,w,h,s,mode){
  if(mode==='ghost'){c.save();c.setLineDash([3,3]);c.strokeStyle=css('--muted');c.globalAlpha=.55;c.lineWidth=1;
    if(b.type==='round'){c.beginPath();c.arc(X+w/2,Y+h/2,h/2*.92,0,7);c.stroke()}
    else if(b.type==='slope'){c.beginPath();c.moveTo(X,Y+h);c.lineTo(X+w,Y+h);c.lineTo(X,Y);c.closePath();c.stroke()}
    else c.strokeRect(X+.5,Y+.5,w-1,h-1);c.restore();return}
  const edge=shade(b.c,-.35);c.lineWidth=1;c.strokeStyle=edge;
  if(b.type==='round'){c.fillStyle=b.c;c.beginPath();c.arc(X+w/2,Y+h/2,h/2*.92,0,7);c.fill();c.stroke();c.fillStyle=shade(b.c,.25);c.beginPath();c.arc(X+w/2,Y+h/2,h*.2,0,7);c.fill();return}
  if(b.type==='slope'){c.fillStyle=b.c;c.beginPath();c.moveTo(X,Y+h);c.lineTo(X+w,Y+h);c.lineTo(X,Y);c.closePath();c.fill();c.stroke();c.strokeStyle=shade(b.c,.25);c.beginPath();c.moveTo(X+2,Y+3);c.lineTo(X+w-4,Y+h-2);c.stroke();return}
  if(b.type==='bar'){c.fillStyle=b.c;rr(c,X,Y,w,h,Math.min(h,w)/2.5);c.fill();c.stroke();return}
  if(b.st){c.fillStyle=shade(b.c,.12);for(let k=0;k<Math.max(1,Math.floor(b.w+1e-6));k++){const sx=X+(k+.22)*s,sw=.56*s,sh=.2*s;c.fillRect(sx,Y-sh,sw,sh);c.strokeRect(sx+.5,Y-sh+.5,sw-1,sh)}}
  c.fillStyle=b.c;c.fillRect(X,Y,w,h);c.fillStyle=shade(b.c,.18);c.fillRect(X,Y,w,Math.max(1.5,h*.12));c.fillStyle=shade(b.c,-.18);c.fillRect(X,Y+h-Math.max(1.5,h*.14),w,Math.max(1.5,h*.14));c.strokeRect(X+.5,Y+.5,w-1,h-1);
}
function drawTank(cv,t,n,opt={}){
  const {c,w,h}=prep(cv),B=LAY[t.id];c.clearRect(0,0,w,h);
  const Wu=Math.max(...B.map(b=>b.x+b.w)),Hu=8.3,s=Math.min((w-12)/Wu,(h-8)/Hu),ox=(w-Wu*s)/2,gy=h-4-(h-8-Hu*s)/2;
  const P=b=>[ox+b.x*s,gy-(b.y+b.h)*s,b.w*s,b.h*s];
  if(opt.ghost)B.forEach((b,k)=>{if(k>=n){const [X,Y,bw,bh]=P(b);drawBrick(c,b,X,Y,bw,bh,s,'ghost')}});
  B.forEach((b,k)=>{if(k<n){let [X,Y,bw,bh]=P(b);if(opt.drop&&opt.drop.k===k)Y-=(1-opt.drop.p)**2*3.5*s;drawBrick(c,b,X,Y,bw,bh,s,'solid')}});
  if(opt.next&&n<B.length){const [X,Y,bw,bh]=P(B[n]);c.save();c.strokeStyle=css('--red');c.lineWidth=2.5;c.setLineDash([]);c.globalAlpha=.9;c.strokeRect(X-2,Y-2,bw+4,bh+4);c.restore()}
}

/* ---------- 4. Garage ---------- */
let GS={sel:'sherman',busy:false,msg:''};
function renderGarage(){
  if(!S.finalPassed)return lockPanel('Garaj',req(),[!allLearned()?'Öğren bölümüne git':!(S.testDone)?'Sınava git':'Final\'e git',!allLearned()?'learn':!S.testDone?'test':'final']);
  const t=TANKS.find(x=>x.id===GS.sel),B=LAY[t.id],n=placed(t),st=stats(t),built=n>=B.length;
  let lastEra='';
  const list=TANKS.map(x=>{const e=x.era!==lastEra?`<div class="era">${ERA[x.era]}</div>`:'';lastEra=x.era;const p=placed(x),L=LAY[x.id].length;return e+`<button type="button" class="tcard ${x.id===GS.sel?'on':''} ${p>=L?'built':''}" data-t="${x.id}"><canvas data-th="${x.id}"></canvas><b>${esc(x.name)}</b><small>${p>=L?'Tamamlandı':p+' / '+L+' parça'}</small></button>`}).join('');
  main.innerHTML=`<div class="sec-h"><h2>Garaj</h2><span class="tag">Her parça 1 LEGO parçası · elinde ${S.bricks}</span></div>
  <div class="garage"><div class="tlist">${list}</div>
  <div class="bench"><div class="stage"><div class="stepline"><span>${built?'Tank tamamlandı':'Adım '+(n+1)+' / '+B.length+' · '+B[n].part}</span><span>${n} / ${B.length}</span></div><canvas id="big" aria-label="${esc(t.name)} yapım alanı"></canvas>
  <div class="row">${built?`<button class="btn primary" id="toArena" type="button">Arenaya götür</button>`:`<button class="btn primary" id="one" type="button" ${S.bricks<1?'disabled':''}>Parçayı tak</button><button class="btn" id="all" type="button" ${S.bricks<1?'disabled':''}>Elimdekilerin hepsini tak</button>`}</div>
  <p class="note" id="gmsg">${GS.msg||(built?'':S.bricks<1?'Parçan kalmadı. Sınav sekmesindeki tekrar turunda her doğru cevap 1 parça kazandırır.':'Kesikli çizgiler tankın planı. Kırmızı çerçeve sıradaki parçanın yeri.')}</p></div>
  <div><h3 style="font-size:22px">${esc(t.name)}</h3><p class="muted" style="margin:4px 0 10px">${esc(t.info)}</p>
  <dl class="facts"><dt>Ülke</dt><dd>${t.country}</dd><dt>Hizmete giriş</dt><dd>${t.year}</dd><dt>Ana top</dt><dd>${t.gun}</dd><dt>Azami hız</dt><dd>~${t.kmh} km/sa</dd><dt>Ağırlık</dt><dd>~${String(t.t).replace('.',',')} ton</dd><dt>Dönem</dt><dd>${ERA[t.era]}</dd></dl>
  <p class="note" style="margin:6px 0 12px">Değerler yaklaşık; modele ve kaynağa göre değişir.</p>
  <div class="lbl">Arena gücü</div><div class="bars">${[['Dayanıklılık',st.hp,145],['Ateş gücü',st.dmg,27],['Hız',st.spd,150],['Atış hızı',+(1/st.rel).toFixed(2),1]].map(([k,v,m])=>`<div class="bar"><span>${k}</span><i><b style="width:${Math.min(100,v/m*100)}%"></b></i><span>${k==='Atış hızı'?st.rel+'s':v}</span></div>`).join('')}</div></div></div></div>`;
  main.querySelectorAll('.tcard').forEach(b=>b.onclick=()=>{if(GS.busy)return;GS.sel=b.dataset.t;GS.msg='';renderGarage()});
  main.querySelectorAll('canvas[data-th]').forEach(cv=>{const x=TANKS.find(y=>y.id===cv.dataset.th);drawTank(cv,x,placed(x),{ghost:true})});
  const big=document.getElementById('big');drawTank(big,t,n,{ghost:true,next:true});
  if(built)document.getElementById('toArena').onclick=()=>{AS.my=t.id;setView('arena')};
  else{document.getElementById('one').onclick=()=>placeBricks(1);document.getElementById('all').onclick=()=>placeBricks(Infinity)}
}
function placeBricks(max){
  if(GS.busy)return;const t=TANKS.find(x=>x.id===GS.sel),L=LAY[t.id].length;let todo=Math.min(max,S.bricks,L-placed(t));if(todo<=0)return;
  GS.busy=true;const big=document.getElementById('big');
  const stepOne=()=>{S.bricks--;S.builds[t.id]=placed(t)+1;save();updateTop();const k=placed(t)-1;todo--;
    const st=document.querySelector('.stepline');if(st){const n=placed(t);st.innerHTML=`<span>${n>=L?'Tank tamamlandı':'Adım '+(n+1)+' / '+L+' · '+LAY[t.id][n].part}</span><span>${n} / ${L}</span>`}
    const done=()=>{if(todo>0)setTimeout(stepOne,max===1?0:60);else{GS.busy=false;GS.msg=placed(t)>=L?t.name+' hazır! Arenaya götürebilirsin.':'';renderGarage()}};
    if(reduce){drawTank(big,t,k+1,{ghost:true,next:true});return done()}
    const t0=performance.now(),dur=max===1?260:140;
    const fr=now=>{const p=Math.min(1,(now-t0)/dur);drawTank(big,t,k+1,{ghost:true,drop:{k,p}});if(p<1)requestAnimationFrame(fr);else done()};requestAnimationFrame(fr)};
  stepOne();
}

/* ---------- 5. Arena ---------- */
const AW=760,AH=440;
const OBS=[{x:350,y:50,w:60,h:40,c:'#c9281d'},{x:350,y:350,w:60,h:40,c:'#c9281d'},{x:200,y:170,w:40,h:100,c:'#f2c200'},{x:520,y:170,w:40,h:100,c:'#f2c200'},{x:360,y:200,w:40,h:40,c:'#1f5fa8'},{x:110,y:60,w:40,h:40,c:'#e6e6e1'},{x:610,y:340,w:40,h:40,c:'#e6e6e1'}];
let AS={my:null,opp:null},GAME=null,raf=0;const KEYS={};
function renderArena(){
  if(!S.finalPassed)return lockPanel('Arena',req(),[!allLearned()?'Öğren bölümüne git':!S.testDone?'Sınava git':'Final\'e git',!allLearned()?'learn':!S.testDone?'test':'final']);
  const mine=TANKS.filter(isBuilt);
  if(!mine.length){main.innerHTML=`<div class="lock"><h2>Arena</h2><p class="lead">Savaşmak için önce garajda bir tankı son parçasına kadar kur.</p><button class="btn primary" id="go" type="button">Garaja git</button></div>`;document.getElementById('go').onclick=()=>setView('garage');return}
  if(!mine.some(t=>t.id===AS.my))AS.my=mine[0].id;
  if(!AS.opp)AS.opp=TANKS[1].id;
  main.innerHTML=`<div class="sec-h"><h2>Arena</h2><span class="tag">${S.wins} galibiyet · ${S.losses} yenilgi</span></div>
  <div><div class="lbl" style="margin-top:0">Senin tankın</div><div class="pickrow" id="pm">${mine.map(t=>`<button type="button" class="pick ${t.id===AS.my?'on':''}" data-id="${t.id}">${esc(t.name)}</button>`).join('')}</div></div>
  <div><div class="lbl">Rakip</div><div class="pickrow" id="po">${TANKS.map(t=>`<button type="button" class="pick ${t.id===AS.opp?'on':''}" data-id="${t.id}">${esc(t.name)}</button>`).join('')}</div></div>
  <div class="savas"><div class="arena-box"><canvas id="ac" width="${AW}" height="${AH}" aria-label="Savaş alanı"></canvas><div class="overlay" id="ov"><div><p class="big-msg">${esc(TANKS.find(t=>t.id===AS.my).name)} vs ${esc(TANKS.find(t=>t.id===AS.opp).name)}</p><p style="margin:8px 0 14px">Rakibi vur, LEGO duvarlarının arkasına saklan.</p><button class="btn primary" id="start" type="button">Savaşı başlat</button></div></div></div>
<div class="yon" role="group" aria-label="Sürüş düğmeleri"><button class="u" data-k="up" aria-label="İleri">▲</button><button class="l" data-k="left" aria-label="Sola dön">◀</button><button class="d" data-k="down" aria-label="Geri">▼</button><button class="r" data-k="right" aria-label="Sağa dön">▶</button></div><button class="fire" data-k="fire">ATEŞ</button></div>
  <p class="keys">Klavye: <kbd>W A S D</kbd> ya da ok tuşları ile sür, <kbd>Boşluk</kbd> ile ateş et.</p>`;
  main.querySelectorAll('#pm .pick').forEach(b=>b.onclick=()=>{AS.my=b.dataset.id;stopBattle();renderArena()});
  main.querySelectorAll('#po .pick').forEach(b=>b.onclick=()=>{AS.opp=b.dataset.id;stopBattle();renderArena()});
  main.querySelectorAll('.savas [data-k]').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();KEYS[k]=true;b.setPointerCapture?.(e.pointerId)};const off=()=>KEYS[k]=false;b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off)});
  document.getElementById('start').onclick=startBattle;
  drawArena();
}
let ground=null;
function makeGround(){ground=document.createElement('canvas');ground.width=AW;ground.height=AH;const g=ground.getContext('2d');g.fillStyle='#3d8436';g.fillRect(0,0,AW,AH);for(let x=10;x<AW;x+=20)for(let y=10;y<AH;y+=20){g.fillStyle='#4a9842';g.beginPath();g.arc(x,y,5.5,0,7);g.fill();g.fillStyle='#347a2f';g.beginPath();g.arc(x+1,y+1.5,5.5,0,Math.PI);g.fill()}
  OBS.forEach(o=>{g.fillStyle=shade(o.c,-.3);g.fillRect(o.x+3,o.y+4,o.w,o.h);g.fillStyle=o.c;g.fillRect(o.x,o.y,o.w,o.h);g.strokeStyle=shade(o.c,-.3);g.lineWidth=2;g.strokeRect(o.x+1,o.y+1,o.w-2,o.h-2);for(let x=o.x+10;x<o.x+o.w;x+=20)for(let y=o.y+10;y<o.y+o.h;y+=20){g.fillStyle=shade(o.c,.2);g.beginPath();g.arc(x,y,6,0,7);g.fill();g.strokeStyle=shade(o.c,-.25);g.lineWidth=1;g.stroke()}})}
function mkTank(t,x,y,a,me){const s=stats(t);return {t,x,y,a,me,hp:s.hp,max:s.hp,dmg:s.dmg,spd:s.spd,rel:s.rel,cd:.9,r:14+t.L*.7,tread:0,flash:0,stuck:0,turn:1}}
function startBattle(){
  stopBattle();const my=TANKS.find(t=>t.id===AS.my),op=TANKS.find(t=>t.id===AS.opp);
  GAME={P:mkTank(my,70,220,0,true),E:mkTank(op,690,220,Math.PI,false),bullets:[],sparks:[],over:null,endT:0,last:performance.now()};
  TU.molaGizle(true);document.getElementById('ov').hidden=true;Object.keys(KEYS).forEach(k=>KEYS[k]=false);
  document.querySelector('.savas').scrollIntoView({block:'center'});
  raf=requestAnimationFrame(loop);
}
function stopBattle(){cancelAnimationFrame(raf);raf=0;GAME=null;TU.molaGizle(false)}
const inRect=(x,y,o)=>x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h;
function hitsRect(cx,cy,r,o){const nx=Math.max(o.x,Math.min(cx,o.x+o.w)),ny=Math.max(o.y,Math.min(cy,o.y+o.h));return (cx-nx)**2+(cy-ny)**2<r*r}
function tryMove(T,O,d){const nx=T.x+Math.cos(T.a)*d,ny=T.y+Math.sin(T.a)*d;if(nx<T.r||ny<T.r||nx>AW-T.r||ny>AH-T.r)return false;if(OBS.some(o=>hitsRect(nx,ny,T.r,o)))return false;if(Math.hypot(nx-O.x,ny-O.y)<T.r+O.r)return false;T.x=nx;T.y=ny;T.tread+=d;return true}
function clear(A,B){const d=Math.hypot(B.x-A.x,B.y-A.y),n=Math.ceil(d/8);for(let k=1;k<n;k++){const x=A.x+(B.x-A.x)*k/n,y=A.y+(B.y-A.y)*k/n;if(OBS.some(o=>inRect(x,y,o)))return false}return true}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function fire(T,spread=0){T.cd=T.rel;const a=T.a+spread,len=28+T.t.L*1.6,gx=T.x+Math.cos(T.a)*(len/2+T.t.g*2.2),gy=T.y+Math.sin(T.a)*(len/2+T.t.g*2.2);GAME.bullets.push({x:gx,y:gy,vx:Math.cos(a)*430,vy:Math.sin(a)*430,o:T,life:2});GAME.sparks.push({x:gx,y:gy,r:3,life:.18,c:'#ffe27a'})}
function loop(now){
  if(!GAME)return;const G=GAME,dt=Math.min(.033,(now-G.last)/1000);G.last=now;const P=G.P,E=G.E;
  if(!G.over){
    P.a+=((KEYS.right?1:0)-(KEYS.left?1:0))*2.6*dt;const mv=(KEYS.up?1:0)-(KEYS.down?.6:0);if(mv)tryMove(P,E,mv*P.spd*dt);
    if(KEYS.fire&&P.cd<=0)fire(P);
    const dx=P.x-E.x,dy=P.y-E.y,dist=Math.hypot(dx,dy),diff=wrap(Math.atan2(dy,dx)-E.a),los=clear(E,P);
    if(E.stuck>0){E.a+=E.turn*2.2*dt;tryMove(E,P,E.spd*.8*dt);E.stuck-=dt}
    else{E.a+=Math.max(-2.1*dt,Math.min(2.1*dt,diff));let m=0;if(!los||dist>230)m=1;else if(dist<120)m=-.6;if(los&&Math.abs(diff)>.9)m=0;if(m&&!tryMove(E,P,m*E.spd*.85*dt)){E.stuck=.7;E.turn=Math.random()<.5?-1:1}}
    if(los&&Math.abs(diff)<.12&&E.cd<=0){fire(E,(Math.random()-.5)*.16);E.cd+=.35}
    P.cd-=dt;E.cd-=dt;
  }
  [P,E].forEach(T=>T.flash=Math.max(0,T.flash-dt));
  G.bullets=G.bullets.filter(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||b.x<0||b.y<0||b.x>AW||b.y>AH||OBS.some(o=>inRect(b.x,b.y,o))){G.sparks.push({x:b.x,y:b.y,r:4,life:.25,c:'#ffd36a'});return false}
    const tg=b.o===P?E:P;if(Math.hypot(b.x-tg.x,b.y-tg.y)<tg.r&&!G.over){tg.hp=Math.max(0,tg.hp-b.o.dmg);tg.flash=.15;G.sparks.push({x:b.x,y:b.y,r:6,life:.35,c:'#ff8a3d'});if(tg.hp<=0){G.over=tg===E?'win':'lose';G.endT=now;for(let k=0;k<8;k++)G.sparks.push({x:tg.x+(Math.random()-.5)*30,y:tg.y+(Math.random()-.5)*30,r:8,life:.6+Math.random()*.4,c:k%2?'#ff6a2b':'#ffd36a'});if(G.over==='win')S.wins++;else S.losses++;save();updateTop()}return false}return true});
  G.sparks=G.sparks.filter(s=>(s.life-=dt)>0);
  drawArena();
  if(G.over&&now-G.endT>1100){showResult(G.over);return}
  raf=requestAnimationFrame(loop);
}
function showResult(r){TU.molaGizle(false);const ov=document.getElementById('ov');if(!ov)return;const my=TANKS.find(t=>t.id===AS.my),op=TANKS.find(t=>t.id===AS.opp);ov.hidden=false;
  ov.innerHTML=`<div><p class="big-msg celebrate">${r==='win'?'Kazandın!':'Bu sefer kaybettin.'}</p><p style="margin:8px 0 14px">${r==='win'?esc(my.name)+', '+esc(op.name)+' tankını yendi.':esc(op.name)+' daha güçlüydü. Başka bir tank kurmayı ya da farklı bir rakip seçmeyi dene.'}</p><div class="row" style="justify-content:center"><button class="btn primary" id="again" type="button">Tekrar savaş</button><button class="btn" id="gar" type="button">Garaja dön</button></div></div>`;
  document.getElementById('again').onclick=startBattle;document.getElementById('gar').onclick=()=>setView('garage');GAME=null}
function drawTop(c,T){
  const t=T.t,len=28+t.L*1.6,wid=len*.64;c.save();c.translate(T.x,T.y);c.rotate(T.a);
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-len/2+3,-wid/2+4,len,wid);
  c.fillStyle='#2b2d2f';c.fillRect(-len/2,-wid/2,len,wid*.26);c.fillRect(-len/2,wid/2-wid*.26,len,wid*.26);
  c.strokeStyle='#5a5e62';c.lineWidth=1.2;const off=((T.tread%6)+6)%6;for(let x=-len/2+off;x<len/2;x+=6){c.beginPath();c.moveTo(x,-wid/2);c.lineTo(x,-wid/2+wid*.26);c.moveTo(x,wid/2-wid*.26);c.lineTo(x,wid/2);c.stroke()}
  c.fillStyle=t.c;c.fillRect(-len/2+1,-wid/2+wid*.18,len-2,wid*.64);c.strokeStyle=shade(t.c,-.35);c.lineWidth=1.5;c.strokeRect(-len/2+1,-wid/2+wid*.18,len-2,wid*.64);
  c.fillStyle=shade(t.c,.15);for(let x=-len/2+6;x<len/2-3;x+=8){c.beginPath();c.arc(x,-wid*.2,2.3,0,7);c.arc(x,wid*.2,2.3,0,7);c.fill()}
  const tc=((t.tx+t.tw/2)/t.L-.5)*len,tw=t.tw/t.L*len*.9,th=wid*.52;
  c.fillStyle='#262829';c.fillRect(tc+tw/2-3,-2.4,t.g/t.L*len*.95+4,4.8);
  c.fillStyle=shade(t.c,.08);rr(c,tc-tw/2,-th/2,tw,th,t.dome?th/2:4);c.fill();c.strokeStyle=shade(t.c,-.35);c.stroke();
  c.fillStyle=shade(t.c,.25);c.beginPath();c.arc(tc-tw*.18,-th*.2,2.6,0,7);c.arc(tc+tw*.18,th*.2,2.6,0,7);c.fill();
  if(T.flash>0){c.fillStyle='rgba(255,255,255,'+(T.flash/.15*.6)+')';c.fillRect(-len/2,-wid/2,len,wid)}
  c.restore();
  const bw=50,x=T.x-bw/2,y=T.y-T.r-16;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-1,y-1,bw+2,8);c.fillStyle=T.hp/T.max>.35?'#7ee07a':'#ff6a4d';c.fillRect(x,y,bw*T.hp/T.max,6);
  c.font='600 11px Lexend, system-ui, sans-serif';c.textAlign='center';c.fillStyle=T.me?'#ffe14d':'#ffffff';c.fillText(T.me?'SEN':t.name,T.x,y-4);
}
function drawArena(){
  const cv=document.getElementById('ac');if(!cv)return;const c=cv.getContext('2d');if(!ground)makeGround();c.drawImage(ground,0,0);
  if(GAME){drawTop(c,GAME.E);drawTop(c,GAME.P);GAME.bullets.forEach(b=>{c.fillStyle='#fff6c9';c.beginPath();c.arc(b.x,b.y,3,0,7);c.fill();c.strokeStyle='rgba(255,230,140,.6)';c.lineWidth=2;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.03,b.y-b.vy*.03);c.stroke()});
    GAME.sparks.forEach(s=>{c.globalAlpha=Math.min(1,s.life*3);c.fillStyle=s.c;c.beginPath();c.arc(s.x,s.y,s.r*(1.6-s.life),0,7);c.fill();c.globalAlpha=1})}
  else{const my=TANKS.find(t=>t.id===AS.my),op=TANKS.find(t=>t.id===AS.opp);if(my&&op){drawTop(c,mkTank(my,70,220,0,true));drawTop(c,mkTank(op,690,220,Math.PI,false))}}
}

/* ---------- tuşlar, sıfırlama, açılış ---------- */
const KMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'fire'};
document.addEventListener('keydown',e=>{if(view==='arena'&&GAME){const k=KMAP[e.code];if(k){KEYS[k]=true;e.preventDefault()}return}if(e.target&&e.target.tagName==='INPUT'&&e.key!=='Enter')return;if(activeQ&&!e.repeat)activeQ.key(e)});
document.addEventListener('keyup',e=>{const k=KMAP[e.code];if(k)KEYS[k]=false});
window.addEventListener('blur',()=>Object.keys(KEYS).forEach(k=>KEYS[k]=false));
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(view==='garage'&&!GS.busy)renderGarage()},150)});
document.getElementById('resetBtn').onclick=function rs(){const box=document.getElementById('resetBox');box.innerHTML='Tüm ilerleme ve parçalar silinsin mi? <button class="linkbtn" id="ry" type="button">Evet, sıfırla</button> · <button class="linkbtn" id="rn" type="button">Vazgeç</button>';
  document.getElementById('ry').onclick=()=>{S=defaults();initNeed();save();LS={g:0,mode:'cards',idx:0,seen:new Set([0]),queue:[]};FS={run:false,list:[],pos:0,wrong:[],done:false};box.innerHTML='<button class="linkbtn" id="resetBtn" type="button">İlerlemeyi sıfırla</button>';document.getElementById('resetBtn').onclick=rs;setView('learn')};
  document.getElementById('rn').onclick=()=>{box.innerHTML='<button class="linkbtn" id="resetBtn" type="button">İlerlemeyi sıfırla</button>';document.getElementById('resetBtn').onclick=rs}};
function basla(){
  SK=AYAR.anahtarlar||Q.map(q=>q.id);NQ=SK.length;FINAL_N=AYAR.final;
  if(!AYAR.anahtarlar)Q.forEach(q=>QID[q.id]=q);
  GROUPS=AYAR.gruplar||BOL.map((_,b)=>CARDS.map((c,i)=>c.b===b?i:-1).filter(i=>i>=0));
  S=load();initNeed();LS={g:Math.max(0,S.learned.indexOf(false)),mode:'cards',idx:0,seen:new Set([0]),queue:[]};
  view=!allLearned()?'learn':!S.testDone&&!S.finalPassed?'test':!S.finalPassed?'final':'garage';
  updateTop();render();
}
