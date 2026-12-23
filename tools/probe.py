# how the old Streamlabs list pages; prints counts, currencies and dates only
import os, json, urllib.request, urllib.error, urllib.parse, collections
t = os.environ.get('STREAMLABS_TOKEN', '').strip()
def ask(**q):
    u = 'https://streamlabs.com/api/donations?' + urllib.parse.urlencode({**q, 'access_token': t})
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'lrayan77-site', 'Accept': 'application/json'}), timeout=20) as r: return json.load(r)['donations']
A = ask(); ids = [x['id'] for x in A]
def say(n, L): print('OUT', n, len(L), 'overlap', len({x['id'] for x in L} & set(ids)), 'from', L[-1]['created_at'] if L else '', 'to', L[0]['created_at'] if L else '', dict(collections.Counter(x['currency'] for x in L)))
say('first', A); print('OUT sorted', ids == sorted(ids, reverse=True), 'amount has only digits', all(x['amount'].replace('.', '').isdigit() for x in A))
print('OUT months', dict(sorted(collections.Counter(x['created_at'][:7] for x in A).items())))
d = [x['created_at'] for x in A]; v = [float(x['amount']) for x in A]
print('OUT order: date up', d == sorted(d), 'date down', d == sorted(d, reverse=True), 'amount down', v == sorted(v, reverse=True), 'amount up', v == sorted(v), 'id up', ids == sorted(ids))
for n, q in (('sort', {'sort': 'created_at', 'order': 'desc'}), ('date', {'start_date': '2026-10-01', 'date_from': '2026-10-01', 'from': '2026-10-01'}), ('count', {'count': 100, 'per_page': 100})):
    try: L = ask(**q); print('OUT', n, len(L), 'same', [x['id'] for x in L] == ids, max(x['created_at'] for x in L) if L else '')
    except urllib.error.HTTPError as e: print('OUT', n, e.code)
for u in ('https://streamlabs.com/api/v1.0/socket/token', 'https://streamlabs.com/api/events', 'https://streamlabs.com/api/tips'):
    try:
        with urllib.request.urlopen(urllib.request.Request(u + '?' + urllib.parse.urlencode({'access_token': t}), headers={'User-Agent': 'lrayan77-site', 'Accept': 'application/json'}), timeout=20) as r: print('OUT', u, r.status, r.headers.get('content-type'))
    except urllib.error.HTTPError as e: print('OUT', u, e.code)
