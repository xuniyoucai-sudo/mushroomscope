"""Check registered field photos against source files and rendered article pages."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://mushroomscope.com'
STALE = re.compile(
    r'(?:\b(?:this|the|selected)\s+cover(?:\s+image)?\b.{0,100}\b(?:AI[-\s](?:generated|assisted|editorial)|editorial illustration)\b'
    r'|\b(?:original|cover)\s+AI[-\s](?:generated|assisted|editorial)\b)', re.I)


class ArticleCover(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_figure = False
        self.in_caption = False
        self.reading_schema = False
        self.cover = None
        self.caption = []
        self.links = set()
        self.meta = {}
        self.schemas = []
        self.schema_text = ''
        self.text = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'figure':
            self.in_figure = True
        elif tag == 'img' and self.in_figure and self.cover is None:
            self.cover = attrs
        elif tag == 'figcaption' and self.in_figure and not self.caption:
            self.in_caption = True
        elif tag == 'a' and self.in_caption and 'href' in attrs:
            self.links.add(attrs['href'])
        elif tag == 'meta':
            self.meta[attrs.get('property') or attrs.get('name')] = attrs.get('content')
        elif tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.reading_schema = True
            self.schema_text = ''

    def handle_endtag(self, tag):
        if tag == 'figure':
            self.in_figure = False
        elif tag == 'figcaption':
            self.in_caption = False
        elif tag == 'script' and self.reading_schema:
            self.schemas.extend(json.loads(self.schema_text).get('@graph', []))
            self.reading_schema = False

    def handle_data(self, data):
        if self.reading_schema:
            self.schema_text += data
        else:
            self.text.append(data)
        if self.in_caption:
            self.caption.append(data)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_page(html, asset, alt, note, record):
    page = ArticleCover()
    page.feed(html)
    require(page.cover and page.cover.get('alt') == alt, 'cover alt does not match source')
    require(page.meta.get('og:image:alt') == alt and page.meta.get('twitter:image:alt') == alt,
            'social image alt does not match source')
    caption = ''.join(page.caption)
    require(all(value in caption for value in (record['credit'], record['license'], note)),
            'caption, photographer or license does not match source')
    require({record['source'], record['licenseUrl']} <= page.links, 'photo source or license link missing')
    require(not STALE.search(' '.join(' '.join(page.text).split())), 'stale AI cover description')
    og = page.meta.get('og:image')
    require(og and page.meta.get('twitter:image') == og, 'Open Graph and Twitter images differ')
    references = [item.get('image') for item in page.schemas if item.get('@type') in ('Article', 'Recipe')]
    require(references and all(image == og for image in references), 'structured data image differs from Open Graph')
    variants = [page.cover.get('src', ''), og]
    variants.extend(item.strip().split()[0] for item in page.cover.get('srcset', '').split(',') if item.strip())
    paths = {urlsplit(value).path for value in variants}
    require(all(urlsplit(value).netloc in ('', 'mushroomscope.com') for value in variants)
            and all(path.startswith('/_astro/' + asset.stem + '.') for path in paths),
            'rendered or social image points to another asset')
    return paths


def verify_entry(entry, record, dist):
    source = ROOT / 'src/content' / (entry + '.md')
    front = source.read_text().split('---', 2)[1]
    fields = dict(re.findall(r'^([a-zA-Z]+):\s*"([^\n]*)"\s*$', front, re.M))
    asset = (source.parent / fields['coverImage']).resolve()
    require(asset == ROOT / record['asset'] and sha256(asset.read_bytes()).hexdigest() == record['sha256'],
            'asset differs from verified photograph')
    for key, field in {'source': 'imageSourceUrl', 'credit': 'imageCredit', 'license': 'imageLicense',
                       'licenseUrl': 'imageLicenseUrl'}.items():
        require(record[key] == fields.get(field), f'provenance field differs: {field}')
    require(len(fields.get('coverAlt', '').strip()) >= 12 and fields.get('imageNote'), 'missing description or caption')
    route = '/' + entry + '/'
    if dist:
        html = (dist / entry / 'index.html').read_text()
    else:
        with urlopen(request(route), timeout=20) as response:
            html = response.read().decode()
    variants = verify_page(html, asset, fields['coverAlt'], fields['imageNote'], record)
    if dist:
        for path in variants:
            require((dist / path.lstrip('/')).is_file(), f'missing build asset: {path}')
    else:
        for path in variants:
            with urlopen(request(path, method='HEAD'), timeout=20) as response:
                require(response.headers.get_content_type().startswith('image/'), f'not an image: {path}')


def request(path, method='GET'):
    return Request(ORIGIN + path, method=method,
                   headers={'User-Agent': 'MushroomScope-Release-Health/1.0', 'Cache-Control': 'no-cache'})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--dist', type=Path)
    mode.add_argument('--live', metavar='EXPECTED_SHA')
    parser.add_argument('--baseline', help='require registration for changed field covers')
    args = parser.parse_args()
    if args.live:
        with urlopen(request('/release-version.json'), timeout=20) as response:
            require(json.load(response)['sha'] == args.live, 'live SHA changed before photo audit')
    records = json.loads((ROOT / 'scripts/verified-field-covers.json').read_text())
    if args.baseline:
        changed = subprocess.check_output(
            ['git', 'diff', '--name-only', args.baseline, 'HEAD', '--', 'src/content'], cwd=ROOT, text=True)
        for name in changed.splitlines():
            path = ROOT / name
            if path.suffix not in ('.md', '.mdx') or not path.is_file():
                continue
            old = subprocess.run(['git', 'show', f'{args.baseline}:{name}'], cwd=ROOT, text=True, capture_output=True)
            photo = re.compile(r'^coverImage:\s*(.*-field-[^\n]*)$', re.M)
            current = photo.search(path.read_text())
            if current and (not photo.search(old.stdout) or current[1] != photo.search(old.stdout)[1]):
                entry = Path(name).relative_to('src/content').with_suffix('').as_posix()
                require(entry in records, f'new field cover needs a verified evidence entry: {entry}')

    def check(item):
        try:
            verify_entry(*item, args.dist)
        except (ValueError, KeyError, OSError) as error:
            return f'{item[0]}: {error}'
    with ThreadPoolExecutor(max_workers=8) as pool:
        issues = [issue for issue in pool.map(check, records.items()) if issue]
    if issues:
        raise SystemExit('\n'.join(issues))
    if args.live:
        with urlopen(request('/release-version.json'), timeout=20) as response:
            require(json.load(response)['sha'] == args.live, 'live SHA changed during photo audit')
    print(f'Field photo agreement passed for {len(records)} articles')


if __name__ == '__main__':
    main()
