"""Refresh measured ledger fields from published source and the built HTML.

Run with the existing CSV path after a successful guarded build. Preserve manual
review fields; source counts and rendered citations are inventory, not verification.
"""
import csv
import json
import re
import sys
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parent.parent
HOST = 'https://mushroomscope.com'


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.robots = ''
        self.canonical = ''
        self.links = set()
        self.citations = set()
        self.jsonld = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta' and attrs.get('name') == 'robots':
            self.robots = attrs.get('content', '')
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonical = attrs.get('href', '')
        if tag == 'a' and attrs.get('href', '').startswith(('https://', 'http://')):
            self.links.add(attrs['href'])
        self.jsonld = tag == 'script' and attrs.get('type') == 'application/ld+json'

    def handle_data(self, data):
        if not self.jsonld:
            return
        for item in json.loads(data).get('@graph', []):
            for citation in item.get('citation', []):
                if citation.get('url'):
                    self.citations.add(citation['url'])

    def handle_endtag(self, tag):
        if tag == 'script':
            self.jsonld = False


def source_urls(frontmatter):
    block = re.search(r'^sources:\s*\n((?:[ \t]+[^\n]*\n)+)', frontmatter, re.M)
    if not block:
        return set()
    return set(re.findall(r'^\s+url:\s*[\'\"]?(https?://[^\s\'\"]+)', block.group(1), re.M))


def main():
    ledger = Path(sys.argv[1])
    with ledger.open(newline='') as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)
    sitemap = set(re.findall(r'<loc>(.*?)</loc>', (ROOT / 'dist/sitemap.xml').read_text()))
    articles = {}
    for file in (ROOT / 'src/content').rglob('*'):
        if file.suffix not in ('.md', '.mdx'):
            continue
        _, frontmatter, body = file.read_text().split('---', 2)
        if not re.search(r'^draft:\s*false\s*$', frontmatter, re.M):
            continue
        key = HOST + '/' + str(file.relative_to(ROOT / 'src/content').with_suffix('')) + '/'
        articles[key] = (frontmatter, body)
    counts = {'articles': 0, 'zero': 0, 'rendered_match': 0, 'omitted': 0, 'omitted_noindex': 0}
    for row in rows:
        url = row['url']
        route = url.removeprefix(HOST).lstrip('/')
        file = ROOT / 'dist' / (route if route.endswith('.html') else route + 'index.html')
        if not file.is_file():
            continue
        page = Page()
        page.feed(file.read_text())
        if url not in sitemap:
            counts['omitted'] += 1
            if 'noindex' in page.robots:
                counts['omitted_noindex'] += 1
            if not row['index_status'].startswith('SITEMAP_OMITTED;'):
                row['index_status'] = 'SITEMAP_OMITTED; robots=' + page.robots + '; canonical=' + page.canonical
        if url in articles:
            fm, body = articles[url]
            urls = source_urls(fm)
            counts['articles'] += 1
            counts['zero'] += not urls
            match = urls == page.citations
            counts['rendered_match'] += match
            row['source_count'] = str(len(urls))
            prior_validity = row['source_validity']
            inventory_marker = '; link access/claim review PENDING'
            if inventory_marker in prior_validity:
                previous_review = prior_validity.partition(inventory_marker)[2]
            elif prior_validity and prior_validity != 'PENDING':
                previous_review = '; ' + prior_validity
            else:
                previous_review = ''
            body_urls = set(re.findall(r'\]\((https?://[^\s)]+)\)', body))
            row['source_validity'] = f'INVENTORY: {len(urls)} declared; {len(page.citations)} schema; {len(urls & page.links)} visibly linked; {len(body_urls)} distinct Markdown external links; ' + ('schema match' if match else 'schema DIFFERENCE') + '; link access/claim review PENDING'
            row['source_validity'] += previous_review
            if row['image_attribution'] == 'PENDING':
                credit = re.search(r'^imageCredit:\s*(.+)$', fm, re.M)
                omission = re.search(r'^coverOmissionReason:\s*nonessential-rights-unverified\s*$', fm, re.M)
                if omission:
                    row['image_attribution'] = 'NOT_APPLICABLE (nonessential cover omitted; historical rights not established)'
                else:
                    row['image_attribution'] = ('DECLARED: ' + credit.group(1) if credit else 'DECLARATION_MISSING') + '; evidence review PENDING'
        elif row['type'] == 'route':
            row['source_count'] = 'NOT_APPLICABLE (non-article route)'
    with ledger.open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)
    print(json.dumps(counts))


if __name__ == '__main__':
    main()
