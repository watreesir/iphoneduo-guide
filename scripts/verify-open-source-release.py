"""Read-only public SEO snapshot/comparison. No authenticated endpoints."""
import argparse
import concurrent.futures
import json
import subprocess
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree


class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.data = {'title': '', 'description': '', 'canonical': '', 'robots': '', 'alternates': {}}
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title':
            self.in_title = True
        if tag == 'meta' and attrs.get('name') in ['description', 'robots']:
            self.data[attrs['name']] = attrs.get('content', '')
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.data['canonical'] = attrs.get('href', '')
        if tag == 'link' and attrs.get('rel') == 'alternate' and attrs.get('hreflang'):
            self.data['alternates'][attrs['hreflang']] = attrs.get('href', '')

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, text):
        if self.in_title:
            self.data['title'] += text


def fetch(url):
    if urlparse(url).hostname != 'iphoneduo.io':
        raise ValueError('Only the public production host is allowed')
    # curl uses the native trusted CA store on macOS. Never bypass TLS checks.
    result = subprocess.run(['curl', '--fail', '--silent', '--show-error', '--location',
        '--retry', '3', '--retry-all-errors', '--max-time', '45',
        '--user-agent', 'DuoReleaseVerification/1.0', '--write-out', '\n%{http_code}\n%{url_effective}', url],
        check=True, capture_output=True, text=True)
    html, status, final_url = result.stdout.rsplit('\n', 2)
    return int(status), html, final_url


def snapshot(url):
    status, html, final_url = fetch(url)
    parser = Metadata()
    parser.feed(html)
    return url, {'status': status, 'final_url': final_url, **parser.data}


parser = argparse.ArgumentParser()
parser.add_argument('--output', required=True)
parser.add_argument('--compare')
args = parser.parse_args()
_, xml, _ = fetch('https://iphoneduo.io/sitemap.xml')
urls = [item.text for item in ElementTree.fromstring(xml).findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    pages = dict(pool.map(snapshot, urls))
result = {'queried_at': datetime.now(timezone.utc).isoformat(), 'pages': pages}
Path(args.output).write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
issues = []
for url, page in pages.items():
    if page['status'] != 200 or page['canonical'].rstrip('/') != url.rstrip('/') or page['robots'] != 'index, follow':
        issues.append({'url': url, 'issue': 'status/canonical/robots', 'actual': page})
if args.compare:
    previous = json.loads(Path(args.compare).read_text())['pages']
    if set(previous) != set(pages):
        issues.append({'issue': 'sitemap URL set changed'})
    for url in set(previous) & set(pages):
        if previous[url] != pages[url]:
            issues.append({'url': url, 'issue': 'protected metadata changed', 'before': previous[url], 'after': pages[url]})
print(json.dumps({'pages': len(pages), 'issues': issues, 'output': args.output}, ensure_ascii=False))
raise SystemExit(bool(issues))
