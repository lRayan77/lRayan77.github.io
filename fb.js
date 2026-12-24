// Connects the pages to Firebase and gives them the small set of calls they use:
// claude.use('db' | 'user' | 'assets'), plus siteSrc, siteLogin, siteLogout, siteUser and siteSend.
(() => {
const V = 'https://www.gstatic.com/firebasejs/13.5.0/';
const CONFIG = {
  apiKey: 'AIzaSyDOZJKza1UwNpkyM8QcTS3d_S9eKSwmNpE',
  authDomain: 'lrayan77.firebaseapp.com',
  projectId: 'lrayan77',
  storageBucket: 'lrayan77.firebasestorage.app',
  messagingSenderId: '39092118304',
  appId: '1:39092118304:web:1c93d552a87d7adebdad45'
};
const ready = (async () => {
  const [a, au, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(V + 'firebase-' + n + '.js')));
  const app = a.initializeApp(CONFIG), auth = au.getAuth(app);
  const fs = f.initializeFirestore(app, { ignoreUndefinedProperties: true });
  await auth.authStateReady();
  return { au, auth, f, fs };
})();
ready.catch(() => {});

const CODE = { 'permission-denied': 'invalid_argument', 'resource-exhausted': 'quota_exceeded' };
const fail = e => ({ code: CODE[e?.code] || e?.code || 'unavailable', message: String(e?.message || '') });
const go = async fn => { const x = await ready; try { return await fn(x); } catch (e) { throw fail(e); } };
const wrap = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache } });
const listen = ({ f }, ref, map, next, error) => f.onSnapshot(ref, { includeMetadataChanges: true }, s => next(map(s)), e => error?.(fail(e)));

const doc = p => ({
  get: () => go(async ({ f, fs }) => wrap(await f.getDoc(f.doc(fs, p)))),
  set: v => go(({ f, fs }) => f.setDoc(f.doc(fs, p), v)),
  update: v => go(({ f, fs }) => f.updateDoc(f.doc(fs, p), v)),
  delete: () => go(({ f, fs }) => f.deleteDoc(f.doc(fs, p))),
  onSnapshot: (next, error) => { ready.then(x => listen(x, x.f.doc(x.fs, p), wrap, next, error), e => error?.(fail(e))); }
});
const collection = p => ({
  add: v => go(({ f, fs }) => f.addDoc(f.collection(fs, p), v)),
  onSnapshot: (next, error) => {
    ready.then(x => listen(x, x.f.collection(x.fs, p), s => ({ docs: s.docs.map(wrap), metadata: { fromCache: s.metadata.fromCache } }), next, error), e => error?.(fail(e)));
  }
});

// ---------- pictures: small JPEGs kept in the database, remembered by the browser after the first visit ----------
const JPG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
async function shrink(blob) {
  let b;
  try { b = await createImageBitmap(blob); } catch { throw { code: 'unsupported_type', message: 'ما قدرنا نفتح هالصورة، جرّب صورة ثانية.' }; }
  for (let side = 1100, q = .82; side > 300; side *= .8, q -= .04) {
    const k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    const d = c.toDataURL('image/jpeg', q);
    if (d.length < 450000) return d;
  }
  throw { code: 'unsupported_type', message: 'الصورة كبيرة، جرّب وحدة أصغر.' };
}
const pics = new Map();
const blank = id => 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#' + id;
const keep = async (id, d) => { try { await (await caches.open('site-pictures')).put('/pictures/' + id, new Response(d)); } catch {} };
async function data(id) {
  try { const r = await (await caches.open('site-pictures')).match('/pictures/' + id); if (r) return await r.text(); } catch {}
  const s = await doc('img/' + id).get(), d = s.exists ? s.data().d : '';
  if (!JPG.test(d)) return '';
  keep(id, d); return d;
}
async function show(id) {
  try {
    const d = await data(id); if (!d) return;
    const u = URL.createObjectURL(await (await fetch(d)).blob()); pics.set(id, u);
    for (const i of document.images) if (i.src.endsWith('#' + id)) i.src = u;
  } catch { pics.delete(id); }
}
window.siteSrc = id => { const p = pics.get(id); if (p) return p; if (p === undefined) { pics.set(id, ''); show(id); } return blank(id); };
window.sitePic = data;
const assets = {
  async upload(blob) {
    const d = await shrink(blob), id = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, '0')).join('');
    await doc('img/' + id).set({ d }); keep(id, d); return { id };
  },
  async delete(id) { await doc('img/' + id).delete(); try { await (await caches.open('site-pictures')).delete('/pictures/' + id); } catch {} }
};

