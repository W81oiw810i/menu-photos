"""Новые фото блюд от ресторана -> QR-меню + таблица Яндекса.

Запуск из корня репозитория:
  python3 tools/new_photos.py <папка с фото> [<Salsa импорт в Яндекс.xlsx>] [--dry]

Что делает:
1. Для каждого фото в папке ищет блюдо в src/menu.json по имени файла
   (точное совпадение с английским названием, затем tools/photo_aliases.json,
   затем похожее название - такие помечаются "проверить").
2. Уже загруженные фото (по содержимому, tools/photo_log.json) пропускает -
   папку можно пополнять и запускать скрипт снова.
3. Сжимает до 800 px, кладёт в salsa/NNN_slug[_vN].jpg (новое имя = сброс кэша),
   меняет поле "i" в src/menu.json и во всех salsa-menu*/index.html.
4. Если передана таблица Яндекса - в столбец "Фото" каждой строки пишет
   постоянную ссылку на текущее фото блюда из меню (сверка по "Название EN").
5. Печатает отчёт: что подключено, чего нет в меню.
"""
import sys, os, re, json, glob, hashlib, difflib
from PIL import Image, ImageOps

RAW = 'https://raw.githubusercontent.com/W81oiw810i/menu-photos/main/salsa/'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
DRY = '--dry' in sys.argv
folder = args[0]
xlsx = args[1] if len(args) > 1 else None

m = json.load(open('src/menu.json', encoding='utf-8'))
aliases = {k: v for k, v in json.load(open('tools/photo_aliases.json', encoding='utf-8')).items() if k != '_'}
log_path = 'tools/photo_log.json'
log = json.load(open(log_path, encoding='utf-8')) if os.path.exists(log_path) else {}

norm = lambda s: re.sub(r'\s+', ' ', s.lower().replace('&', 'and')).strip(' .')
by_e = {norm(it['e']): k for k, it in enumerate(m['items'])}

def find(name):
    key = norm(name)
    if key in aliases:
        a = aliases[key]
        if a is None: return None, None, 'нет в меню'
        e, cx = (a['e'], a.get('cx', 0.5)) if isinstance(a, dict) else (a, 0.5)
        return by_e[norm(e)], cx, 'по словарю'
    if key in by_e: return by_e[key], 0.5, 'точно'
    for cand in (key.rstrip('s'), key + 's'):
        if cand in by_e: return by_e[cand], 0.5, 'точно'
    near = difflib.get_close_matches(key, by_e.keys(), n=1, cutoff=0.82)
    if near: return by_e[near[0]], 0.5, 'похоже - проверить'
    return None, None, 'не найдено - добавить в photo_aliases.json'

def new_name(k, it):
    slug = re.sub(r'[^a-z0-9]+', '-', it['e'].lower()).strip('-')
    base, n = f'{k+1:03d}_{slug}', 1
    F = base + '.jpg'
    while os.path.exists('salsa/' + F) or F == it['i']:
        n += 1; F = f'{base}_v{n}.jpg'
    return F

done, missing, skipped = [], [], []
pages = {f: open(f, encoding='utf-8').read() for f in glob.glob('salsa-menu*/index.html')}
for fn in sorted(os.listdir(folder)):
    if not fn.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): continue
    path = os.path.join(folder, fn)
    h = hashlib.sha1(open(path, 'rb').read()).hexdigest()
    name = os.path.splitext(fn)[0]
    if h in log: skipped.append((fn, log[h]['photo'])); continue
    k, cx, how = find(name)
    if k is None: missing.append((fn, how)); continue
    it = m['items'][k]; old = it['i']; F = new_name(k, it)
    if not DRY:
        im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
        w, hh = im.size
        if w / hh > 1.6:  # слишком широкое - режем до 4:3 вокруг блюда
            nw = int(hh * 4 / 3); x = min(max(int(w * cx - nw / 2), 0), w - nw)
            im = im.crop((x, 0, x + nw, hh))
        im.thumbnail((800, 800)); im.save('salsa/' + F, 'JPEG', quality=82, optimize=True)
        it['i'] = F
        for f, s in pages.items():
            if old:
                n = s.count(f'"i":"{old}"')
                assert n == 1, (f, old, n)
                pages[f] = s.replace(f'"i":"{old}"', f'"i":"{F}"')
            else:  # у блюда не было фото
                pat = re.compile(r'("e":' + re.escape(json.dumps(it['e'], ensure_ascii=False)) + r',(?:(?!"e":).)*?"i":)""')
                pages[f], n = pat.subn(lambda mm: mm.group(1) + f'"{F}"', s, count=1)
                assert n == 1, (f, it['e'])
        log[h] = {'file': fn, 'dish': it['e'], 'photo': F}
    done.append((fn, it['e'], it['n'], old, F, how))

if not DRY:
    json.dump(m, open('src/menu.json', 'w', encoding='utf-8'), ensure_ascii=False)
    for f, s in pages.items(): open(f, 'w', encoding='utf-8').write(s)
    json.dump(log, open(log_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print(f'\nПодключено к меню: {len(done)}')
for fn, e, n, old, F, how in done: print(f'  {fn}  ->  {e} / {n}  [{how}]  {old or "(без фото)"} -> {F}')
if skipped:
    print(f'\nУже были загружены раньше: {len(skipped)}')
    for fn, F in skipped: print(f'  {fn} ({F})')
if missing:
    print(f'\nНе подключено: {len(missing)}')
    for fn, why in missing: print(f'  {fn}  - {why}')

if xlsx and not DRY:
    import openpyxl
    wb = openpyxl.load_workbook(xlsx); ws = wb.active
    hdr = [c.value for c in ws[1]]
    cF, cE = hdr.index('Фото') + 1, hdr.index('Название EN (не загружать)') + 1
    photo_by_e = {norm(it['e']): it['i'] for it in m['items']}
    changed = 0
    for r in range(2, ws.max_row + 1):
        e = ws.cell(r, cE).value
        if not e: continue
        f = photo_by_e.get(norm(e))
        url = RAW + f if f else None
        if url and ws.cell(r, cF).value != url:
            ws.cell(r, cF).value = url; changed += 1
    wb.save(xlsx)
    print(f'\nТаблица Яндекса: обновлено ссылок {changed}')
