"""Build image-gallery.html: the owner's review page for every site image.

Section 1 lists the originals from commit b1964e4. Section 2 lists every image added
since. Each image shows its filename, where it is or was used, and its status.
Where a newer image replaced an original in the same slot, the two sit side by side.
The page is noindex, outside the main navigation, linked only from the Webmaster page,
and exempt from the zero-reuse and card image tests by design.
Run after any image or page change: python3 tools/build-gallery.py
"""
import json, os, re, subprocess
from html import escape

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BASE = 'b1964e4'
OUT = 'image-gallery.html'
IMG = re.compile(r'\.(webp|png|jpe?g|gif|avif)$', re.I)
BRAND = {'sandy-original-logo.png', 'sandy-original-icon.png', 'mozzie.webp', 'mozzie-buzz.webp'}


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def slots(html):
    """Yield (image, slot key, slot label) for every <img> in a page."""
    out = []
    for si, sec in enumerate(re.split(r'(?=<section\b)', html)):
        hero = sec.startswith('<section class="page-hero')
        fig_n = 0
        for m in re.finditer(r'<img\b[^>]*src="/?assets/([\w.-]+)"[^>]*>', sec):
            img = m.group(1)
            before = sec[:m.start()]
            if hero:
                out.append((img, 'hero', 'page banner'))
                continue
            art = before.rfind('<article')
            if art != -1 and before.rfind('</article>') < art:
                end = sec.find('</article>', m.end())
                after = sec[m.end():end if end != -1 else m.end() + 1500]
                t = re.search(r'<h3>(?:<a [^>]*>)?([^<]*)', after)
                h = re.search(r'<a href="([^"]*)"', after)
                title = t.group(1).strip() if t else ''
                out.append((img, 'card:' + title + '|' + (h.group(1) if h else ''), f'card "{title}"'))
                continue
            fig_n += 1
            cap = re.search(r'<figcaption>([^<]{0,70})', sec[m.end():m.end() + 600])
            label = 'figure' + (f' "{cap.group(1).strip()}"' if cap else '')
            out.append((img, 'fig:%d:%d' % (si, fig_n), label))
    return out


def page_usage(read, pages):
    use = {}
    for p in pages:
        if p in (OUT, 'site-map.html', 'alt-home.html'):  # Navigation previews have a separate uniqueness check.
            continue
        try:
            html = read(p)
        except Exception:
            continue
        for img, key, label in slots(html):
            use.setdefault(img, []).append((p, key, label))
    return use


def pages_at(rev):
    return [f for f in git('ls-tree', '--name-only', rev).split() if f.endswith('.html')]


