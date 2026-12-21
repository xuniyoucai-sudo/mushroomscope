import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import unquote, urlencode, urljoin, urlsplit
from xml.etree import ElementTree
from html.parser import HTMLParser

ROOT = 'https://mushroomscope.com'

def fetch(path, fresh=True):
    for attempt in range(3):
        suffix = ('?' + urlencode({'ms-release-check': time.time_ns()})) if fresh else ''
        request = urllib.request.Request(ROOT + path + suffix, headers={'User-Agent': 'MushroomScope-release-health/1.0', 'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                return response.read().decode()
        except (urllib.error.URLError, TimeoutError) as error:
            print(f'Health request failed: {path}: {error} (attempt {attempt + 1}/3)', flush=True)
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)

def urls(xml):
    return {node.text for node in ElementTree.fromstring(xml).findall('.//{*}loc')}

def check_html(html, url):
    assert '<title>' in html and re.search(r'<link\b[^>]*rel="canonical"[^>]*href="' + re.escape(url) + r'"', html), url

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.description = False
        self.noindex = False
        self.jsonld = False
        self.json_text = ''
        self.citation_urls = set()
        self.reference_links = set()
        self.in_references = False
        self.reference_href = None
        self.reference_text = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'section' and attrs.get('aria-labelledby') == 'source-quality':
            self.in_references = True
        if tag == 'a' and self.in_references:
            self.reference_href = attrs.get('href')
            self.reference_text = ''
        if tag == 'meta':
            if attrs.get('name') == 'description':
                self.description = bool(attrs.get('content', '').strip())
            if attrs.get('name') in ('robots', 'googlebot'):
                self.noindex |= 'noindex' in attrs.get('content', '').lower()
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.jsonld = True
            self.json_text = ''
        if tag == 'img':
            assert 'alt' in attrs, 'image missing alt'
        for attr in ('href', 'src'):
            if attrs.get(attr) and tag in ('a', 'img', 'script', 'link', 'source'):
                self.links.append(attrs[attr])

    def handle_data(self, data):
        if self.jsonld:
            self.json_text += data
        if self.reference_href:
            self.reference_text += data

    def handle_endtag(self, tag):
        if tag == 'a' and self.reference_href:
            if self.reference_text.strip():
                self.reference_links.add(self.reference_href)
            self.reference_href = None
        if tag == 'section' and self.in_references:
            self.in_references = False
        if tag == 'script' and self.jsonld:
            document = json.loads(self.json_text)
            for item in document.get('@graph', []):
                self.citation_urls.update(source['url'] for source in item.get('citation', []) if source.get('url'))
            self.jsonld = False

    def check_references(self, url):
        missing = self.citation_urls - self.reference_links
        assert not missing, (url, 'declared references missing named visible links', sorted(missing))

def check_local_page(html, url, dist):
    page = Page()
    page.feed(html)
    assert page.description and not page.noindex, url
    page.check_references(url)
    for link in page.links:
        if link.startswith('#'):
            continue
        target = urlsplit(urljoin(url, link))
        if target.scheme not in ('http', 'https') or target.netloc != 'mushroomscope.com':
            continue
        file = dist / unquote(target.path).lstrip('/')
        assert file.is_file() or (file / 'index.html').is_file(), (url, link)

def main():
    mode = sys.argv[1]
    expected = Path(sys.argv[2])
    if mode == 'build':
        current = urls(fetch('/sitemap.xml'))
        candidate = urls(expected.read_text())
        assert current <= candidate, sorted(current - candidate)
        for url in candidate:
            path = urlsplit(url)
            assert path.scheme == 'https' and path.netloc == 'mushroomscope.com', url
            html = (expected.parent / path.path.strip('/') / 'index.html').read_text()
            check_html(html, url)
            check_local_page(html, url, expected.parent)
        print(f'Validated {len(candidate)} canonical pages; retained {len(current)} production URLs')
    else:
        if len(sys.argv) > 3:
            assert json.loads(fetch('/release-version.json'))['sha'] == sys.argv[3], 'production SHA mismatch'
        candidate = urls(expected.read_text())
        actual = urls(fetch('/sitemap.xml'))
        assert candidate == actual, (len(candidate), len(actual))
        for path in ('/', '/robots.txt', '/search-index.json', '/rss.xml', '/ads.txt'):
            assert fetch(path).strip(), path
        try:
            fetch('/__mushroomscope_release_check_missing__/')
        except urllib.error.HTTPError as error:
            assert error.code == 404, error.code
        else:
            raise AssertionError('missing route did not return 404')
        for url in sorted(candidate):
            html = fetch(urlsplit(url).path)
            check_html(html, url)
            page = Page()
            page.feed(html)
            assert page.description and not page.noindex, url
            page.check_references(url)
        if len(sys.argv) > 4:
            baseline = urls(Path(sys.argv[4]).read_text())
            for url in sorted(candidate - baseline):
                check_html(fetch(urlsplit(url).path, fresh=False), url)
            print(f'Confirmed {len(candidate - baseline)} new canonical URLs without query parameters')
        print(f'Verified {len(candidate)} production URLs')

if __name__ == '__main__':
    main()
