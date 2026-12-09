"""Set / replace a dish photo in every menu version.
usage (from repo root): python3 tools/set_photo.py <image> "<English dish name>"
- resizes to max 800px, saves salsa/<NNN>_<slug>.jpg (new name busts the cache)
- updates src/menu.json and the "i" field in every salsa-menu*/index.html
"""
import sys, json, glob, re
from PIL import Image
src, ename = sys.argv[1], sys.argv[2]
m = json.load(open('src/menu.json'))
hits = [(k, it) for k, it in enumerate(m['items']) if it['e'].lower() == ename.lower()]
assert len(hits) == 1, [it['e'] for it in m['items'] if ename.split()[0].lower() in it['e'].lower()]
k, it = hits[0]; old = it['i']
slug = re.sub(r'[^a-z0-9]+', '-', it['e'].lower()).strip('-')
F = f'{k+1:03d}_{slug}.jpg'
if F == old: F = F[:-4] + '_v2.jpg'
im = Image.open(src).convert('RGB'); im.thumbnail((800, 800)); im.save('salsa/' + F, 'JPEG', quality=82, optimize=True)
it['i'] = F; json.dump(m, open('src/menu.json', 'w'), ensure_ascii=False)
pat = re.compile(r'("e":' + re.escape(json.dumps(it['e'], ensure_ascii=False)) + r',"d":"(?:[^"\\]|\\.)*","p":\d+,"v":(?:\[\]|\[.*?\]\]),"i":)"[^"]*"')
for f in glob.glob('salsa-menu*/index.html'):
    s = open(f).read(); s2, n = pat.subn(lambda mm: mm.group(1) + '"' + F + '"', s); open(f, 'w').write(s2); print(f, n)
print(it['e'], it['p'], old, '->', F)
