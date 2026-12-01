"""Check the new graph against exact literals and call sites in active source."""
import hashlib
import json
import re


JAVASCRIPT = 'public/assets/js/awesome-admin-header-navigation-menu.js'
STYLESHEET = 'public/assets/css/header-navigation/awesome-admin-header-navigation-menu.css'
VIEW = 'resources/views/awesome_admin/header_navigation/header_navigation_menu.blade.php'
LAYOUT = 'resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'


def verify_dropdown_spacing(root, output, artifact):
    rows = {rel: (root / rel).read_text(encoding='utf-8').splitlines() for rel in (JAVASCRIPT, STYLESHEET, VIEW, LAYOUT)}
    nodes = {node['id']: node for node in output['nodes']}
    links = output['links']

    def literal(source, token):
        matches = [(number, line.strip()) for number, line in enumerate(rows[source], 1) if token in line]
        assert len(matches) == 1, (source, token, matches)
        number, text = matches[0]
        return {'source': source, 'line': number, 'text': text}

    symbols = {}
    for name in ('syncSpacingLink', 'syncSpacing', 'updateSpacing', 'closeSpacingLinkMenu',
                 'showSpacingLinkMenu', 'positionSpacingLinkMenu'):
        proof = literal(JAVASCRIPT, f'function {name}(')
        candidates = [node for node in nodes.values() if node.get('source_file') == JAVASCRIPT and node['label'] == name + '()']
        assert len(candidates) == 1, name
        node = candidates[0]
        assert node.get('_origin') == 'ast' and node.get('source_location') == f'L{proof["line"]}', node
        symbols[name] = {'id': node['id'], **proof}

    calls = []
    for caller, callee in (('syncSpacing', 'syncSpacingLink'), ('updateSpacing', 'syncSpacing'),
                           ('positionSpacingLinkMenu', 'closeSpacingLinkMenu'), ('showSpacingLinkMenu', 'positionSpacingLinkMenu')):
        endpoints = {symbols[caller]['id'], symbols[callee]['id']}
        edges = [e for e in links if {e['source'], e['target']} == endpoints and e.get('relation') == 'calls'
                 and e.get('source_file') == JAVASCRIPT and e.get('confidence') == 'EXTRACTED']
        assert len(edges) == 1, (caller, callee, edges)
        line = int(edges[0]['source_location'].removeprefix('L'))
        assert re.search(r'\b' + callee + r'\(', rows[JAVASCRIPT][line - 1]), (caller, callee, line)
        calls.append({'caller': caller, 'callee': callee, 'line': line, 'confidence': 'EXTRACTED'})

    layout_refs = []
    for target, token, relation in ((VIEW, "@include('awesome_admin.header_navigation.header_navigation_menu')", 'includes'),
                                    (JAVASCRIPT, 'assets/js/awesome-admin-header-navigation-menu.js', 'references'),
                                    (STYLESHEET, 'assets/css/header-navigation/awesome-admin-header-navigation-menu.css', 'references_stylesheet')):
        proof = literal(LAYOUT, token)
        matches = [e for e in links if e.get('source_file') == LAYOUT and e.get('source_location') == f'L{proof["line"]}'
                   and e.get('confidence') == 'EXTRACTED' and e.get('relation') == relation
                   and {nodes[e['source']].get('source_file'), nodes[e['target']].get('source_file')} == {LAYOUT, target}]
        assert len(matches) == 1, (target, matches)
        layout_refs.append({**proof, 'target': target, 'relation': relation, 'confidence': 'EXTRACTED'})

    css_node = next(n for n in nodes.values() if n.get('source_file') == STYLESHEET and n.get('_origin') == 'local_metadata')
    assert css_node.get('representation') == 'file_metadata_only'
    assert css_node.get('content_sha256') == hashlib.sha256((root / STYLESHEET).read_bytes()).hexdigest()

    mode_tokens = ("'all' => ['link', 'Link all sides'", "'vertical' => ['arrows-alt-v', 'Link Top & Bottom'",
                   "'horizontal' => ['arrows-alt-h', 'Link Right & Left'", "'pairs' => ['arrows-alt', 'Link both pairs'",
                   "'none' => ['unlink', 'Unlink all sides'")
    modes = [literal(VIEW, token) for token in mode_tokens]
    popover = [literal(source, token) for source, token in (
        (VIEW, 'popover="manual"'), (STYLESHEET, 'position: fixed; inset: 0 auto auto 0'),
        (JAVASCRIPT, 'spacing.linkMenu.showPopover?.()'), (JAVASCRIPT, 'linkMenu.hidePopover?.()'),
        (JAVASCRIPT, 'above >= menuHeight || above >= below'),
        (JAVASCRIPT, 'pairs: [verticalSpacingPair, horizontalSpacingPair]'),
    )]
    anchor = [literal(JAVASCRIPT, token) for token in (
        'const anchor = link.getBoundingClientRect();',
        'const gap = 8;',
        'const above = Math.max(0, anchor.top - viewportTop - gap);',
        'const below = Math.max(0, viewportBottom - anchor.bottom - gap);',
        'const opensAbove = above >= menuHeight || above >= below;',
        'const top = opensAbove ? anchor.top - gap - linkMenu.getBoundingClientRect().height : anchor.bottom + gap;',
    )]
    report = {'symbols': symbols, 'extracted_calls': calls, 'layout_references': layout_refs, 'source_modes': modes,
              'source_popover_and_pair_configuration': popover, 'source_button_anchor': anchor, 'stylesheet_representation': css_node['representation']}
    (artifact / 'dropdown-spacing-scope.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    return {'ast_symbols': len(symbols), 'extracted_calls': len(calls), 'layout_references': len(layout_refs),
            'source_modes': len(modes), 'source_literals': len(popover), 'anchor_literals': len(anchor)}
