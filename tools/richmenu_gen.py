import base64,pathlib
from playwright.sync_api import sync_playwright
N='/tmp/rm/node_modules/'
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
def svg(name,color): s=open(N+'@phosphor-icons/core/assets/fill/'+name+'-fill.svg').read(); return s.replace('<svg ','<svg fill="%s" '%color)
fonts=f"""
@font-face{{font-family:Onest;font-weight:700;src:url(data:font/woff2;base64,{b64(N+'@fontsource/onest/files/onest-cyrillic-700-normal.woff2')})}}
@font-face{{font-family:Onest;font-weight:700;src:url(data:font/woff2;base64,{b64(N+'@fontsource/onest/files/onest-latin-700-normal.woff2')});unicode-range:U+0000-00FF}}
@font-face{{font-family:Onest;font-weight:500;src:url(data:font/woff2;base64,{b64(N+'@fontsource/onest/files/onest-cyrillic-500-normal.woff2')})}}
@font-face{{font-family:Onest;font-weight:500;src:url(data:font/woff2;base64,{b64(N+'@fontsource/onest/files/onest-latin-500-normal.woff2')});unicode-range:U+0000-00FF}}
@font-face{{font-family:NT;font-weight:700;src:url(data:font/woff2;base64,{b64(N+'@fontsource/noto-sans-thai/files/noto-sans-thai-thai-700-normal.woff2')})}}
@font-face{{font-family:NT;font-weight:500;src:url(data:font/woff2;base64,{b64(N+'@fontsource/noto-sans-thai/files/noto-sans-thai-thai-500-normal.woff2')})}}
"""
IG='<div class="ic" style="background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%)">'+svg('instagram-logo','#fff')+'</div>'
FB='<div class="ic" style="background:#1877F2">'+svg('facebook-logo','#fff')+'</div>'
GO='<div class="ic" style="background:#fff">'+svg('google-logo','#4285F4')+'</div>'
YA='<div class="ic" style="background:#FC3F1D"><span class="ya">Я</span></div>'
OR='background:linear-gradient(135deg,#FF5E00,#FFA800)'
WA='<div class="ic" style="%s">'%OR+svg('bell-ringing','#fff')+'</div>'
BI='<div class="ic" style="%s">'%OR+svg('receipt','#fff')+'</div>'
ME='<div class="ic" style="%s">'%OR+svg('book-open-text','#fff')+'</div>'
L0={
 'ru':[(IG,'Instagram','Подписаться'),(FB,'Facebook','Подписаться'),(GO,'Google Maps','Оставить отзыв'),(YA,'Яндекс Карты','Оставить отзыв'),(WA,'Официант','Позвать к столу'),(BI,'Счёт','Попросить счёт')],
 'en':[(IG,'Instagram','Follow us'),(FB,'Facebook','Follow us'),(GO,'Google Maps','Leave a review'),(ME,'Menu','Open the menu'),(WA,'Waiter','Call to the table'),(BI,'Bill','Ask for the bill')],
 'th':[(IG,'Instagram','ติดตามเรา'),(FB,'Facebook','ติดตามเรา'),(GO,'Google Maps','เขียนรีวิว'),(ME,'เมนู','เปิดเมนู'),(WA,'พนักงาน','เรียกที่โต๊ะ'),(BI,'เช็คบิล','ขอเช็คบิล')],
}
L={
 'ru':[(WA,'Официант','Позвать к столу'),(ME,'Меню','Открыть меню'),(BI,'Счёт','Попросить счёт')],
 'en':[(WA,'Waiter','Call to the table'),(ME,'Menu','Open the menu'),(BI,'Bill','Ask for the bill')],
 'th':[(WA,'พนักงาน','เรียกที่โต๊ะ'),(ME,'เมนู','เปิดเมนู'),(BI,'เช็คบิล','ขอเช็คบิล')],
}
css="""*{margin:0;box-sizing:border-box}body{width:2500px;height:843px;background:#0A0B0E;font-family:Onest,NT,sans-serif;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr;gap:28px;padding:30px 36px}
.t{background:linear-gradient(180deg,#171A21,#111318);border:3px solid #23262E;border-radius:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
.ic{width:230px;height:230px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 50px -18px rgba(255,94,0,.35)}
.ic svg{width:135px;height:135px}.ya{color:#fff;font:700 190px/1 Onest;margin-top:-6px}
.a{color:#F4F1EC;font-weight:700;font-size:84px;letter-spacing:-1px;line-height:1}.b{color:#FFB599;font-weight:500;font-size:52px;line-height:1.1}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':2500,'height':843})
  for lg,items in L.items():
    html='<html><head><style>'+fonts+css+'</style></head><body>'+''.join(f'<div class="t">{i}<div class="a">{a}</div><div class="b">{s}</div></div>' for i,a,s in items)+'</body></html>'
    pg.set_content(html);pg.wait_for_timeout(600);pg.screenshot(path=f'/tmp/rm/out/rm_{lg}.png')
  b.close()
from PIL import Image
for lg in L:
  im=Image.open(f'/tmp/rm/out/rm_{lg}.png').convert('RGB');im.save(f'/tmp/rm/out/richmenu2_{lg}.jpg','JPEG',quality=85,optimize=True)
  im.resize((1250,421)).save(f'/tmp/rm/out/prev2_{lg}.jpg',quality=80)
import os;print([(f,os.path.getsize('/tmp/rm/out/'+f)) for f in os.listdir('/tmp/rm/out') if f.startswith('richmenu2')])
