// The monthly recap card and the ideas board. Both use the visitor's Twitch name (tw.js).
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),V=$('v-ideas'),RB=$('rl2');if(!V||!RB)return;
const EN=document.documentElement.lang==='en',T=(a,e)=>EN?e:a,PAGE=location.pathname.split('/').pop()||'index.html';
const MN=EN?'January February March April May June July August September October November December'.split(' '):'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
const CT={ev:T('فعالية','Event'),gm:T('لعبة','Game'),mv:T('فلم أو مسلسل','Movie or show'),st:T('اقتراحات الموقع','Site suggestions'),ot:T('غيرها','Other')},ST={new:'',plan:T('بنسويها','Planned'),done:T('سويناها','Done')};
const TWI='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M4.300 2L2.500 6.500v13H7V22h3l2.500-2.500h3.800L21.500 14V2zm15.200 11l-3 3h-4.300l-2.500 2.500V16H6V4h13.500zM15.500 7h2v5h-2zM10.500 7h2v5h-2z"/></svg>',BULB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.700 10.700c.8.7 1.200 1.500 1.200 2.300h5c0-.8.4-1.600 1.200-2.300A6 6 0 0 0 12 3z"/></svg>';
const IN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M4 12h11M11 8l4 4-4 4"/></svg>',UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4.500-8a2.500 2.500 0 0 1 2.300 3.200L13 9h5.500a2 2 0 0 1 2 2.400l-1.300 7A2 2 0 0 1 17.200 20H7"/></svg>';
// words and links an idea may not hold; checked when it is sent and again when it is shown
const BADW=/^(?:ال|يا|و|ب|ل)?(?:كس(?:م|ك|ه|ي|ختك|امك|مك)?|زب(?:ي|ك|ه)?|قحب\S*|شرموط\S*|شراميط|منيوك\S*|م?نيك\S*|انيك\S*|خول|خولات|عرص|طيز\S*)$|fuck|shit|bitch|nigg|porn|^sex/i,LINK=/https?:|www\.|\S\.(?:com|net|org|gg|tv|me|io|co|ly|xyz|sa|link|site|shop|app)\b/i;
const link=t=>LINK.test(t),rude=t=>t.replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/(.)\1{2,}/g,'$1').split(/[^a-z\u0621-\u064a]+/i).some(w=>BADW.test(w));
// an idea goes up at once. Everyone's browser checks that Twitch signed it, so nobody can send one under another name.
// Deleting is a signed note too: it counts when it comes from a moderator, the owner, or the one who wrote the idea
let raw=null,gone=[],old=[],stat={},mods=new Set(),ok=new Map();
const boss=n=>{const l=String(n||'').toLowerCase();return l==='lrayan77'||mods.has(l)};
const card=(id,j,u)=>{if(!ok.has(id)){ok.set(id,undefined);TW.check(j,u).then(w=>{ok.set(id,w);merge()})}return ok.get(id)};
function merge(){
  if(raw===null)return;const L=[];
  for(const r of raw){const w=card('i:'+r.id,String(r.j||''),r.id.split('_')[0]);if(w)L.push({id:r.id,i:w.i,n:w.n,p:w.p,h:String(r.h||'').slice(0,60),t:String(r.t||'').slice(0,300),c:r.c,at:Math.min(+r.at||0,Date.now())})}
  const A=[...old,...L].filter(x=>x.h&&!link(x.h+' '+x.t)&&!rude(x.h+' '+x.t)),D=new Set();
  for(const g of gone){const x=A.find(x=>x.id===g.a);if(!x)continue;const w=card('g:'+g.id,String(g.j||''),g.id.slice(String(g.a).length+1));if(w&&(boss(w.n)||x.i&&w.i===x.i))D.add(g.a)}
  list=A.filter(x=>!D.has(x.id)).map(x=>({...x,s:stat[x.id]||x.s||'new'}));cards()}
