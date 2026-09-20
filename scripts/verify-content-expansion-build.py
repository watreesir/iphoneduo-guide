"""Read-only SEO audit for the multilingual content expansion build."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import json
import re
import hashlib
import xml.etree.ElementTree as ET

BASE = Path('.next-production-e2e/server/app')
ORIGIN = 'https://iphoneduo.io'
LANGS = {'en': 'en', 'zh': 'zh-CN', 'es': 'es', 'ru': 'ru', 'ko': 'ko', 'ja': 'ja'}
NEW = ['/hong-kong-vs-china', '/make-iphone-duo-animation', '/size-comparison', '/storage']

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.meta, self.alternates, self.anchors, self.ids = {}, {}, [], set()
        self.canonical, self.lang, self.title = '', '', ''
        self.in_title = False
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html': self.lang = a.get('lang')
        if tag == 'title': self.in_title = True
        if tag == 'meta': self.meta[a.get('name') or a.get('property')] = a.get('content')
        if tag == 'link' and a.get('rel') == 'canonical': self.canonical = a['href']
        if tag == 'link' and a.get('rel') == 'alternate': self.alternates[a['hreflang']] = a['href']
        if tag == 'a': self.anchors.append(a.get('href', ''))
        if 'id' in a: self.ids.add(a['id'])
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
    def handle_data(self, data):
        if self.in_title: self.title += data

baseline = json.loads(Path('docs/MULTILINGUAL-ENGLISH-BASELINE-2026-09-13.json').read_text())
old_paths = [urlparse(p['canonical']).path for p in baseline['englishPages']]
pages = {}
for locale, tag in LANGS.items():
    for path in old_paths + NEW:
        page = Page((BASE / (locale + path + '.html')).read_text())
        public_path = ('' if locale == 'en' else '/' + locale) + path
        canonical = ORIGIN + public_path
        assert page.canonical == canonical, (public_path, page.canonical)
        assert page.lang == tag, public_path
        assert page.meta['robots'] == 'index, follow', public_path
        active = LANGS
        expected = {t: ORIGIN + ('' if lang == 'en' else '/' + lang) + path for lang, t in active.items()}
        expected['x-default'] = ORIGIN + path
        assert page.alternates == expected, (public_path, page.alternates)
        pages[public_path or '/'] = page
for old in baseline['englishPages']:
    page = pages[urlparse(old['canonical']).path or '/']
    assert page.title == old['title'], ('Changed old title', old['canonical'])
    assert page.meta['description'] == old['description'], ('Changed old description', old['canonical'])
for path, page in pages.items():
    for href in page.anchors:
        if href.startswith('/') and not href.startswith('//'):
            target = urlparse(href)
            if target.path in pages:
                if target.fragment: assert target.fragment in pages[target.path].ids, (path, href)
            else:
                assert (Path('public') / target.path.lstrip('/')).is_file(), ('Missing internal target', path, href)
        elif href.startswith('#'):
            assert href[1:] in page.ids, ('Missing fragment', path, href)
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'x': 'http://www.w3.org/1999/xhtml'}
entries = ET.fromstring((BASE / 'sitemap.xml.body').read_text()).findall('s:url', ns)
assert len(entries) == 102, len(entries)
assert {urlparse(e.find('s:loc', ns).text).path or '/' for e in entries} == set(pages)
for entry in entries:
    path = urlparse(entry.find('s:loc', ns).text).path or '/'
    actual = {link.attrib['hreflang']: link.attrib['href'].rstrip('/') for link in entry.findall('x:link', ns)}
    assert actual == {k: v.rstrip('/') for k, v in pages[path].alternates.items()}, path
# Require actual localized source files, not the loader's English fallback.
for path in NEW:
    english = Path('content/guide' + path + '.mdx').read_text()
    for locale in list(LANGS)[1:]:
        source = Path('content/guide' + path + '.' + locale + '.mdx')
        translated = source.read_text()
        assert len(translated) > 1800, ('Incomplete translation', source)
        assert translated != english, source
        title = json.loads(re.search(r'^title: (.*)$', translated, re.M).group(1))
        summary = json.loads(re.search(r'^summary: (.*)$', translated, re.M).group(1))
        built = pages['/' + locale + path]
        assert built.title == title, ('Fallback title', source)
        assert built.meta['description'] == summary, ('Fallback summary', source)
        assert set(re.findall(r'\]\((https?[^)]+)\)', translated)) == set(re.findall(r'\]\((https?[^)]+)\)', english)), ('Changed evidence links', source)
        assert translated.count('\n|') == english.count('\n|'), ('Missing table rows', source)
        assert translated.count('\n## ') == english.count('\n## '), ('Missing section', source)
        assert translated.count('\n### ') == english.count('\n### '), ('Missing subsection', source)
        for component in ['SizeComparison', 'AnimationExample', 'StoragePriceSteps']:
            assert translated.count('<' + component + ' />') == english.count('<' + component + ' />'), source
# Caption assets and selected track language must match the article locale.
for locale, tag in LANGS.items():
    track = '/guide/animation-example' + ('' if locale == 'en' else '.' + locale) + '.vtt'
    html = (BASE / (locale + '/make-iphone-duo-animation.html')).read_text()
    assert f'src="{track}"' in html and f'srcLang="{tag}"' in html, ('Caption locale mismatch', locale)
    caption = (Path('public') / track.lstrip('/')).read_text()
    assert caption.startswith('WEBVTT\n') and '00:00.000 --> 00:12.000' in caption, track

# A second baseline isolates this localization from earlier English expansion work.
localization_baseline = json.loads(Path('docs/MULTILINGUAL-CONTENT-EXPANSION-BASELINE-2026-09-16.json').read_text())
for file, digest in localization_baseline['englishSourceHashes'].items():
    assert hashlib.sha256(Path(file).read_bytes()).hexdigest() == digest, ('Changed English source', file)
for file, fields in localization_baseline['existingTranslationMetadata'].items():
    for field, value in fields.items():
        assert re.search(r'^' + field + r': (.*)$', Path(file).read_text(), re.M).group(1) == value, ('Changed established local metadata', file, field)
print('PASS: 102 published HTML pages; original 13 English titles/descriptions unchanged; reciprocal canonical/hreflang and 102 sitemap URLs; internal destinations/fragments exist; 20 real translations cover all sections and components.')
