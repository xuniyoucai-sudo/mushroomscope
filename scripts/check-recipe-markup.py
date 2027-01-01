"""Validate published Recipe JSON-LD against the visible serving and nutrition panel."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://mushroomscope.com'


class RecipePage(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.entities = []
        self.nutrients = {}
        self.servings = None
        self.field = None
        self.parts = []
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.field = (tag, None)
        elif tag == 'dd' and 'data-nutrient' in attrs:
            self.field = (tag, attrs['data-nutrient'])
        elif 'data-recipe-servings' in attrs:
            self.servings = attrs['data-recipe-servings']

    def handle_data(self, data):
        if self.field:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if not self.field or self.field[0] != tag:
            return
        value = ''.join(self.parts).strip()
        if tag == 'script':
            entity = json.loads(value)
            self.entities.extend(entity.get('@graph', [entity]) if isinstance(entity, dict) else entity)
        else:
            self.nutrients[self.field[1]] = value
        self.field = None
        self.parts.clear()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(path, html, is_recipe):
    page = RecipePage(html)
    recipes = [node for node in page.entities if node.get('@type') == 'Recipe']
    require(len(recipes) == int(is_recipe), f'{path}: unexpected Recipe count {len(recipes)}')
    if not is_recipe:
        require(not page.nutrients, f'{path}: non-recipe has nutrition panel')
        return False, False
    recipe = recipes[0]
    for key in ('name', 'image', 'recipeYield', 'recipeIngredient', 'recipeInstructions'):
        require(recipe.get(key), f'{path}: missing {key}')
    nutrition = recipe.get('nutrition')
    if nutrition:
        require(nutrition.get('@type') == 'NutritionInformation', f'{path}: invalid nutrition type')
        values = {key: value for key, value in nutrition.items() if key != '@type'}
        require(values, f'{path}: no nutrition values')
        if path == '/recipes/enoki-mushroom-tofu-soup/':
            require(values == {'calories': nutrition.get('calories')} and
                    f"{values['calories']} per serving" in html, f'{path}: changed protected legacy nutrition')
        else:
            require(values == page.nutrients and 'Estimated nutrition per serving' in html and
                    'Actual values vary with ingredients and cooking.' in html,
                    f'{path}: nutrition differs from visible estimate')
            require(page.servings and re.match(rf'^{re.escape(page.servings)}\s', recipe['recipeYield']),
                    f'{path}: nutrition serving count differs from recipe yield')
    else:
        require(not page.nutrients, f'{path}: visible nutrition missing from JSON-LD')
    return bool(nutrition), bool(recipe.get('recipeCuisine'))


def fetch(path):
    request = Request(SITE + path, headers={'User-Agent': 'MushroomScope-Release-Health/1.0',
                                           'Cache-Control': 'no-cache'})
    with urlopen(request, timeout=25) as response:
        return response.read().decode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--dist', type=Path)
    mode.add_argument('--live', metavar='EXPECTED_SHA')
    args = parser.parse_args()
    pages = {}
    for source in sorted((ROOT / 'src/content/recipes').glob('*.md')):
        frontmatter = source.read_text().split('---', 2)[1]
        pages[f'/recipes/{source.stem}/'] = not re.search(r'^recipeMarkup:\s*false\s*$', frontmatter, re.M)
    if args.dist:
        results = {path: check(path, (args.dist / path.strip('/') / 'index.html').read_text(), genuine)
                   for path, genuine in pages.items()}
        for file in args.dist.rglob('index.html'):
            path = '/' + file.relative_to(args.dist).parent.as_posix().strip('.') + '/'
            if path in pages:
                continue
            html = file.read_text()
            if re.search(r'"@type"\s*:\s*"Recipe"', html):
                check(path, html, False)
    else:
        require(json.loads(fetch('/release-version.json'))['sha'] == args.live, 'live SHA differs before recipe check')
        with ThreadPoolExecutor(max_workers=6) as pool:
            results = dict(zip(pages, pool.map(lambda path: check(path, fetch(path), pages[path]), pages)))
        require(json.loads(fetch('/release-version.json'))['sha'] == args.live, 'live SHA differs after recipe check')
    for i, field in enumerate(('nutrition', 'recipeCuisine')):
        missing = [path for path, genuine in pages.items() if genuine and not results[path][i]]
        print(f'{field} missing ({len(missing)}): {", ".join(missing)}')
    print(f'Passed {len(pages)} recipe-category pages ({sum(pages.values())} genuine recipes).')


if __name__ == '__main__':
    main()
