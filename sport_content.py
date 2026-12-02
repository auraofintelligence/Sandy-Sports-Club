"""Render the shared sport copy for generated pages and existing guides."""
from html import escape
from sport_rules import SPORT_RULES, STARTER_RULES, JUNIOR, TBC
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
