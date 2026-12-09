import base64,io,json
from PIL import Image
s=open('page5.html',encoding='utf-8').read()

m=json.load(open('menu.json')); emb={}
for it in m['items']:
    if it['i'] and it['i'] not in emb:
        im=Image.open('out/фото/'+it['i']).convert('RGB'); im.thumbnail((360,360)); b=io.BytesIO(); im.save(b,'JPEG',quality=72)
        emb[it['i']]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
for _f in ['promo_icecream_v2.jpg','promo_icecream_sq.jpg','promo_margarita_v3.jpg']:
    im=Image.open('out/фото/'+_f);im.thumbnail((720,720));bb=io.BytesIO();im.save(bb,'JPEG',quality=78);emb[_f]='data:image/jpeg;base64,'+base64.b64encode(bb.getvalue()).decode()
pv=s.replace('__MENU__',json.dumps(m,ensure_ascii=False,separators=(',',':'))).replace('const MENU=','const EMB='+json.dumps(emb)+';\nconst MENU=',1)
pv=pv.replace('const pimg=f=>CONFIG.img+f;','const pimg=f=>EMB[f];')
pv=pv.replace('const img=it=>it.i?CONFIG.img+it.i:"";','const img=it=>it.i?EMB[it.i]:"";').replace('return it?CONFIG.img+it.i:""','return it?EMB[it.i]:""')
css=open('/home/claude/menu-photos/assets/ui.css').read()
for f in ['Phosphor.woff2','Phosphor-Fill.woff2','onest-cyrillic-wght-normal.woff2','onest-latin-wght-normal.woff2']:
    css=css.replace(f'url("{f}")','url(data:font/woff2;base64,'+base64.b64encode(open('/home/claude/menu-photos/assets/'+f,'rb').read()).decode()+')')
old='<link rel="preload" href="../assets/Phosphor.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="../assets/ui.css">'
assert old in pv and 'return it?EMB' not in s
pv=pv.replace(old,'<style>'+css+'</style>')
for f in ['pjs-latin','pjs-latin-ext']:
    pv=pv.replace(f'url("../assets/{f}.woff2")','url(data:font/woff2;base64,'+base64.b64encode(open(f'/tmp/fonts/{f}.woff2','rb').read()).decode()+')')
open('/mnt/user-data/outputs/salsa/Salsa QR-меню (Obsidian).html','w',encoding='utf-8').write(pv)
import base64 as _b
pv=open('/mnt/user-data/outputs/salsa/Salsa QR-меню (Obsidian).html',encoding='utf-8').read()
pv=pv.replace("__SORA__","data:font/woff2;base64,"+_b.b64encode(open('/tmp/f5/node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2','rb').read()).decode())
pv=pv.replace("__JBM__","data:font/woff2;base64,"+_b.b64encode(open('/tmp/f5/node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2','rb').read()).decode())
open('/mnt/user-data/outputs/salsa/Salsa QR-меню (Obsidian).html','w',encoding='utf-8').write(pv)
print("ok")