def main():
    os.chdir(ROOT)
    originals = sorted(f[7:] for f in git('ls-tree', '--name-only', BASE, 'assets/').split() if IMG.search(f))
    now_files = sorted(f for f in os.listdir('assets') if IMG.search(f) and not re.search(r'-\d+w\.', f))
    # The balanced club set went live in its suggested slots (owner approval, 27 Nov 2026).
    # It keeps its own section; any earlier balanced file that was redrawn is listed there too.
    balanced = json.load(open(os.path.join('tools', 'balanced-set.json')))
    balanced_files = {f'balanced-{n}-{slug}.webp' for n, slug, *_ in balanced}
    retired_balanced = [f for f in now_files if f.startswith('balanced-') and f not in balanced_files]
    new = [f for f in now_files if f not in originals and not f.startswith('balanced-')]
    cur_pages = sorted(f for f in os.listdir('.') if f.endswith('.html'))
    current = page_usage(lambda p: open(p).read(), cur_pages)
    # Brand marks are drawn by site.js in the header and footer.
    site_js = open('site.js').read()
    for b in BRAND:
        if b in site_js:
            current.setdefault(b, []).append(('every page', 'brand', 'site header or footer mark'))
    revs = [BASE] + git('rev-list', '--reverse', BASE + '..HEAD').split()
    history = {}
    for rev in revs:
        use = page_usage(lambda p, r=rev: git('show', f'{r}:{p}'), pages_at(rev))
        for img, places in use.items():
            for pl in places:
                history.setdefault(img, set()).add(pl)
    orig_use = page_usage(lambda p: git('show', f'{BASE}:{p}'), pages_at(BASE))

    def where(img):
        now = current.get(img, [])
        was = sorted(history.get(img, set()) - set(now))
        if now:
            status = 'Live now'
        elif was:
            status = 'Previously used'
        else:
            status = 'Unused'
        lines = [f'{escape(p)}: {escape(l)}' for p, _, l in now]
        old = [f'{escape(p)}: {escape(l)}' for p, _, l in was]
        return status, lines, old

    def figure(img, extra=''):
        status, now, was = where(img)
        cls = {'Live now': 'live', 'Previously used': 'removed', 'Unused': 'unused'}[status]
        parts = [f'<figure class="gallery-item"><img src="/assets/{img}" alt="{escape(img)}" loading="lazy">',
                 f'<figcaption><strong>{escape(img)}</strong> <span class="gallery-status {cls}">{status}</span>']
        if now:
            parts.append('<span>Used now: ' + '; '.join(now) + '</span>')
        if was:
            parts.append('<span>Used before: ' + '; '.join(was) + '</span>')
        if not now and not was:
            parts.append('<span>Not placed on any page yet.</span>')
        if extra:
            parts.append(f'<span>{extra}</span>')
        parts.append('</figcaption></figure>')
        return ''.join(parts)

    # Side by side pairs: an original slot now showing a different image.
    cur_by_slot = {}
    for img, places in current.items():
        for p, key, label in places:
            cur_by_slot[(p, key)] = img
            if key.startswith('card:'):
                t, h = key[5:].split('|', 1)
                cur_by_slot[(p, 'title:' + t)] = img
                if h:
                    cur_by_slot[(p, 'href:' + h)] = img

    def now_in(p, key):
        if not key.startswith('card:'):
            return cur_by_slot.get((p, key))
        t, h = key[5:].split('|', 1)
        return cur_by_slot.get((p, 'title:' + t)) or (cur_by_slot.get((p, 'href:' + h)) if h else None)
    pairs = []
    for img, places in sorted(orig_use.items()):
        for p, key, label in places:
            if key.startswith('fig:'):
                continue
            now = now_in(p, key)
            if now != img:
                pairs.append((p, label, img, now))
    pair_html = []
    for p, label, old, now in pairs:
        right = figure(now) if now else '<figure class="gallery-item gallery-empty"><figcaption>This slot has no image now, or the card was renamed or removed.</figcaption></figure>'
        pair_html.append(f'<div class="gallery-pair"><h3>{escape(p)}: {escape(label)}</h3><div class="gallery-pair-grid"><div><p class="eyebrow">ORIGINAL</p>{figure(old)}</div><div><p class="eyebrow">IN THAT SLOT NOW</p>{right}</div></div></div>')

    def count(files):
        c = {'Live now': 0, 'Previously used': 0, 'Unused': 0}
        for f in files:
            c[where(f)[0]] += 1
        return ', '.join(f'{v} {k.lower()}' for k, v in c.items())

    body = (
        '<section class="page-section gallery-intro"><p class="eyebrow">OWNER REVIEW</p><h1>Image gallery</h1>'
        '<p class="gallery-note"><strong>Concept set for early promotion; to be replaced with real island photography.</strong></p>'
        '<p class="lead">Every image on the Sandy Sports proposal site, for comparing the originals with the newer images. '
        'Each image shows its filename, the page and slot where it is used or was used, and whether it is live now, previously used or unused. '
        'This review page is linked from the menu and footer, and asks search engines not to index it. Concept images are concepts, not approved designs.</p>'
        f'<p>{len(originals)} originals ({count(originals)}). {len(new)} newer images ({count(new)}).</p>'
        '<p><a class="button outline" href="#originals">Originals</a> <a class="button outline" href="#side-by-side">Side by side</a> <a class="button outline" href="#new">New images</a> <a class="button outline" href="#balanced">Balanced club set</a> <a class="button outline" href="#straddie-scale">Straddie scale redraws</a> <a class="button outline" href="#people-standard">Committee balance and amenities</a> <a class="button outline" href="#sitewide">Site wide pass</a> <a class="button outline" href="#real-island">Real island photos</a></p></section>'
        f'<section class="page-section alt" id="originals"><p class="eyebrow">SECTION 1</p><h2>Originals</h2><p class="lead">The {len(originals)} images in the site as of commit {BASE}, including the ones that were later deleted and have been restored as files so they display here.</p>'
        '<div class="gallery-grid">' + ''.join(figure(f) for f in originals) + '</div></section>'
        '<section class="page-section" id="side-by-side"><p class="eyebrow">COMPARE</p><h2>Originals and their replacements</h2><p class="lead">Each pair shows an original next to the image that sits in the same slot now.</p>'
        + (''.join(pair_html) or '<p>No original slot shows a different image now.</p>') + '</section>'
        f'<section class="page-section alt" id="new"><p class="eyebrow">SECTION 2</p><h2>New images</h2><p class="lead">Every image added since commit {BASE}.</p>'
        '<div class="gallery-grid">' + ''.join(figure(f) for f in new) + '</div></section>'
    )
    ages = {}
    for _, _, age, _, _ in balanced:
        ages[age] = ages.get(age, 0) + 1
    import sys; sys.path.insert(0, ROOT); import image_plan
    def swap_pair(new_img, title, heading='IN THAT SLOT NOW'):
        old_img = image_plan.SWAPPED.get(new_img)
        left = figure(old_img) if old_img else '<figure class="gallery-item gallery-empty"><figcaption>No earlier image in this slot.</figcaption></figure>'
        return (f'<div class="gallery-pair"><h3>{escape(title)}</h3><div class="gallery-pair-grid"><div><p class="eyebrow">PREVIOUSLY USED</p>{left}</div>'
                f'<div><p class="eyebrow">{heading}</p>{figure(new_img)}</div></div></div>')
    bal = []
    for n, slug, age, desc, slot in balanced:
        f = f'balanced-{n}-{slug}.webp'
        assert os.path.exists(os.path.join('assets', f)), f
        # Owner image review, 28 Nov 2026: a few approved images were taken back off their slots.
        assert f in current or f in image_plan.OWNER_RETIRED, f + ' was approved for a live slot and must be on its page'
        heading = 'IN THAT SLOT NOW' if f in current else 'BALANCED SET IMAGE'
        bal.append(swap_pair(f, f'{n}. {desc} ({age}). Slot: {slot}', heading))
    retired = ''.join(figure(f, 'Earlier draft of a balanced image, redrawn before it went live.') for f in retired_balanced)
    body += (
        '<section class="page-section" id="balanced"><p class="eyebrow">SECTION 3</p><h2>Balanced club set</h2>'
        f'<p class="lead">{len(balanced)} concept images showing a natural mix of ages across the club: '
        + ', '.join(f'{v} {k.lower()}' for k, v in ages.items()) +
        '. Every junior and teen scene shows coaches or adults supervising and everyone in sportswear. '
        'Each pair shows the earlier image for the slot alongside its balanced set image. The status shows where each image is used. '
        'No original and no location photo was replaced.</p>'
        + ''.join(bal) + (f'<div class="gallery-grid">{retired}</div>' if retired else '') + '</section>')
    scale = [f'{img}.webp' for _, _, img, _ in image_plan.STRADDIE_SCALE]
    body += (
        '<section class="page-section alt" id="straddie-scale"><p class="eyebrow">SECTION 4</p><h2>Straddie scale redraws</h2>'
        f'<p class="lead">{len(scale)} concept images that showed stadiums, arenas, floodlight towers or large concrete stands, redrawn at a small to medium island scale '
        'with low impact natural materials set into the dunes and bush. Each pair shows the image previously used next to the redraw in that slot now.</p>'
        + ''.join(swap_pair(f, ', '.join(f'{p}: {l}' for p, _, l in current.get(f, [])) or f) for f in scale) + '</section>')
    std = []
    for old_img, img, _ in image_plan.STANDARD_REDRAWS:
        f = img + '.webp'
        title = ', '.join(f'{p}: {l}' for p, _, l in current.get(f, [])) or f
        if old_img in image_plan.DELETED:
            assert not os.path.exists(os.path.join('assets', old_img)), old_img + ' should be deleted'
            left = f'<figure class="gallery-item gallery-empty"><figcaption>The previous image was deleted at the owner\'s request.</figcaption></figure>'
            std.append(f'<div class="gallery-pair"><h3>{escape(title)}</h3><div class="gallery-pair-grid"><div><p class="eyebrow">DELETED</p>{left}</div>'
                       f'<div><p class="eyebrow">IN THAT SLOT NOW</p>{figure(f)}</div></div></div>')
        else:
            std.append(swap_pair(f, title))
    body += (
        '<section class="page-section" id="people-standard"><p class="eyebrow">SECTION 5</p><h2>Committee balance and child safe amenities</h2>'
        f'<p class="lead">{len(std)} images redrawn to the club standard: committee, governance, constitution and member scenes show women led or gender balanced groups '
        'across a mixed age range, and amenities show private, lockable, fully enclosed cubicles, an accessible family room and non slip drained floors. '
        'Each pair shows the image previously used next to the redraw in that slot now. Two earlier images were deleted at the owner\'s request.</p>'
        + ''.join(std) + '</section>')
    site = [swap_pair(img + '.webp', ', '.join(f'{p}: {l}' for p, _, l in current.get(img + '.webp', [])) or img) for _, img, _ in image_plan.SITEWIDE_REDRAWS]
    body += (
        '<section class="page-section alt" id="sitewide"><p class="eyebrow">SECTION 6</p><h2>Balanced site wide pass</h2>'
        f'<p class="lead">{len(site)} more concept images redrawn so the site shows a natural mix of ages and genders, First Nations people included respectfully, '
        'at Straddie small to medium scale with no stadiums. Each pair shows the image previously used next to the redraw in that slot now.</p>'
        + ''.join(site) + '</section>')
    real = []
    for img, (old, who, lic, what, alt) in image_plan.REAL_PHOTOS.items():
        src = image_plan.REAL_SOURCES[img]
        real.append(swap_pair(img, ', '.join(f'{p}: {l}' for p, _, l in current.get(img, [])) or img)
                    + (''.join(f'<p class="source-note">{escape(town)} panel: {escape(subj)} by {escape(a)}, <a href="{lu}">{escape(l)}</a>, via <a href="{pg}">Flickr</a>.</p>' for town, subj, a, l, lu, pg in image_plan.REAL_PARTS[img])
                       + '<p class="source-note">Each photograph was cropped and labelled. The Amity Point and Dunwich panels and the combined image are shared under CC BY-SA 2.0.</p>'
                       if img in getattr(image_plan, 'REAL_PARTS', {}) else
                       f'<p class="source-note">Photo: {escape(what)} by {escape(who)}, <a href="{src[1]}">{escape(lic)}</a>, via <a href="{src[0]}">Wikimedia Commons</a>. Cropped to 16:9 and resized to 1280 by 720 WebP.</p>'))
    body += (
        '<section class="page-section" id="real-island"><p class="eyebrow">SECTION 7</p><h2>Real island photography</h2>'
        f'<p class="lead">AI images are used only for sport, club and cinema content. The {len(real)} concept images whose main subject was the island itself were replaced with real photographs '
        'reused under their Creative Commons or public domain terms. Each pair shows the concept image previously used next to the real photo in that slot now. Full credits are in LICENSE.md.</p>'
        + ''.join(real) + '</section>')
    html = ('<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            '<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#102d40">'
            '<meta name="description" content="Owner review gallery of every Sandy Sports image.">'
            '<title>Image gallery | Sandy Sports Club proposal</title><link rel="icon" href="/favicon.png" type="image/png">'
            '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/pages.css"><script src="/site.js" defer></script></head>'
            f'<body><div data-site-header></div><main id="main">{body}</main><div data-site-footer></div></body></html>')
    open(OUT, 'w').write(html)
    print(OUT, len(originals), 'originals,', len(new), 'new,', len(pairs), 'pairs,', len(balanced), 'balanced,', len(scale), 'redraws')


if __name__ == '__main__':
    main()
