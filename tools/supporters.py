"""Collects the month's supporters: bits and gift subs from Twitch, donations from Streamlabs.
The keys come from the repository secrets. The sign-in tokens are kept encrypted with the Twitch secret."""
import json, os, re, subprocess, sys, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

OUT = Path(sys.argv[1]); PUB = OUT / 'supporters.json'; ENC = OUT / 'state.enc'
CHANNEL = 'lrayan77'; BACK = 'https://lrayan77.github.io/connect.html'; FIRST = '2026-12'
E = lambda k: (os.environ.get(k) or '').strip()
TW = os.environ.get('TW_BASE', 'https://api.twitch.tv/helix/'); TWA = os.environ.get('TWA_BASE', 'https://id.twitch.tv/oauth2/token'); KEYS = os.environ.get('KEYS_URL', 'https://id.twitch.tv/oauth2/keys'); TOP = os.environ.get('TOP_URL', 'https://firestore.googleapis.com/v1/projects/lrayan77/databases/(default)/documents/top'); SL = os.environ.get('SL_BASE', 'https://streamlabs.com/api/v2.0/')
now = datetime.now(timezone(timedelta(hours=3)))
month = lambda d: f'{d.year}-{d.month:02d}'
problems = []

def call(url, data=None, headers=None):
    h = {'User-Agent': 'lrayan77-site', 'Accept': 'application/json', **(headers or {})}
    body = urllib.parse.urlencode(data).encode() if data else None
    with urllib.request.urlopen(urllib.request.Request(url, body, h), timeout=30) as r: return json.load(r)

def ssl(args, data):
    return subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-pass', 'env:TWITCH_SECRET', *args], input=data, capture_output=True, check=True).stdout

state = {}
if not E('TWITCH_SECRET') or not E('TWITCH_ID'):
    print('No keys yet, nothing to do.'); sys.exit(0)
if ENC.exists():
    try: state = json.loads(ssl(['-d'], ENC.read_bytes()))
    except Exception: print('The saved sign-in cannot be opened (was the secret changed?). Connect again.')
