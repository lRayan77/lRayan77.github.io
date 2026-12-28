// The channel's VIPs, next to the moderators. The owner pastes the names in admin.html; the pictures come by themselves.
(()=>{
const $=i=>document.getElementById(i),V=$('v-mods');if(!V)return;
const EN=document.documentElement.lang==='en',T=(a,e)=>EN?e:a,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PIC=/^https:\/\/static-cdn\.jtvnw\.net\/[\w./%-]+$/,GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l4 5.500L12 20 3 9.500zM3 9.500h18M9 9.500L12 20l3-10.500L12 4z"/></svg>',TV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.500 3.500 7v12h4.500v2.500l3-2.500h3.500l6-5.500v-10zM11 8v4.500M15.500 8v4.500"/></svg>';
// shown until the owner saves a list of his own
const START=[{n:'ayoub_wj',r:'Elden Lord'}];
let list=START,now={};
if(window.SITE_ADMIN){
  const B=document.createElement('div');B.className='w vad';B.hidden=true;B.innerHTML=`<h2>قائمة الـVIP</h2><p>اكتب <b dir="ltr">/vips</b> في شات قناتك، وانسخ الأسماء اللي تطلع والصقها هنا. أو اكتبها بنفسك، كل اسم بسطر. وإذا تبي لقب تحت اسمه: <b dir="ltr">ayoub_wj = Elden Lord</b></p><textarea id="vpt" rows="6" dir="ltr" aria-label="أسماء الـVIP"></textarea><button class="go" id="vps" type="button">حفظ</button><p id="vpm" role="status"></p>`;V.append(B);
  (async()=>{const db=await claude.use('db'),u=await claude.use('user');if(!db||!await u.can())return;B.hidden=false;
    db.doc('site/vip').onSnapshot(s=>{list=s.exists&&Array.isArray(s.data().l)?s.data().l:START;if(document.activeElement!==$('vpt'))$('vpt').value=list.map(x=>x.n+(x.r?' = '+x.r:'')).join('\n')},()=>{});
    $('vps').onclick=async()=>{const b=$('vps'),R={},t=$('vpt').value.split('\n').map(l=>{const i=l.indexOf('=');if(i<0)return l;const n=l.slice(0,i).trim().replace(/^@/,'');R[n.toLowerCase()]=l.slice(i+1).trim().slice(0,60);return n}).join('\n'),L=[...new Map((t.includes(':')?t.slice(t.lastIndexOf(':')+1):t).split(/[\s,،]+/).map(n=>n.replace(/^@|\.$/g,'')).filter(n=>/^\w{2,25}$/.test(n)).map(n=>[n.toLowerCase(),n])).values()].slice(0,200),bad=[],out=[];
      b.disabled=true;$('vpm').textContent='نجيب الصور من تويتش…';
      try{for(let i=0;i<L.length;i+=5)await Promise.all(L.slice(i,i+5).map(async(n,k)=>{let u='';try{const r=await fetch('https://decapi.me/twitch/avatar/'+n);u=(await r.text()).trim();if(/not found/i.test(u)){bad.push(n);return}}catch{}out[i+k]={n,r:R[n.toLowerCase()]||'',u:PIC.test(u)?u:list.find(x=>x.n.toLowerCase()===n.toLowerCase())?.u||''}}));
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
