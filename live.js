// The stream inside the site: the Twitch player with its chat beside it. Both load only when they are needed.
(()=>{
const B=document.getElementById('lvbox');if(!B)return;
const CH='lrayan77',P=location.hostname,EN=document.documentElement.lang==='en',T=(a,e)=>EN?e:a,TV='https://www.twitch.tv/'+CH,$=q=>B.querySelector(q);
const I=(d,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${x}>${d}</svg>`;
const CHAT=I('<path d="M4 5h16v11H10l-5 4v-4H4zM8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>'),OUT=I('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),SHARE=I('<circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M8.200 10.800l7.600-4.500M8.200 13.200l7.600 4.500"/>'),MAN=I('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>'),STAR=I('<path d="M12 3l2.200 6.300L20.500 11.500l-6.300 2.200L12 20l-2.200-6.300L3.500 11.500l6.300-2.200z"/>');
B.innerHTML=`<section class="lx" aria-label="${T('البث','Stream')}"><div class="lp"><div class="lsc"><div class="lof" hidden><span><i lang="en">OFFLINE</i><b>${T('البث مقفل الحين','The stream is offline')}</b></span></div></div>
<div class="lin"><span class="lav"><img src="icon.png" alt=""><em></em></span><div class="lt"><b class="ln" dir="ltr">lRayan77</b><p class="lti" dir="auto"></p><p class="lga" dir="auto"></p><span class="lvw" hidden>${I('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>')}<b></b><span>${T('مشاهد','viewers')}</span></span></div><div class="lac"><a class="lsu" href="https://www.twitch.tv/subs/${CH}?no-mobile-redirect=true" target="_blank" rel="noopener">${STAR}<span>${T('اشتراك','Subscribe')}</span></a><div class="lr"><a class="lfo" href="${TV}" target="_blank" rel="noopener">${MAN}<b></b><span>${T('متابع','followers')}</span></a><button type="button" class="lsh">${SHARE}<span>${T('مشاركة','Share')}</span></button><a class="lou" href="${TV}" target="_blank" rel="noopener" aria-label="${T('افتح القناة في تويتش','Open the channel on Twitch')}">${OUT}</a></div></div></div></div>
<div class="lc"><div class="lh"><i>${CHAT}</i><div><b>${T('شات البث','Stream chat')}</b><small></small></div><a href="https://www.twitch.tv/popout/${CH}/chat?popout=" target="_blank" rel="noopener" aria-label="${T('افتح الشات في تويتش','Open the chat on Twitch')}">${OUT}</a></div><div class="lcb"><div class="lno"><i>${CHAT}</i><b>${T('الشات يفتح لحاله وقت البث','The chat opens by itself when the stream is on')}</b><button type="button">${T('افتحه الحين','Open it now')}</button></div></div></div></section>`;
const ask=k=>fetch('https://decapi.me/twitch/'+k+'/'+CH,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>t.trim()).catch(()=>'');
let on,seen=false,chat=false;
const frame=(box,src,title)=>{const f=document.createElement('iframe');f.src=src;f.title=title;f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;box.append(f)};
function openChat(){if(chat)return;chat=true;$('.lno').hidden=true;frame($('.lcb'),`https://www.twitch.tv/embed/${CH}/chat?parent=${P}&darkpopout`,T('شات تويتش','Twitch chat'))}
// true: live, false: offline, null: could not ask, so Twitch's own player says it
function show(v){
  if(v===on||v===null&&on!==undefined)return;on=v;const s=$('.lsc'),f=s.querySelector('iframe');
  $('.lx').classList.toggle('on',v===true);$('.lav em').textContent=v?T('مباشر','LIVE'):v===false?T('مقفل','OFFLINE'):'';$('.lh small').textContent=v?T('مباشر الحين','Live now'):v===false?T('البث مقفل','Offline'):'';
  $('.lof').hidden=v!==false;if(v===false)f?.remove();else if(!f)frame(s,`https://player.twitch.tv/?channel=${CH}&parent=${P}&muted=true&autoplay=${v===true}`,T('بث تويتش','Twitch stream'));
  if(v)openChat()}
// the same check as the site's own live mark: Twitch keeps a small picture of a channel only while it is live
let miss=0;// how many are watching now: only during a stream, asked for once a minute
async function eyes(){const e=$('.lvw');if(on!==true){e.hidden=true;return}const n=await ask('viewercount');if(on!==true||!/^\d+$/.test(n))return;e.querySelector('b').textContent=Number(n).toLocaleString('en-US');e.hidden=false}
async function look(){let v=null;try{const q=await fetch(`https://static-cdn.jtvnw.net/previews-ttv/live_user_${CH}-80x45.jpg`,{cache:'no-store',redirect:'manual'});v=q.type==='opaqueredirect'||q.status===404?false:q.ok?true:null}catch{}
  if(on&&v===false&&++miss<2)return;miss=0;show(v);eyes()}
const bad=t=>!t||t.length>160||/^(?:error|\[|user not|no user|an error|internal|too many)/i.test(t);
async function info(){const [t,g,n]=await Promise.all(['title','game','followcount'].map(ask));if(!bad(t))$('.lti').textContent=t;if(!bad(g))$('.lga').textContent=g;if(/^\d+$/.test(n)){$('.lfo b').textContent=Number(n).toLocaleString('en-US')}}
$('.lno button').onclick=openChat;
$('.lsh').onclick=async e=>{const s=e.currentTarget.querySelector('span'),o=s.textContent;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'lRayan77',url:TV});else{await navigator.clipboard.writeText(TV);s.textContent=T('انتسخ الرابط','Link copied');setTimeout(()=>s.textContent=o,1800)}}catch{}};
new IntersectionObserver((E,O)=>{if(E.some(x=>x.isIntersecting)){O.disconnect();seen=true;look();info()}},{rootMargin:'500px'}).observe(B);
setInterval(()=>{if(seen&&!document.hidden)look()},6e4);setInterval(()=>{if(seen&&!document.hidden)info()},3e5);
})();
