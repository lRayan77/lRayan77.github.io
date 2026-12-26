// Sign in with Twitch: only the name and the picture. Used by the recap and the ideas.
window.TW=(()=>{
const DATA='https://raw.githubusercontent.com/lRayan77/lrayan77.github.io/data/supporters.json',BACK='https://lrayan77.github.io/login.html';let d;
const data=()=>d??=fetch(DATA).then(r=>r.ok?r.json():{}).catch(()=>({}));
const me=()=>{try{const m=JSON.parse(localStorage.getItem('tw_me')||'null');return m&&/^\d+$/.test(m.i)&&Date.now()-m.at<2592e6?m:null}catch{return null}};
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function login(to){
  const c=(await data()).cid;if(!/^\w{10,60}$/.test(c||''))throw Error('الدخول بتويتش ما انربط للحين.');
  await siteEnter();const u=await siteUser();if(!u)throw Error('ما ضبط الدخول، جرّب مرة ثانية.');
  const s=rnd();localStorage.setItem('tw_st',JSON.stringify({s,n:u.id,c,to}));
  location.href='https://id.twitch.tv/oauth2/authorize?'+new URLSearchParams({response_type:'id_token',client_id:c,redirect_uri:BACK,scope:'openid',state:s,nonce:u.id,claims:JSON.stringify({id_token:{preferred_username:null,picture:null}})})}
const out=()=>{try{localStorage.removeItem('tw_me')}catch{}};
// the owner's page checks that Twitch really signed the card, for this site and this sender
async function check(j,uid){
  try{const [h,p,s]=j.split('.'),b=x=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),J=x=>JSON.parse(new TextDecoder().decode(b(x))),H=J(h),c=J(p),D=await data(),k=(D.jwks?.keys||[]).find(k=>k.kid===H.kid);
    if(!k||H.alg!=='RS256'||c.iss!=='https://id.twitch.tv/oauth2'||![].concat(c.aud).includes(D.cid)||c.nonce!==uid)return null;
    const key=await crypto.subtle.importKey('jwk',{kty:k.kty,n:k.n,e:k.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b(s),new TextEncoder().encode(h+'.'+p))?{i:c.sub,n:String(c.preferred_username||'').slice(0,40),p:/^https:\/\/static-cdn\.jtvnw\.net\/[\w./%-]+$/.test(c.picture||'')?c.picture:''}:null}catch{return null}}
return{data,me,login,out,check}})();