// ---------- who is here: the security rules decide, this only asks them ----------
let admin;
const isAdmin = () => admin ??= (async () => {
  // editing is offered only on the pages made for it (admin.html and bot.html)
  if (!window.SITE_ADMIN) return false;
  const { auth } = await ready; if (!auth.currentUser) return false;
  try { await doc('private/ping').get(); return true; } catch { return false; }
})();
// a visitor's silent pass never counts as a sign-in on the owner's pages
const who = a => a?.currentUser && !(window.SITE_ADMIN && a.currentUser.isAnonymous);
window.siteUser = async () => { const { auth } = await ready; return who(auth) ? { id: auth.currentUser.uid, email: auth.currentUser.email } : null; };
// Safari opens the Google window only straight from the tap, so nothing is awaited before it
let live; ready.then(x => { live = x; }, () => {});
const popup = ({ au, auth }) => { const p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return au.signInWithPopup(auth, p); };
window.siteLogin = () => (live ? popup(live) : ready.then(popup)).then(() => { admin = undefined; return isAdmin(); });
window.siteIn = () => !!who(live?.auth);
// followers send and like without an account: the browser gets a silent pass. Google is asked only if that is switched off in Firebase
let noPass = false;
window.siteEnter = () => {
  if (siteIn()) return Promise.resolve();
  if (noPass) return siteLogin();
  return ready.then(({ au, auth }) => au.signInAnonymously(auth)).catch(e => {
    if (!/operation-not-allowed|admin-restricted/.test(e?.code || '')) throw e;
    noPass = true; return siteLogin();
  });
};
// says in plain words why signing in failed
window.siteWhy = e => ({
  'auth/unauthorized-domain': 'أضف lrayan77.github.io في Firebase: Authentication ثم Settings ثم Authorized domains.',
  'auth/operation-not-allowed': 'فعّل الدخول بقوقل في Firebase: Authentication ثم Sign-in method.',
  'auth/configuration-not-found': 'فعّل الدخول بقوقل في Firebase: Authentication ثم Sign-in method.',
  'auth/popup-blocked': 'المتصفح منع نافذة الدخول، اضغط الزر مرة ثانية.',
  'auth/popup-closed-by-user': 'انقفلت نافذة الدخول قبل ما تكمل.',
  'auth/network-request-failed': 'فيه مشكلة بالاتصال، جرّب مرة ثانية.'
}[e?.code] || 'ما تم تسجيل الدخول.') + ' (' + (e?.code || String(e?.message || e).slice(0, 160)) + ')';
window.siteLogout = async () => { const { au, auth } = await ready; await au.signOut(auth); admin = undefined; };
// a follower's recap waits in the inbox, one per person per year, until the owner accepts it
window.siteSend = async (title, note, blob, year) => {
  await siteEnter(); const u = await siteUser(); if (!u) throw { code: 'invalid_argument' };
  let id = u.id + '_' + year;
  // drawings have five waiting places each, so a new one never replaces one still waiting
  if (year === 2099) {
    const free = n => doc('inbox/' + id + (n ? '_' + n : '')).get().then(s => !s.exists);
    let n = 0;
    try { while (n < 5 && !await free(n)) n++; } catch (e) { if (e.code !== 'invalid_argument') throw e; n = 0; }
    if (n > 4) throw { code: 'unsupported_type', message: 'عندك 5 أعمال تنتظر الموافقة. انتظر لين تراجعها الإدارة وارفع بعدها.' };
    if (n) id += '_' + n;
  }
  await doc('inbox/' + id).set({ title, note, year, d: typeof blob === 'string' ? blob : await shrink(blob), at: Date.now() });
};
const db = { doc, collection }, user = { can: isAdmin };
window.claude = { use: async n => { try { await ready; } catch { return null; } return { db, user, assets }[n] || null; } };
})();
