# how the old Streamlabs list pages; prints counts, currencies and dates only
import os, json, urllib.request, urllib.error, urllib.parse, collections
t = os.environ.get('STREAMLABS_TOKEN', '').strip()
def ask(**q):
    u = 'https://streamlabs.com/api/donations?' + urllib.parse.urlencode({**q, 'access_token': t})
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'lrayan77-site', 'Accept': 'application/json'}), timeout=20) as r: return json.load(r)['donations']
A = ask(); ids = [x['id'] for x in A]
def say(n, L): print('OUT', n, len(L), 'overlap', len({x['id'] for x in L} & set(ids)), 'from', L[-1]['created_at'] if L else '', 'to', L[0]['created_at'] if L else '', dict(collections.Counter(x['currency'] for x in L)))
say('first', A); print('OUT sorted', ids == sorted(ids, reverse=True), 'amount has only digits', all(x['amount'].replace('.', '').isdigit() for x in A))
for n, q in (('limit100', {'limit': 100}), ('page2', {'page': 2}), ('before', {'before': ids[-1]}), ('offset', {'offset': 20}), ('after', {'after': ids[-1]}), ('usd', {'currency': 'USD'})):
    try: say(n, ask(**q))
    except urllib.error.HTTPError as e: print('OUT', n, e.code)
