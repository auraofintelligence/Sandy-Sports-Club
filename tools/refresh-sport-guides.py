"""Refresh shared copy in existing sport pages without rebuilding the rest of the site."""
from pathlib import Path
import re
import sys
from html import escape, unescape

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from sport_rules import SPORT_RULES
from sport_content import render_rules, render_juniors, render_size_sources


def refresh():
    changed = []
    for page in sorted(ROOT.glob('sport-*.html')):
        before = page.read_text(encoding='utf-8')
        heading = re.search(r'<h1[^>]*>(.*?)</h1>', before, re.S)
        if not heading:
            continue
        title = unescape(re.sub('<[^>]+>', '', heading[1])).strip()
        title = 'Island-made formats' if title == 'Your sport on sand' else title
        if title not in SPORT_RULES:
            continue
        rule = SPORT_RULES[title]
        html = re.sub(r'<section id="how-its-played"[^>]*>.*?</section>',
                      lambda m: render_rules(title, page.stem[6:]), before, count=1, flags=re.S)
        html = re.sub(r'<section class="page-section sunny"><p class="eyebrow">(?:JUNIORS AND YOUTH|KIDS, TEENS AND FAMILIES)</p>.*?</section>',
                      lambda m: render_juniors(title), html, count=1, flags=re.S)
        html = re.sub(r'(<h2>About [^<]*</h2><p class="lead">).*?(</p>)',
                      lambda m: m[1] + escape(rule['about']) + m[2], html, count=1, flags=re.S)
        for label, key in [('Planned club gear', 'provides'), ('Bring with you', 'bring')]:
            html = re.sub(r'<h3>' + label + r'</h3><ul>.*?</ul>',
                          lambda m: '<h3>' + label + '</h3><ul>' + ''.join(
                              '<li>' + escape(item) + '</li>' for item in rule[key]) + '</ul>',
                          html, count=1, flags=re.S)
        if html != before:
            page.write_text(html, encoding='utf-8')
            changed.append(page.name)
    sources = ROOT / 'sources.html'
    before = sources.read_text(encoding='utf-8')
    block = render_size_sources()
    if '<section class="page-section" id="sport-sizes">' in before:
        html = re.sub(r'<section class="page-section" id="sport-sizes">.*?</section>', lambda m: block, before, count=1, flags=re.S)
    else:
        html = before.replace('</main>', block + '</main>', 1)
    if html != before:
        sources.write_text(html, encoding='utf-8')
        changed.append(sources.name)
    print(f'Refreshed {len(changed)} pages')


if __name__ == '__main__':
    refresh()
