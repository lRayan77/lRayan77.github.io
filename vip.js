// The channel's VIPs, next to the moderators. The owner pastes the names in admin.html; the pictures come by themselves.
(()=>{
const $=i=>document.getElementById(i),V=$('v-mods');if(!V)return;
const EN=document.documentElement.lang==='en',T=(a,e)=>EN?e:a,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PIC=/^https:\/\/static-cdn\.jtvnw\.net\/[\w./%-]+$/,GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l4 5.500L12 20 3 9.500zM3 9.500h18M9 9.500L12 20l3-10.500L12 4z"/></svg>',TV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.500 3.500 7v12h4.500v2.500l3-2.500h3.500l6-5.500v-10zM11 8v4.500M15.500 8v4.500"/></svg>';
// shown until the owner saves a list of his own
const START=[{n:'ayoub_wj',r:'Elden Lord'}];
let list=START,now={};
if(window.SITE_ADMIN){
  const B=document.createElement('div');B.className='w vad';B.hidden=true;B.innerHTML=`<h2>قائمة الـVIP</h2><p id="vmm" role="status"></p><div class="vls" id="vls"></div><h3>أضف أو عدّل بالأسماء</h3><p>اكتب <b dir="ltr">/vips</b> في شات قناتك، وانسخ الأسماء اللي تطلع والصقها هنا. أو اكتبها بنفسك، كل اسم بسطر. وإذا تبي لقب تحت اسمه: <b dir="ltr">ayoub_wj = Elden Lord</b></p><textarea id="vpt" rows="6" dir="ltr" aria-label="أسماء الـVIP"></textarea><button class="go" id="vps" type="button">حفظ</button><p id="vpm" role="status"></p>`;V.append(B);
  (async()=>{const db=await claude.use('db'),u=await claude.use('user');if(!db||!await u.can())return;B.hidden=false;
    // one tap moves a person between the moderators and the VIPs; what was written on the moderator's card (m) travels along, so it comes back whole
    let mods=[],got=false,busy=false;const MD=$('modl'),low=x=>String(x||'').toLowerCase(),say=t=>{$('vmm').textContent=t;const g=$('msg');if(g){g.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>{if(g.textContent===t)g.textContent=''},6000)}};
    const login=x=>/^https?:\/\/(?:www\.|m\.)?twitch\.tv\/(\w{2,25})\/?$/i.exec(x.link||'')?.[1]||/^@?(\w{2,25})$/.exec(x.title||'')?.[1]||'';
    const face=async n=>{try{const u=(await(await fetch('https://decapi.me/twitch/avatar/'+n)).text()).trim();return PIC.test(u)?u:''}catch{return''}};
    const save=l=>db.doc('site/vip').set({l,at:Date.now()});
    const row=()=>{$('vls').innerHTML=list.map(x=>`<div class="vrw"><i>${PIC.test(x.u||'')?`<img src="${esc(x.u)}" alt="">`:esc([...x.n][0].toUpperCase())}</i><div><b dir="ltr">${esc(x.n)}</b>${x.r?`<span dir="auto">${esc(x.r)}</span>`:''}</div><button class="fo" type="button" data-v="${esc(x.n)}">حوّله مشرف</button></div>`).join('')};
    const btn=()=>{for(const e of MD.querySelectorAll('button[data-e]'))if(!e.parentNode.querySelector('[data-mv]')){const b=document.createElement('button');b.type='button';b.className='fo vmv';b.dataset.mv=e.dataset.e;b.dir='rtl';b.textContent='حوّله VIP';e.after(b)}};
    new MutationObserver(btn).observe(MD,{childList:true});btn();
    db.collection('mods').onSnapshot(s=>{mods=s.docs.map(d=>({...d.data(),id:d.id}))},()=>{});
    const go=async f=>{if(busy)return;if(!got)return say('لحظة، القائمة للحين تفتح.');busy=true;try{await f()}catch{say('ما انتقل، جرّب مرة ثانية.')}finally{busy=false}};
    MD.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(b)go(async()=>{
      const x=mods.find(i=>i.id===b.dataset.mv);if(!x)return;const l=login(x);if(!l)return say('اكتب يوزره في تويتش أول، من زر تعديل.');
      b.disabled=true;const{id,...m}=x,t=String(x.title).replace('@',''),n=low(t)===low(l)?t:l,o=list.find(v=>low(v.n)===low(n));
      try{await save([...list.filter(v=>low(v.n)!==low(n)),{n,r:String(x.game||o?.r||'').slice(0,60),u:await face(n)||o?.u||'',m}]);await db.doc('mods/'+id).delete();say(`${n} صار VIP ✓`)}finally{b.disabled=false}})});
    $('vls').onclick=e=>{const b=e.target.closest('[data-v]');if(b)go(async()=>{
      const x=list.find(v=>v.n===b.dataset.v);if(!x)return;b.disabled=true;
      try{if(!mods.some(i=>low(login(i))===low(x.n))){let m=x.m;
          if(!m){m={title:x.n,game:'',note:'',link:'',img:'',cv:'',at:Date.now()};try{const u=await face(x.n)||x.u;if(u){const q=await fetch(u);if(q.ok)m.img=(await(await claude.use('assets')).upload(await q.blob())).id}}catch{}}
          await db.collection('mods').add({...m,game:x.r||m.game||''})}
        await save(list.filter(v=>low(v.n)!==low(x.n)));say(`${x.n} صار مشرف ✓`)}finally{b.disabled=false}})};
    db.doc('site/vip').onSnapshot(s=>{list=s.exists&&Array.isArray(s.data().l)?s.data().l:START;got=!s.metadata?.fromCache||s.exists;row();if(document.activeElement!==$('vpt'))$('vpt').value=list.map(x=>x.n+(x.r?' = '+x.r:'')).join('\n')},()=>{});
    $('vps').onclick=async()=>{const b=$('vps'),R={},t=$('vpt').value.split('\n').map(l=>{const i=l.indexOf('=');if(i<0)return l;const n=l.slice(0,i).trim().replace(/^@/,'');R[n.toLowerCase()]=l.slice(i+1).trim().slice(0,60);return n}).join('\n'),L=[...new Map((t.includes(':')?t.slice(t.lastIndexOf(':')+1):t).split(/[\s,،]+/).map(n=>n.replace(/^@|\.$/g,'')).filter(n=>/^\w{2,25}$/.test(n)).map(n=>[n.toLowerCase(),n])).values()].slice(0,200),bad=[],out=[];
      b.disabled=true;$('vpm').textContent='نجيب الصور من تويتش…';
      try{for(let i=0;i<L.length;i+=5)await Promise.all(L.slice(i,i+5).map(async(n,k)=>{let u='';try{const r=await fetch('https://decapi.me/twitch/avatar/'+n);u=(await r.text()).trim();if(/not found/i.test(u)){bad.push(n);return}}catch{}const o=list.find(x=>x.n.toLowerCase()===n.toLowerCase());out[i+k]={n,r:R[n.toLowerCase()]||'',u:PIC.test(u)?u:o?.u||'',...(o?.m?{m:o.m}:{})}}));
        await db.doc('site/vip').set({l:out.filter(Boolean),at:Date.now()});$('vpm').textContent=`انحفظ ${out.filter(Boolean).length} ✓`+(bad.length?`. ما لقينا في تويتش: ${bad.join('، ')}`:'')}
      catch{$('vpm').textContent='ما انحفظ، جرّب مرة ثانية.'}finally{b.disabled=false}}})();
  return}
