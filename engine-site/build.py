"""Turns the old site's rendered pages into engine theme files, keeping every word of the text."""
import re,json,urllib.request,html,sys
BASE='http://localhost:3000'
LANGS=['en','zh','es','ru','ko','ja']
walls=json.load(open('walls.json'))
# assets.json maps local files ("walls/x.webp", "/guide/x.webp") to engine asset addresses; files not uploaded yet keep the local path
import os
ASSETS=json.load(open('assets.json')) if os.path.exists('assets.json') else {}
def f(wall,kind): k=f'walls/{wall["id"]}-{kind}';return ASSETS.get(k,'/'+k)
def data(wall): return f'data-inner="{f(wall,"thumb.webp")}" data-outer="{f(wall,"outer-preview.webp")}"'
def swap(s): return re.sub(r'(src|poster)="(/guide/[^"]+)"',lambda m:f'{m[1]}="{ASSETS.get(m[2],m[2])}"',s)
UI={'en':dict(folded='Folded',open='Open',fold='How far iPhone Duo is open',photo='Use your own photo',walls='iPhone Duo wallpapers',sub='One for each screen. Free to download.',inner='Inner screen',outer='Outer screen',tryit='Show {} on the phone'),
'zh':dict(folded='合上',open='展开',fold='iPhone Duo 展开的程度',photo='换成自己的照片',walls='iPhone Duo 壁纸',sub='内屏和外屏各一张，免费下载。',inner='内屏',outer='外屏',tryit='在手机上看“{}”'),
'es':dict(folded='Plegado',open='Abierto',fold='Apertura del iPhone Duo',photo='Usar una foto tuya',walls='Fondos de pantalla para iPhone Duo',sub='Uno para cada pantalla. Descarga gratis.',inner='Pantalla interior',outer='Pantalla exterior',tryit='Ver {} en el teléfono'),
'ru':dict(folded='Сложен',open='Раскрыт',fold='Насколько раскрыт iPhone Duo',photo='Выбрать своё фото',walls='Обои для iPhone Duo',sub='Для каждого экрана. Скачать бесплатно.',inner='Внутренний экран',outer='Внешний экран',tryit='Показать {} на телефоне'),
'ko':dict(folded='접음',open='펼침',fold='iPhone Duo를 펼친 정도',photo='내 사진 사용하기',walls='iPhone Duo 배경화면',sub='화면마다 하나씩. 무료로 다운로드하세요.',inner='내부 화면',outer='외부 화면',tryit='휴대폰에서 {} 보기'),
'ja':dict(folded='閉じる',open='開く',fold='iPhone Duoの開き具合',photo='自分の写真を使う',walls='iPhone Duoの壁紙',sub='画面ごとに1枚ずつ。無料でダウンロードできます。',inner='内側の画面',outer='外側の画面',tryit='{}をスマートフォンに表示')}
def clean(s):
    s=re.sub(r'<!--.*?-->','',s,flags=re.S)
    s=re.sub(r' data-testid="[^"]*"','',s)
    return s.replace('hrefLang','hreflang').replace('fetchPriority','fetchpriority').replace('autoComplete','autocomplete')
def get(path):
    return urllib.request.urlopen(BASE+path).read().decode()
def cut(s,a,b):
    i=s.index(a);return s[i:s.index(b,i)+len(b)]
