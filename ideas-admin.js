// The owner's side of the ideas board: mark as planned or done, delete, and clear away what the moderators deleted.
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=$('v-ideas');if(!R)return;
const CT={ev:'فعالية',gm:'لعبة',mv:'فلم أو مسلسل',st:'اقتراحات الموقع',ot:'غيرها'},ST={new:'بدون علامة',plan:'بنسويها',done:'سويناها'};
let db,box=[],old=[],live=[],stat={},gone=[],mods=new Set(),list=[],who=new Map(),busy=false;
const say=t=>$('iam').textContent=t;
function draw(){
  $('iaw').innerHTML=box.length?box.map(x=>{const w=who.get(x.id);return `<article><div><h3 dir="auto">${esc(x.h)}</h3>${x.note?`<p dir="auto">${esc(x.note)}</p>`:''}<p class="meta">${CT[x.c]||CT.ot} • ${w===undefined?'نتأكد من حسابه…':w?`<b dir="auto">${esc(w.n)}</b> (حسابه بتويتش مؤكد ✓)`:`<b>ما تأكدنا من حسابه</b>، كاتب اسمه: ${esc(x.title)}`}</p><div class="row"><button data-y="${esc(x.id)}">قبول</button><button data-n="${esc(x.id)}">رفض</button></div></div></article>`}).join(''):'<p class="none">ما فيه أفكار تنتظر.</p>';
  $('iaw').hidden=$('iah').hidden=!box.length;list=[...old,...live.map(r=>{const w=who.get('i:'+r.id);return{...r,n:w?.n||(w===undefined?'…':'حساب ما تأكدنا منه، ما يطلع للناس'),i:w?.i}})].map(x=>({...x,s:stat[x.id]||x.s||'new'}));
  $('ial').innerHTML=list.length?[...list].sort((a,b)=>b.at-a.at).map(x=>`<article><div><h3 dir="auto">${esc(x.h)}</h3><p class="meta"><b dir="auto">${esc(x.n)}</b> • ${CT[x.c]||CT.ot}</p><div class="row"><select data-s="${esc(x.id)}" aria-label="حالة الفكرة">${Object.entries(ST).map(([k,v])=>`<option value="${k}"${k===x.s?' selected':''}>${v}</option>`).join('')}</select><button data-d="${esc(x.id)}">حذف</button></div></div></article>`).join(''):'<p class="none">ما فيه أفكار بالموقع للحين.</p>'}
// always changes the newest saved list, so two open pages do not undo each other
const change=async f=>{const s=await db.doc('site/ideas').get(),l=s.exists&&Array.isArray(s.data().l)?s.data().l:[];await db.doc('site/ideas').set({...(s.exists?s.data():{}),l:f(l).slice(-400),at:Date.now()})};
const mark=async(id,v)=>{const s=await db.doc('site/ideas').get(),o=s.exists?s.data():{},m={...o.s};if(v&&v!=='new')m[id]=v;else delete m[id];await db.doc('site/ideas').set({l:[],...o,l:(o.l||[]).map(x=>x.id===id?{...x,s:'new'}:x),s:m,at:Date.now()})};
const drop=async id=>{if(live.some(x=>x.id===id))await db.doc('ideas/'+id).delete();if(old.some(x=>x.id===id))await change(l=>l.filter(i=>i.id!==id));if(stat[id])await mark(id);for(const g of gone.filter(g=>g.a===id))await db.doc('gone/'+g.id).delete()};
// a moderator's delete only hides the idea; here it is removed for good
async function sweep(){if(busy)return;for(const g of gone){const x=[...old,...live].find(x=>x.id===g.a),w=await TW.check(String(g.j||''),g.id.slice(String(g.a).length+1));if(!x||!w)continue;const n=w.n.toLowerCase(),a=who.get('i:'+x.id);if(n==='lrayan77'||mods.has(n)||a&&a.i===w.i){await drop(x.id).catch(()=>{});return}}};
const run=async f=>{if(busy)return;busy=true;say('');try{await f()}catch{say('ما انحفظ، جرّب مرة ثانية.')}finally{busy=false}};
R.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.y)run(async()=>{const x=box.find(i=>i.id===b.dataset.y);if(!x)return;const w=who.get(x.id);await change(l=>[...l.filter(i=>i.id!==x.k),{id:x.k,n:(w?.n||x.title||'?').slice(0,40),p:w?.p||'',h:x.h,t:String(x.note||'').slice(0,300),c:CT[x.c]?x.c:'ot',s:'new',at:x.at||Date.now()}]);await db.doc('inbox/'+x.id).delete()});
  if(b.dataset.n)run(()=>db.doc('inbox/'+b.dataset.n).delete());
  if(b.dataset.d){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='أكيد تحذف؟';return}run(()=>drop(b.dataset.d))}};
R.onchange=e=>{const t=e.target.closest('select[data-s]');if(t)run(()=>mark(t.dataset.s,t.value))};
(async()=>{db=await claude.use('db');const u=await claude.use('user');if(!db||!await u.can())return;R.hidden=false;
  db.collection('inbox').onSnapshot(s=>{box=s.docs.map(d=>({...d.data(),id:d.id})).filter(x=>String(x.d||'').startsWith('idea:')).map(x=>{let o={};try{o=JSON.parse(x.d.slice(5))}catch{}return{id:x.id,title:x.title,note:x.note,at:x.at,h:String(o.h||'').slice(0,60),c:o.c,j:String(o.j||''),k:'i'+Number(x.at||0).toString(36)+x.id.slice(0,6).replace(/\W/g,'')}});draw();
    for(const x of box)if(!who.has(x.id))TW.check(x.j,x.id.split('_')[0]).then(w=>{who.set(x.id,w);draw()})},()=>{});
  const rows=s=>s.docs.map(x=>({...x.data(),id:x.id}));
  db.collection('mods').onSnapshot(s=>{mods=new Set(s.docs.flatMap(x=>{const o=x.data();return[o.title,(/twitch\.tv\/(\w+)/i.exec(o.link||'')||[])[1]]}).filter(Boolean).map(n=>n.trim().toLowerCase()));sweep()},()=>{});
  db.doc('site/ideas').onSnapshot(s=>{const v=s.exists?s.data():{};old=Array.isArray(v.l)?v.l:[];stat=v.s||{};draw()},()=>{});
  db.collection('ideas').onSnapshot(s=>{live=rows(s);draw();Promise.all(live.filter(x=>!who.has('i:'+x.id)).map(x=>TW.check(String(x.j||''),x.id.split('_')[0]).then(w=>who.set('i:'+x.id,w)))).then(()=>{draw();sweep()})},()=>{});
  db.collection('gone').onSnapshot(s=>{gone=rows(s);sweep()},()=>{});
})();
})();