const M=$('modl'),L=document.createElement('main');L.className='w';L.id='vipl';L.hidden=true;M.after(L);
const N=document.createElement('div');N.className='lvc mvt';N.setAttribute('role','group');N.setAttribute('aria-label',T('المشرفين والـVIP','Moderators and VIPs'));
N.innerHTML=`<button type="button" data-t="m" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.500 2.800V11c0 4.800-3.200 8-7.500 10-4.300-2-7.500-5.200-7.500-10V5.800zM9 11.800l2.200 2.200L15.200 10"/></svg><span>${T('المشرفين','Moderators')}</span><b></b></button><button type="button" data-t="v" aria-pressed="false">${GEM}<span>VIP</span><b></b></button>`;
V.querySelector('.ctl').prepend(N);const [bm,bv]=N.children;
function draw(){bv.lastElementChild.textContent=list.length||'';
  L.innerHTML=list.length?`<div class="mg">${list.map(x=>{const l=x.n.toLowerCase(),p=PIC.test(now[l]||'')?now[l]:PIC.test(x.u||'')?x.u:'',u='https://www.twitch.tv/'+encodeURIComponent(l);return `<article class="mc vp"><div class="cv bl">${p?`<img src="${esc(p)}" alt="" loading="lazy">`:''}</div><span class="bd">${GEM}<b>VIP</b></span><a class="tq" href="${u}" target="_blank" rel="noopener" aria-label="${T('قناة','Channel')} ${esc(x.n)}">${TV}</a><div class="mb2"><div class="mv2"><i>${p?`<img src="${esc(p)}" alt="" loading="lazy">`:esc([...x.n][0].toUpperCase())}</i></div><h3 dir="auto"><a href="${u}" target="_blank" rel="noopener">${esc(x.n)}</a></h3><a class="hn2" dir="ltr" href="${u}" target="_blank" rel="noopener">@${esc(l)}</a>${typeof x.r==='string'&&x.r?`<p class="rl">${esc(x.r)}</p>`:''}</div></article>`}).join('')}</div>`:`<p class="none">${T('قائمة الـVIP جاية قريب.','The VIP list is coming soon.')}</p>`}
N.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b===bv;bm.setAttribute('aria-pressed',!v);bv.setAttribute('aria-pressed',v);M.hidden=v;L.hidden=!v};
const count=()=>{bm.lastElementChild.textContent=M.querySelectorAll('.mc').length||''};new MutationObserver(count).observe(M,{childList:true});count();draw();
claude.use('db').then(db=>db?.doc('site/vip').onSnapshot(s=>{list=s.exists&&Array.isArray(s.data().l)?s.data().l.filter(x=>/^\w{2,25}$/.test(x?.n||'')):START;draw()},()=>{}));
window.TW?.data().then(d=>{now=d.p||{};draw()});
})();