def section(m,cls): return cut(m,'<section class="%s"'%cls,'</section>')
def build(lang):
    page=get('/' if lang=='en' else '/'+lang)
    u=UI[lang]
    m=clean(re.search(r'<main id="main" class="home-main">(.*?)</main>',page,re.S).group(1))
    hero=section(m,'hero');copy=cut(hero,'<p class="eyebrow">','</div></div>') if 0 else hero
    p=lambda c:re.search(r'<p class="%s">.*?</p>'%c,hero,re.S).group(0)
    actions=cut(hero,'<div class="hero-actions">','</div>')
    notes=''.join(re.findall(r'<p class="hero-experience-note">.*?</p>',hero,re.S))
    figure=cut(hero,'<figure class="hero-figure">','</figure>')
    facts=m[m.index('<div class="fact-strip">'):m.index('<section class="event-video-section"')]
    w0=walls[0]
    picks=''.join(f'<button type="button" aria-label="{w["name"][lang]}" aria-pressed="{"true" if i==0 else "false"}" {data(w)} style="background-image:url({f(w,"swatch.webp")})"></button>' for i,w in enumerate(walls[:5]))
    duo=f'''<div class="duo" style="--wall:url({f(w0,"thumb.webp")});--wall-out:url({f(w0,"outer-preview.webp")})"><div class="duo-body"><div class="duo-half"><div class="duo-screen"></div></div><div class="duo-flap"><div class="duo-face duo-in"><div class="duo-screen"></div></div><div class="duo-face duo-out"><div class="duo-screen"></div></div></div></div></div>
<div class="duo-tools"><label class="duo-fold"><span>{u["folded"]}</span><input type="range" min="0" max="100" value="100" aria-label="{u["fold"]}"><span>{u["open"]}</span></label><div class="duo-walls">{picks}</div><label class="button button-quiet">{u["photo"]}<input type="file" accept="image/*"></label></div>'''
    items=''.join(f'<div class="wall-item"><button type="button" aria-label="{u["tryit"].format(w["name"][lang])}" {data(w)}><img src="{f(w,"thumb.webp")}" alt="{w["alt"][lang]}" width="1335" height="939" loading="lazy" decoding="async"></button><p><span>{w["name"][lang]}</span><a href="{f(w,"inner.jpg")}" download="iphone-duo-{w["id"]}-inner.jpg">{u["inner"]}</a><a href="{f(w,"outer.jpg")}" download="iphone-duo-{w["id"]}-outer.jpg">{u["outer"]}</a></p></div>' for w in walls)
    wall=f'<section class="walls" id="wallpapers"><div class="section-heading"><h2>{u["walls"]}</h2><p>{u["sub"]}</p></div><div class="wall-grid">{items}</div></section>'
    out=f'''<main id="main" class="home-main">
<section class="hero">{p("eyebrow")}{re.search(r'<h1>.*?</h1>',hero,re.S).group(0)}{p("hero-subtitle")}{p("hero-intro")}
{duo}
{actions}{notes}</section>
{facts}
{wall}
{section(m,"essentials-section")}
{section(m,"news-feature")}
<section class="press">{figure}</section>
{section(m,"event-video-section")}
{section(m,"faq-section")}
</main>
'''
    head=clean(re.search(r'(<header class="site-header">.*?</header>)',page,re.S).group(1))
    head=re.sub(r'<button class="icon-button" ','<button class="icon-button" data-open="search" ',head,count=1)
    head=head.replace('<button class="icon-button menu-button"','<button class="icon-button menu-button" data-open="menu"')
    dlg=clean(cut(page,'<dialog class="site-dialog"','</dialog>'))
    top=re.search(r'aria-label="([^"]*)"',dlg).group(1)
    nav=re.findall(r'<a [^>]*href="([^"]*)"[^>]*>([^<]*)</a>',cut(head,'<nav class="desktop-nav"','</nav>'))
    results=re.findall(r'<a href="([^"]*)"><div><strong>(.*?)</strong><p>(.*?)</p>',dlg,re.S)
    menu=re.search(r'aria-label="([^"]*)"[^>]*data-open="menu"|data-open="menu"[^>]*aria-label="([^"]*)"',head)
    menu=menu.group(1) or menu.group(2)
    links=''.join(f'<a data-nav hidden href="{h}">{t}</a>' for h,t in nav)+''.join(f'<a href="{h}" data-words="{html.escape(html.unescape(d)[:160],quote=True)}">{t}</a>' for h,t,d in results)
    ph=re.search(r'placeholder="([^"]*)"',dlg).group(1);close=re.search(r'aria-label="([^"]*)" data-testid|class="icon-button" aria-label="([^"]*)"',dlg).group(2)
    dialog=f'<dialog class="site-dialog" aria-label="{top}" data-search="{top}" data-menu="{menu}"><div class="dialog-content"><div class="dialog-top"><span>{top}</span><button type="button" class="icon-button" aria-label="{close}" data-close><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><label class="search-field"><input type="search" placeholder="{ph}" aria-label="{top}" autocomplete="off"></label><nav class="dialog-links">{links}</nav><p class="dialog-empty" hidden>{EMPTY[lang]}</p></div></dialog>'
    foot=clean(re.search(r'(<footer class="site-footer">.*?</footer>)',page,re.S).group(1))
    return out,head+dialog,foot,page
EMPTY={'en':'No matching guide. Try price, specs or availability.','zh':'没有找到相关内容。','es':'No hay resultados.','ru':'Ничего не найдено.','ko':'검색 결과가 없습니다.','ja':'見つかりませんでした。'}
if __name__=='__main__':
    for lang in LANGS:
        home,head,foot,page=build(lang)
        home,head,foot=map(swap,(home,head,foot))
        t=lambda x:html.unescape(x)
        open(f'theme/partials/home-{lang}.html','w').write(home)
        open(f'theme/partials/header-{lang}.html','w').write(head)
        open(f'theme/partials/footer-{lang}.html','w').write(foot)
        doc='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/s.css"></head><body><a class="skip-link" href="#main">Skip to content</a>'+head+home+foot+'<script src="/s.js"></script></body></html>'
        open(f'out/{lang}.html','w').write(doc)
        # every word of the old main must survive
        words=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',clean(s)))).strip()
        old=re.search(r'<main id="main" class="home-main">(.*?)</main>',page,re.S).group(1)
        texts=[words(x) for x in re.findall(r'>([^<]+)<',clean(old)) if x.strip()]
        new=words(home);print(lang,'missing:',[x for x in texts if x not in new])
        L=lambda s:set(re.findall(r'href="([^"]+)"',s));I=lambda s:set(re.findall(r'<img[^>]*alt="([^"]*)"',s))
        print('links lost:',{x.replace('&amp;','&') for x in L(old)}-{x.replace('&amp;','&') for x in L(home)},'alts lost:',I(old)-I(home),'bytes',len(home),len(head),len(foot))
