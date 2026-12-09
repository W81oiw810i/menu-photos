"""Set the RU/EN/TH description of a dish in every menu version.
usage (from repo root): python3 tools/set_desc.py "<English dish name>" desc.json
desc.json = {"d": "...ru...", "de": "...en...", "dt": "...th..."}  (use \\n between bullet lines)
"""
import json, glob, sys
E, D = sys.argv[1], json.load(open(sys.argv[2]))
m = json.load(open('src/menu.json')); it = [x for x in m['items'] if x['e'] == E][0]
old = {k: it[k] for k in D}; it.update(D); json.dump(m, open('src/menu.json', 'w'), ensure_ascii=False)
for f in glob.glob('salsa-menu*/index.html'):
    s = open(f).read()
    for k in D:
        a = '"' + k + '":' + json.dumps(old[k], ensure_ascii=False)
        assert s.count(a) == 1, (f, k, s.count(a))
        s = s.replace(a, '"' + k + '":' + json.dumps(D[k], ensure_ascii=False))
    open(f, 'w').write(s); print('ok', f)
