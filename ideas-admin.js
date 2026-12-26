// The owner's side of the ideas board: accept, refuse, mark as planned or done.
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=$('v-ideas');if(!R)return;
const CT={ev:'فعالية',gm:'لعبة',mv:'فلم أو مسلسل',st:'الموقع',ot:'غيرها'},ST={new:'بدون علامة',plan:'بنسويها',done:'سويناها'};
let db,box=[],list=[],who=new Map(),busy=false;
const say=t=>$('iam').textContent=t;
function draw(){
  $('iaw').innerHTML=box.length?box.map(x=>{const w=who.get(x.id);return `<article><div><h3 dir="auto">${esc(x.h)}</h3>${x.note?`<p dir="auto">${esc(x.note)}</p>`:''}<p class="meta">${CT[x.c]||CT.ot} • ${w===undefined?'نتأكد من حسابه…':w?`<b dir="auto">${esc(w.n)}</b> (حسابه بتويتش مؤكد ✓)`:`<b>ما تأكدنا من حسابه</b>، كاتب اسمه: ${esc(x.title)}`}</p><div class="row"><button data-y="${esc(x.id)}">قبول</button><button data-n="${esc(x.id)}">رفض</button></div></div></article>`}).join(''):'<p class="none">ما فيه أفكار تنتظر.</p>';
  $('ial').innerHTML=list.length?[...list].sort((a,b)=>b.at-a.at).map(x=>`<article><div><h3 dir="auto">${esc(x.h)}</h3><p class="meta"><b dir="auto">${esc(x.n)}</b> • ${CT[x.c]||CT.ot}</p><div class="row"><select data-s="${esc(x.id)}" aria-label="حالة الفكرة">${Object.entries(ST).map(([k,v])=>`<option value="${k}"${k===x.s?' selected':''}>${v}</option>`).join('')}</select><button data-d="${esc(x.id)}">حذف</button></div></div></article>`).join(''):'<p class="none">ما فيه أفكار بالموقع للحين.</p>'}
// always changes the newest saved list, so two open pages do not undo each other
const change=async f=>{const s=await db.doc('site/ideas').get(),l=s.exists&&Array.isArray(s.data().l)?s.data().l:[];await db.doc('site/ideas').set({l:f(l).slice(-400),at:Date.now()})};
const run=async f=>{if(busy)return;busy=true;say('');try{await f()}catch{say('ما انحفظ، جرّب مرة ثانية.')}finally{busy=false}};
R.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.y)run(async()=>{const x=box.find(i=>i.id===b.dataset.y);if(!x)return;const w=who.get(x.id);await change(l=>[...l.filter(i=>i.id!==x.k),{id:x.k,n:(w?.n||x.title||'?').slice(0,40),p:w?.p||'',h:x.h,t:String(x.note||'').slice(0,300),c:CT[x.c]?x.c:'ot',s:'new',at:x.at||Date.now()}]);await db.doc('inbox/'+x.id).delete()});
  if(b.dataset.n)run(()=>db.doc('inbox/'+b.dataset.n).delete());
  if(b.dataset.d){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='أكيد تحذف؟';return}run(()=>change(l=>l.filter(i=>i.id!==b.dataset.d)))}};
R.onchange=e=>{const t=e.target.closest('select[data-s]');if(t)run(()=>change(l=>l.map(i=>i.id===t.dataset.s?{...i,s:t.value}:i)))};
(async()=>{db=await claude.use('db');const u=await claude.use('user');if(!db||!await u.can())return;R.hidden=false;
  db.collection('inbox').onSnapshot(s=>{box=s.docs.map(d=>({...d.data(),id:d.id})).filter(x=>String(x.d||'').startsWith('idea:')).map(x=>{let o={};try{o=JSON.parse(x.d.slice(5))}catch{}return{id:x.id,title:x.title,note:x.note,at:x.at,h:String(o.h||'').slice(0,60),c:o.c,j:String(o.j||''),k:'i'+Number(x.at||0).toString(36)+x.id.slice(0,6).replace(/\W/g,'')}});draw();
    for(const x of box)if(!who.has(x.id))TW.check(x.j,x.id.split('_')[0]).then(w=>{who.set(x.id,w);draw()})},()=>{});
  db.doc('site/ideas').onSnapshot(s=>{list=s.exists&&Array.isArray(s.data().l)?s.data().l:[];draw()},()=>{});
})();
})();
