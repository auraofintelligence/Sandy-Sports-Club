"""Render the shared sport copy for generated pages and existing guides."""
from html import escape
from sport_rules import SPORT_RULES, STARTER_RULES, JUNIOR, TBC, CONCISE_RULES, SIZE_SOURCES
from sport_visuals import render_sport_visuals


def rows(items):
    return '<dl class="rules-list">' + ''.join(
        f'<div><dt>{escape(k)}</dt><dd>{escape(v)}</dd></div>' for k, v in items) + '</dl>'


def render_rules(title, slug):
    rule = SPORT_RULES[title]
    starter = STARTER_RULES[title]
    local = title in {'Beach cricket', 'Pickleball', 'Netball crossover', 'AFL crossover',
                     'Beach rugby league', 'Touch football', 'Island-made formats', 'Sand-trap chip-a-thon'}
    label = 'Rule reference and club variations' if local else 'Competition rules at a glance'
    note = ('This is a proposed club format. Agree the teams, scoring and any changes before play.'
            if rule['format'] == TBC else
            'This is a short summary of the reference rules. Sandy sessions may use clearly explained club variations.')
    source_label, source_url = rule['source']
    if title in CONCISE_RULES:
        # One rules list, said once: the size and rules, the illustrated steps, then a short
        # folded section for youth, age groups and other size notes, with the rule reference.
        concise = CONCISE_RULES[title]
        format_label = concise.get('format', rule['format'])
        source_label, source_url = concise.get('source', rule['source'])
        if rule['format'] == TBC:
            lead = ('A proposed club format, set out once. Nothing here is confirmed, '
                    'and the organiser agrees the details before play.')
            note = 'This is a proposed club format. Agree the teams, scoring and any changes before play.'
        elif local:
            lead = ('The reference game in short, with a size for a sand version. '
                    'Sandy sessions would agree clearly explained club variations before play.')
            note = 'Sandy sessions would use clearly explained club variations.'
        else:
            lead = 'The official rules, in short. Sandy sessions may agree clearly explained club variations before play.'
            note = 'Sandy sessions may use clearly explained club variations.'
        return ('<section id="how-its-played" class="page-section alt">'
                '<p class="eyebrow">HOW IT\'S PLAYED</p><h2>How to play</h2>'
                '<p class="lead">' + escape(lead) + '</p>'
                '<p class="rules-format' + (' tbc' if local else '') + '"><strong>'
                + escape(format_label) + '</strong>. ' + escape(note) + '</p>'
                + rows(concise['rules']) + render_sport_visuals(slug)
                + '<details class="rules-official"><summary>' + escape(concise['more_label']) + '</summary>'
                + rows(concise['more'])
                + f'<p class="rules-source">Rule reference: <a href="{escape(source_url, quote=True)}" '
                + f'rel="noopener">{escape(source_label)}</a>. '
                + f'Where the size comes from: <a href="/sources.html#size-{slug}">Sources and credits</a>.</p>'
                + '</details></section>')
    return ('<section id="how-its-played" class="page-section alt">'
                '<p class="eyebrow">HOW IT\'S PLAYED</p><h2>How to play</h2>'
                '<p class="lead">' + escape(concise['lead']) + '</p>'
                '<p class="rules-format"><strong>' + escape(rule['format']) + '</strong>. '
                + escape(concise['note']) + '</p>'
                + rows(concise['rules']) + render_sport_visuals(slug)
                + '<details class="rules-official"><summary>' + escape(concise['more_label']) + '</summary>'
                + rows(concise['more'])
                + f'<p class="rules-source">Rule reference: <a href="{escape(source_url, quote=True)}" '
                + f'rel="noopener">{escape(source_label)}</a>. '
                + f'Court size source: <a href="/sources.html#{concise["sources_anchor"]}">Sources and credits</a>.</p>'
                + '</details></section>')
    return ('<section id="how-its-played" class="page-section alt">'
            '<p class="eyebrow">HOW IT\'S PLAYED</p><h2>How to play</h2>'
            '<p class="lead">New to the game? Start here. These are proposed beginner sessions; '
            'the organiser explains the format, equipment and age group before you play.</p>'
            '<p class="rules-format"><strong>Have a go</strong>. ' + escape(starter['intro']) + '</p>'
            + rows(starter['rules']) + render_sport_visuals(slug)
            + '<details class="rules-official"><summary>' + label + '</summary>'
            + '<p class="rules-format' + (' tbc' if local else '') + '"><strong>'
            + escape(rule['format']) + '</strong>. ' + note + '</p>' + rows(rule['rules'])
            + f'<p class="rules-source">Rule reference: <a href="{escape(source_url, quote=True)}" '
            + f'rel="noopener">{escape(source_label)}</a>.</p></details></section>')


def render_juniors(title):
    junior = JUNIOR.get(title)
    reference = ''
    if junior:
        description, (label, url) = junior
        reference = (f'<p>{escape(description)} These are reference programmes; '
                     'Sandy Sports is not claiming to run an accredited programme.</p>'
                     f'<p class="rules-source"><a href="{escape(url, quote=True)}">{escape(label)}</a></p>')
    return ('<section class="page-section sunny"><p class="eyebrow">KIDS, TEENS AND FAMILIES</p>'
            '<h2>Start small, build confidence</h2><p class="lead">The aim is a club for every generation. '
            'Each session needs a suitable age group, pace, equipment and level of supervision.</p>'
            + rows([
                ('First go', 'Short games, simple skills and plenty of turns. Younger children need a specifically planned session, not an adult game scaled down on the spot.'),
                ('Kids and teens', 'Proposed groups are 8 to 12 and 13 to 17, with younger tasters and family sessions to be agreed with families and coaches.'),
                ('Want more?', 'Coached training and regional competitions could follow through partner clubs and each sport\'s own age-group rules.'),
                ('Your pace', 'Adults can choose social play or a stronger challenge. Tell the organiser about any access needs or changes that would help you join in.')])
            + reference
            + '<p class="rules-source">Junior sessions depend on suitable coaches, guardian permission and the club\'s child safety arrangements. '
            'Competition and Olympic selection sit with the relevant sport bodies; a Sandy session does not guarantee a pathway.</p></section>')


def render_size_sources():
    """The sources.html section that cites every court and field size on the sport pages."""
    entries = ''
    for slug, title, kind, text, links in SIZE_SOURCES:
        sources = '; '.join(f'<a href="{escape(url, quote=True)}" rel="noopener">{escape(label)}</a>' for label, url in links)
        entries += (f'<div id="size-{slug}"><dt>{escape(title)}</dt><dd><strong>{kind} size.</strong> '
                    f'{escape(text)} Source: {sources}.</dd></div>')
    return ('<section class="page-section" id="sport-sizes"><p class="eyebrow">SPORT COURT AND FIELD SIZES</p>'
            '<h2>Court and field sizes on the sport pages</h2>'
            '<p class="lead">Where a beach sport has a formal size from its governing body, the sport page uses it and links here. '
            'Where there is no formal beach size, the sport page shows a clearly labelled suggested size instead. '
            'Every size here is for a proposed club and nothing is built or booked yet.</p>'
            '<dl class="rules-list">' + entries + '</dl></section>')