before = json.dumps(state, sort_keys=True)
pub = json.loads(PUB.read_text()) if PUB.exists() else {}
M = pub.setdefault('m', {})
def save():
    if json.dumps(state, sort_keys=True) != before: ENC.write_bytes(ssl(['-salt'], json.dumps(state).encode()))
    PUB.write_text(json.dumps(pub, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
put = lambda mn, k, rows: M.setdefault(mn, {}).__setitem__(k, sorted(rows, key=lambda x: (-x['v'], x['n'].lower()))[:50])

def streams(get, me):
    """How long he was live, per month: saved broadcasts, plus the one running now. A stream belongs to the day it began (days change at 6 am)."""
    S = pub.setdefault('s', {}); rows = []
    for v in get('videos', {'user_id': me['id'], 'type': 'archive', 'first': 100})['data']:
        t = {u: int(n) for n, u in re.findall(r'(\d+)([hms])', v['duration'])}
        rows.append((v.get('stream_id') or 'v' + v['id'], v['created_at'], t.get('h', 0) * 60 + t.get('m', 0)))
    for v in get('streams', {'user_id': me['id']})['data']:
        d = datetime.fromisoformat(v['started_at'].replace('Z', '+00:00')); rows.append((v['id'], v['started_at'], int((now - d).total_seconds() // 60)))
    for i, at, mins in rows:
        d = datetime.fromisoformat(at.replace('Z', '+00:00')).astimezone(now.tzinfo) - timedelta(hours=6); k = month(d)
        if k < FIRST or mins < 5: continue
        o = S.setdefault(k, {}).get(str(i)); S[k][str(i)] = [d.day, max(mins, o[1] if o else 0)]
    print('Streams:', {k: len(v) for k, v in S.items()})

def chat(get):
    """Pictures for the chat top. The bot reads the chat without signing in, so it has names only."""
    docs = call(TOP).get('documents', []); P = pub.setdefault('p', {}); by = {}
    for d in sorted(docs, key=lambda d: d['name'])[-2:]:
        for x in d['fields'].get('list', {}).get('arrayValue', {}).get('values', []):
            f = x['mapValue']['fields']; n, l = (str(f.get(k, {}).get('stringValue') or '').lower() for k in 'nl')
            if not l and re.fullmatch(r'[a-z0-9_]{2,25}', n): l = n
            if not l and n:  # an Arabic display name: Twitch search, taken only when the name is exactly the same and alone
                hit = [c['broadcaster_login'] for c in get('search/channels', {'query': n, 'first': 50})['data'] if c['display_name'].lower() == n]
                l = hit[0] if len(hit) == 1 else ''
            if l: by.setdefault(l, set()).update({l, n})
    try: vip = [x['mapValue']['fields']['n']['stringValue'].lower() for x in call(TOP.rsplit('/', 1)[0] + '/site/vip')['fields']['l']['arrayValue'].get('values', [])]
    except Exception: vip = []  # no list yet
    for i in range(0, len(vip), 100):
        for x in get('users', {'login': vip[i:i + 100]})['data']: P[x['login']] = x['profile_image_url'].replace('-300x300', '-150x150')
    if by:
        for x in get('users', {'login': sorted(by)[:100]})['data']:
            for q in by.get(x['login'], ()): P[q] = x['profile_image_url'].replace('-300x300', '-150x150')
    print('Chat pictures:', sum(any(q in P for q in v) for v in by.values()), 'of', len(by))

def twitch():
    ident = {'client_id': E('TWITCH_ID'), 'client_secret': E('TWITCH_SECRET')}
    if E('TWITCH_CODE'): t = call(TWA, {**ident, 'grant_type': 'authorization_code', 'code': E('TWITCH_CODE'), 'redirect_uri': BACK})
    elif state.get('tw'): t = call(TWA, {**ident, 'grant_type': 'refresh_token', 'refresh_token': state['tw']})
    else: print('Twitch: not connected yet'); return
    state['tw'] = t['refresh_token']
    H = {'Authorization': 'Bearer ' + t['access_token'], 'Client-Id': E('TWITCH_ID')}
    get = lambda p, q: call(TW + p + '?' + urllib.parse.urlencode(q, doseq=True), headers=H)
    me = call(TW + 'users', headers=H)['data'][0]
    if me['login'] != CHANNEL:
        state.pop('tw'); raise RuntimeError('signed in with another Twitch account, use ' + CHANNEL)
    # bits: Twitch keeps the whole month itself
    days = [now] + ([now.replace(day=1) - timedelta(days=1)] if now.day <= 2 else [])
    for d in days:
        if month(d) < FIRST: continue
        L = get('bits/leaderboard', {'count': 100, 'period': 'month', 'started_at': f'{month(d)}-15T12:00:00Z'})['data']
        put(month(d), 'b', [{'n': x['user_name'] or x['user_login'], 'l': x['user_login'], 'v': x['score']} for x in L if x['score'] > 0 and x['user_login'] != CHANNEL])
    # gift subs: Twitch lists the running ones, so each one is counted when it first shows up
    subs, cur = {}, ''
    while True:
        r = get('subscriptions', {'broadcaster_id': me['id'], 'first': 100, **({'after': cur} if cur else {})})
        for x in r['data']:
            if x.get('is_gift') and x.get('gifter_login') and x['gifter_login'] != 'ananonymousgifter': subs[x['user_id']] = [x['gifter_login'], x['gifter_name'] or x['gifter_login']]
        cur = (r.get('pagination') or {}).get('cursor')
        if not cur or not r['data']: break
    old = state.get('subs', {}); mn = month(now); tot = {x['l']: x for x in M.get(mn, {}).get('g', [])}
    for u, (l, n) in subs.items():
        if old.get(u) != l:
            x = tot.setdefault(l, {'n': n, 'l': l, 'v': 0}); x['v'] += 1; x['n'] = n
    state['subs'] = {u: g[0] for u, g in subs.items()}
    tot.pop(CHANNEL, None)  # his own gifts are not support from others
    put(mn, 'g', tot.values())
    # pictures of the first ten in each list
    top = [x for k in ('b', 'g') for x in M.get(mn, {}).get(k, [])[:10]]; L = sorted({x['l'] for x in top})
    if L:
        pics = {x['login']: x['profile_image_url'].replace('-300x300', '-150x150') for x in get('users', {'login': L})['data']}
        for x in top:
            if x['l'] in pics: x['u'] = pics[x['l']]
    pub['cid'] = E('TWITCH_ID')  # the app's public number, which every Twitch sign-in link shows; the secret never leaves this job
    try: streams(get, me)
    except Exception as e: problems.append(f'streams: {type(e).__name__} {e}')
    try: pub['bd'] = {b['set_id']: [[v['id'], v['title'], v['image_url_4x']] for v in b['versions']] for b in get('chat/badges', {'broadcaster_id': me['id']})['data']}  # the channel's own badges: id = months
    except Exception as e: problems.append(f'badges: {type(e).__name__} {e}')
    try: pub['jwks'] = call(KEYS)
    except Exception as e: problems.append(f'keys: {type(e).__name__} {e}')
    try: chat(get)
    except Exception as e: problems.append(f'chat pictures: {type(e).__name__} {e}')
    print('Twitch: ok', len(M.get(mn, {}).get('b', [])), 'bits,', len(subs), 'gifts running')

def streamlabs():
    ident = {'client_id': E('STREAMLABS_ID'), 'client_secret': E('STREAMLABS_SECRET'), 'redirect_uri': BACK}
    if E('STREAMLABS_CODE') and E('STREAMLABS_ID'):
        t = call(SL + 'token', {**ident, 'grant_type': 'authorization_code', 'code': E('STREAMLABS_CODE')}); state['sl'] = {'a': t['access_token'], 'r': t.get('refresh_token')}
    own = E('STREAMLABS_TOKEN')  # "Your API Access Token" from his Streamlabs settings: opens the old list only, 20 donations, no paging
    if own:
        L = call(SL.replace('v2.0/', '') + 'donations?' + urllib.parse.urlencode({'access_token': own}))['donations']; seen = state.setdefault('dn', []); new = 0
        for x in L:
            mn = x['created_at'][:7]; n = str((x.get('donator') or {}).get('name') or '').strip()[:40]
            if x['id'] in seen or mn < FIRST or not n or x['currency'] != 'USD': continue
            seen.append(x['id']); new += 1; rows = {y['l']: y for y in M.get(mn, {}).get('d', [])}
            y = rows.setdefault(n.lower(), {'n': n, 'l': n.lower(), 'v': 0}); y['v'] = round(y['v'] + float(x['amount']), 2); put(mn, 'd', rows.values())
        del seen[:-500]; print('Streamlabs: ok', len(L), 'in the list,', new, 'new'); return
    if not state.get('sl'): print('Streamlabs: not connected yet'); return
    def page(q):
        ask = lambda: call(SL + 'donations?' + urllib.parse.urlencode(q), headers={'Authorization': 'Bearer ' + state['sl']['a']})['data']
        try: return ask()
        except urllib.error.HTTPError as e:
            if e.code != 401 or not state['sl'].get('r'): raise
            t = call(SL + 'token', {**ident, 'grant_type': 'refresh_token', 'refresh_token': state['sl']['r']}); state['sl'] = {'a': t['access_token'], 'r': t.get('refresh_token') or state['sl']['r']}
            return ask()
    keep = max(FIRST, month(now.replace(day=1) - timedelta(days=1))); T, seen, q = {}, set(), {'limit': 100, 'currency': 'USD'}
    for _ in range(40):
        L = page(q); fresh = [x for x in L if x['donation_id'] not in seen]
        for x in fresh:
            seen.add(x['donation_id']); c = str(x['created_at']); d = datetime.fromtimestamp(int(c), now.tzinfo) if c.isdigit() else datetime.fromisoformat(c.replace('Z', '+00:00')).astimezone(now.tzinfo)
            n = str(x.get('name') or '').strip()[:40]
            if month(d) >= keep and n:
                r = T.setdefault(month(d), {}).setdefault(n.lower(), {'n': n, 'l': n.lower(), 'v': 0}); r['v'] = round(r['v'] + float(x['amount']), 2)
        if len(L) < 100 or not fresh or month(d) < keep: break
        q['before'] = L[-1]['donation_id']
    for mn, rows in T.items(): put(mn, 'd', rows.values())
    print('Streamlabs: ok', len(seen), 'donations read')

for name, job in (('Twitch', twitch), ('Streamlabs', streamlabs)):
    try: job()
    except urllib.error.HTTPError as e: problems.append(f'{name}: {e.code} {e.read()[:200].decode(errors="replace")}')
    except Exception as e: problems.append(f'{name}: {type(e).__name__} {e}')
# a donor who is already known from bits or gifts gets the same picture
known = {q: x['u'] for m in M.values() for k in ('b', 'g') for x in m.get(k, []) if x.get('u') for q in (x['l'], x['n'].lower())}
for m in M.values():
    for x in m.get('d', []):
        if x['l'].lstrip('@') in known: x['u'] = known[x['l'].lstrip('@')]
save()
for p in problems: print('PROBLEM', p)
sys.exit(1 if problems else 0)