let list=null,likes=[],uid='',sort='new',cat='ev',db=null,busy=false;
const pic=(p,n)=>/^https:\/\/static-cdn\.jtvnw\.net\/[\w./%-]+$/.test(p||'')?`<img class="iav" src="${esc(p)}" alt="">`:`<i class="iav" aria-hidden="true">${esc([...String(n||'?')][0].toUpperCase())}</i>`;
const btn=(id,t)=>`<button type="button" class="twb" id="${id}">${TWI}<span>${t}</span></button>`;
const signin=(to,out)=>async e=>{const b=e.currentTarget;b.disabled=true;out.textContent=T('لحظة، نوديك تويتش…','Taking you to Twitch…');try{await TW.login(to)}catch(x){out.textContent=x.message||T('ما ضبط الدخول، جرّب مرة ثانية.','Sign-in failed, please try again.');b.disabled=false}};
const user=m=>`<div class="iu">${pic(m.p,m.n)}<b dir="auto">${esc(m.n)}</b><button type="button" class="iout">${T('خروج','Sign out')}</button></div>`;
const leave=()=>{TW.out();recap();form();cards()};
// ---- recap ----
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
// followers get a month's recap once it is over (6:00 on the 1st in Riyadh), and the first one is January 2027
const FIRST='2027-01',ended=()=>{const L=[],d=new Date(Date.now()-108e5);d.setUTCDate(1);for(;;){d.setUTCMonth(d.getUTCMonth()-1);const k=d.toISOString().slice(0,7);if(k<FIRST)return L;L.push(k)}};
function recap(){
  const m=TW.me(),n=new Date(Date.now()-216e5),ks=[];for(let d=new Date(n.getFullYear(),n.getMonth(),1);key(d)>='2026-12';d.setMonth(d.getMonth()-1))ks.push(key(d)); // newest first; the owner's list starts from the current month
  const own=m&&m.n.toLowerCase()==='lrayan77'; // his channel recap; recap.html?me still asks for the owner's Google account
  if(!own){ks.splice(0,ks.length,...ended());
    if(!ks.length){RB.innerHTML=`<div class="rsoon"><b>${T('قريبًا أول ريكاب','First recap soon')}</b><span>${T('ينزل نهاية شهر يناير','Out at the end of January')}</span><p>${T('أول ريكاب لشهر يناير: ساعاتك ورسايلك وحضورك وأكثر كلمة كتبتها.','It covers January: your hours, messages, attendance and most used word.')}</p></div>`;return}}
  RB.innerHTML=`<div class="rsoon"><b>${own?T('ريكاب قناتك','Your channel recap'):T('ريكابك مع البث','Your stream recap')}</b>${m?user(m):''}<p>${own?T('ساعات بثك وعدد بثوثك وأكثر ناس تفاعلوا وكتبوا وتربصوا. ما يطلع إلا لك.','Your hours, streams, top engaged people, chatters and lurkers. Only you can see it.'):m?T('اختر الشهر وشف ساعاتك ورسايلك وحضورك وأكثر كلمة كتبتها.','Pick a month to see your hours, messages, attendance and most used word.'):T('ادخل بحسابك في تويتش، ويطلع لك شهرك معنا: ساعاتك ورسايلك وحضورك وأكثر كلمة كتبتها.','Sign in with Twitch to see your month with us: hours, messages, attendance and most used word.')}</p>${m?`<div class="rms"><select id="rmo" aria-label="${T('اختر الشهر','Pick a month')}">${ks.map(k=>`<option value="${k}">${MN[+k.slice(5)-1]} ${k.slice(0,4)}</option>`).join('')}</select><a class="rmb" id="rgo">${T('شف الريكاب','See the recap')}</a></div>`:btn('rin',T('دخول بتويتش','Sign in with Twitch'))}<p class="hint" id="rmsg" role="status">${m?'':T('ناخذ اسمك وصورتك بس، وما نقدر نسوي شيء بحسابك.','We only get your name and picture, and cannot do anything with your account.')}</p></div>`;
  const sl=$('rmo');if(sl)(sl.onchange=()=>{$('rgo').href=`recap.html${own?'?me':''}#${sl.value}`})();const b=$('rin');if(b)b.onclick=signin(PAGE+'#recap',$('rmsg'));const o=RB.querySelector('.iout');if(o)o.onclick=leave;
}
// ---- ideas ----
function form(){
  const m=TW.me(),F=$('iform');
  if(!m){F.innerHTML=`<span class="ibulb">${BULB}</span><h3>${T('عندك فكرة للبث؟','Have an idea for the stream?')}</h3><p>${T('ادخل بحسابك في تويتش عشان ترسل فكرتك ونمنع السبام.','Sign in with your Twitch account to send ideas and keep spam away.')}</p><button type="button" class="ilog" id="iin">${IN}<span>${T('دخول بتويتش','Sign in with Twitch')}</span></button><p class="ismall" id="imsg" role="status">${T('التصويت بإعجاب أو عدم إعجاب بعد الدخول','Like or dislike ideas after you sign in')}</p>`;$('iin').onclick=signin(PAGE+'#ideas',$('imsg'));return}
  F.innerHTML=`<span class="ibulb">${BULB}</span><h3>${T('وش فكرتك؟','What is your idea?')}</h3>${user(m)}<form id="ifm"><div class="ict" role="group" aria-label="${T('نوع الفكرة','Type of idea')}">${Object.entries(CT).map(([k,v])=>`<button type="button" data-c="${k}" aria-pressed="${k===cat}">${v}</button>`).join('')}</div><label for="ih">${T('الفكرة','The idea')}</label><input id="ih" maxlength="60" required autocomplete="off" dir="auto"><label for="ib">${T('التفاصيل (اختياري)','Details (optional)')}</label><textarea id="ib" maxlength="300" rows="4" dir="auto"></textarea><button class="isend">${T('أرسل الفكرة','Send the idea')}</button></form><p class="hint" id="imsg" role="status"></p>`;
  F.querySelector('.iout').onclick=leave;
  F.querySelector('.ict').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;for(const q of b.parentNode.children)q.setAttribute('aria-pressed',q===b)};
  $('ifm').onsubmit=async e=>{e.preventDefault();if(busy)return;const h=$('ih').value.trim(),t=$('ib').value.trim(),o=$('imsg');if(h.length<4){o.textContent=T('اكتب الفكرة أول.','Write the idea first.');$('ih').focus();return}
    if(link(h+' '+t)){o.textContent=T('شيل الرابط من الفكرة وأرسلها.','Please remove the link and send it again.');return}if(rude(h+' '+t)){o.textContent=T('فيها كلمة ما تنفع هنا، عدلها وأرسلها.','There is a word that is not allowed here, please change it.');return}
    busy=true;o.textContent=T('جاري الإرسال…','Sending…');
    try{await siteEnter();const u=await siteUser();
      // the signed card belongs to this browser's silent pass; if that changed, Twitch is asked again
      if(!u||u.id!==m.u){TW.out();form();$('imsg').textContent=T('انتهى دخولك، ادخل بتويتش مرة ثانية.','Your sign-in ended, please sign in again.');return}
      const day=u.id+'_'+Math.floor(Date.now()/864e5);let n=1;while(n<6&&raw?.some(r=>r.id===day+n))n++;if(n>5){o.textContent=T('أرسلت 5 أفكار اليوم، كمّل بكرة.','You sent 5 ideas today, come back tomorrow.');return}
      await db.doc('ideas/'+day+n).set({h,t:t.slice(0,300),c:cat,j:m.j,at:Date.now()});$('ifm').reset();o.textContent=T('نزلت فكرتك ✓','Your idea is up ✓')}
    catch(x){o.textContent=T('ما وصلت، جرّب بعد شوي.','Not sent, please try again shortly.')}
    finally{busy=false}};
}
const score=id=>votes(id)-votes(id+'-d'),votes=id=>likes.filter(l=>l.a===id).length;
let sure='';const lock=new Set();
function cards(){
  const me=TW.me();
  const q=($('iq').value||'').trim().toLowerCase(),A=(list||[]).filter(x=>!q||[x.h,x.t,x.n].join(' ').toLowerCase().includes(q)).sort((a,b)=>sort==='top'?score(b.id)-score(a.id)||b.at-a.at:b.at-a.at);
  $('icn').textContent=(list||[]).length;
  const h=list===null?'':A.length?A.map(x=>{const vb=(k,t)=>`<button type="button" data-v="${esc(x.id+k)}" class="${k?'dw':''}" aria-pressed="${likes.some(l=>l.a===x.id+k&&l.u===uid)}" aria-label="${t}">${UP}<b>${votes(x.id+k)}</b></button>`;return `<article class="idc${x.s==='done'?' dn':''}"><div class="idh">${pic(x.p,x.n)}<b dir="auto">${esc(x.n)}</b><span>${CT[x.c]||CT.ot}</span></div><h4 dir="auto">${esc(x.h)}</h4>${x.t?`<p dir="auto">${esc(x.t)}</p>`:''}<div class="idf">${vb('',T('أعجبتني','Like'))}${vb('-d',T('ما أعجبتني','Dislike'))}${ST[x.s]?`<em class="s-${x.s}">${ST[x.s]}</em>`:''}${me&&(boss(me.n)||x.i&&x.i===me.i)?`<button type="button" class="idel${sure===x.id?' sure':''}" data-d="${esc(x.id)}">${sure===x.id?T('أكيد تحذف؟','Delete it?'):T('حذف','Delete')}</button>`:''}</div></article>`}).join(''):`<div class="ino">${BULB}<b>${q?T('ما لقينا فكرة بهالكلام','No idea matches that'):T('للحين ما فيه أفكار','No ideas yet')}</b><p>${q?'':T('ارسل أول فكرة للبث.','Send the first idea for the stream.')}</p></div>`;
  // a new like only changes its own button; the cards are drawn again only when an idea or its words changed
  const k=h.replace(/ aria-pressed="\w+"/g,'').replace(/<b>-?\d+<\/b>/g,'');if($('il').K!==k){$('il').K=k;$('il').innerHTML=h}else hearts();
}
function hearts(){for(const b of $('il').querySelectorAll('[data-v]')){const n=String(votes(b.dataset.v)),on=String(likes.some(l=>l.a===b.dataset.v&&l.u===uid)),t=b.querySelector('b');if(t.textContent!==n)t.textContent=n;if(b.getAttribute('aria-pressed')!==on){b.setAttribute('aria-pressed',on);b.classList.toggle('pop',on==='true')}}}
$('iq').oninput=cards;$('iso').onclick=e=>{const b=e.target.closest('button');if(!b)return;sort=b.dataset.s;for(const q of b.parentNode.children)q.setAttribute('aria-pressed',q===b);cards()};
const again=()=>{TW.out();recap();form();cards();$('imsg').textContent=T('انتهى دخولك، ادخل بتويتش مرة ثانية.','Your sign-in ended, please sign in again.');$('iform').scrollIntoView({block:'center',behavior:'smooth'})};
$('il').onclick=async e=>{const d=e.target.closest('[data-d]');
  if(d){const id=d.dataset.d,m=TW.me();if(busy||!m)return;if(sure!==id){sure=id;cards();setTimeout(()=>{if(sure===id){sure='';cards()}},4000);return}
    busy=true;sure='';d.disabled=true;try{await siteEnter();const u=await siteUser();if(!u||u.id!==m.u)return again();await db.doc('gone/'+id+'_'+u.id).set({a:id,j:m.j,at:Date.now()})}catch{$('imsg').textContent=T('ما انحذفت، جرّب مرة ثانية.','Not deleted, please try again.');cards()}finally{busy=false}return}
  const b=e.target.closest('[data-v]');if(!b)return;const id=b.dataset.v,base=id.replace(/-d$/,'');if(lock.has(base))return;
  if(!TW.me()){$('imsg').textContent=T('لازم تدخل بتويتش عشان تصوّت.','Sign in with Twitch to vote.');$('iform').scrollIntoView({block:'center',behavior:'smooth'});return}
  lock.add(base);try{if(!uid){await siteEnter();uid=(await siteUser()).id}const on=likes.some(l=>l.a===id&&l.u===uid),k='likes/'+id+'_'+uid;const ot=id.endsWith('-d')?id.slice(0,-2):id+'-d';const W=[on?db.doc(k).delete():db.doc(k).set({a:id,at:Date.now()})];if(!on&&likes.some(l=>l.a===ot&&l.u===uid))W.push(db.doc('likes/'+ot+'_'+uid).delete());await Promise.all(W)}catch{$('imsg').textContent=T('ما انحفظ صوتك، جرّب مرة ثانية.','Your vote was not saved, please try again.')}finally{lock.delete(base)}};
recap();form();
claude.use('db').then(d=>{db=d;if(!d){list=[];cards();return}
  siteUser().then(u=>{uid=u?.id||'';cards()}).catch(()=>{});
  const rows=s=>s.docs.map(x=>({...x.data(),id:x.id}));
  d.collection('mods').onSnapshot(s=>{mods=new Set(s.docs.flatMap(x=>{const o=x.data();return[o.title,(/twitch\.tv\/(\w+)/i.exec(o.link||'')||[])[1]]}).filter(Boolean).map(n=>n.trim().toLowerCase()));merge()},()=>{});
  d.doc('site/ideas').onSnapshot(s=>{const v=s.exists?s.data():{};old=Array.isArray(v.l)?v.l:[];stat=v.s||{};merge()},()=>{});
  d.collection('gone').onSnapshot(s=>{gone=rows(s);merge()},()=>{});
  d.collection('ideas').onSnapshot(s=>{if(!s.docs.length&&s.metadata.fromCache)return;raw=rows(s);merge()},()=>{raw=[];merge()});
  d.collection('likes').onSnapshot(s=>{likes=s.docs.map(x=>({a:x.data().a,u:x.id.slice(String(x.data().a).length+1)}));hearts()},()=>{})});
})();
