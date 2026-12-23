# short check of which Streamlabs door accepts the token; prints shapes only, never values
import os, json, urllib.request, urllib.error
t = os.environ.get('STREAMLABS_TOKEN', '').strip()
print('token length', len(t), 'socket type' if t.startswith('eyJ') else 'short type')
def shape(v, d=0): return {k: shape(x, d+1) for k, x in v.items()} if isinstance(v, dict) and d < 4 else [len(v), shape(v[0], d+1)] if isinstance(v, list) and v else type(v).__name__
for u, h in (('https://streamlabs.com/api/donations?limit=5&access_token=' + t, {}), ('https://www.twitchalerts.com/api/donations?limit=5&access_token=' + t, {}), ('https://streamlabs.com/api/v1.0/donations?limit=5', {'Authorization': 'Bearer ' + t}), ('https://streamlabs.com/api/v2.0/user', {'Authorization': 'Bearer ' + t})):
    n = u.split('?')[0]
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'lrayan77-site', 'Accept': 'application/json', **h}), timeout=20) as r:
            b = r.read().decode(errors='replace')
            try: print(n, r.status, json.dumps(shape(json.loads(b))))
            except ValueError: print(n, r.status, 'not json', len(b))
    except urllib.error.HTTPError as e: print(n, e.code)
    except Exception as e: print(n, type(e).__name__)
