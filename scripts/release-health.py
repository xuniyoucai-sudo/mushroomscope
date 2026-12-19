import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

ROOT = 'https://mushroomscope.com'

def fetch(path):
    request = urllib.request.Request(ROOT + path, headers={'User-Agent': 'MushroomScope-release-health/1.0', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(request, timeout=25) as response:
        return response.read().decode()

def urls(xml):
    return {node.text for node in ElementTree.fromstring(xml).findall('.//{*}loc')}

def check_html(html, url):
    assert '<title>' in html and re.search(r'<link\b[^>]*rel="canonical"[^>]*href="' + re.escape(url) + r'"', html), url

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
            check_html((expected.parent / path.path.strip('/') / 'index.html').read_text(), url)
        print(f'Validated {len(candidate)} canonical pages; retained {len(current)} production URLs')
    else:
        if len(sys.argv) > 3:
            assert json.loads(fetch('/release-version.json'))['sha'] == sys.argv[3], 'production SHA mismatch'
        candidate = urls(expected.read_text())
        actual = urls(fetch('/sitemap.xml'))
        assert candidate == actual, (len(candidate), len(actual))
        for path in ('/', '/robots.txt', '/search-index.json', '/rss.xml', '/ads.txt'):
            assert fetch(path).strip(), path
        for url in sorted(candidate):
            check_html(fetch(urlsplit(url).path), url)
        print(f'Verified {len(candidate)} production URLs')

if __name__ == '__main__':
    main()
