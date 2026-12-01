"""Verify the spacing mode persistence path against current source and graph."""
import json

from dropdown_spacing_scope import JAVASCRIPT


REQUEST = 'app/Http/Requests/Awesome_Admin/HeaderNavigationRequest.php'
NORMALIZER = 'app/Support/FrontendMenuDropdownConfigNormalizer.php'
LEGACY = 'app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Menu_FE_Controller.php'
TEST = 'tests/Feature/HeaderNavigationDropdownIntegrationTest.php'
CONTROLLER = 'app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php'
CHANGES = 'app/Support/HeaderNavigationDropdownChanges.php'
BUILDER = 'app/Support/FrontendMenuBuilder.php'
EDITOR = 'public/assets/js/awesome-admin-header-navigation.js'
CHANGED_FILES = {JAVASCRIPT, REQUEST, NORMALIZER, LEGACY, TEST}


def verify_mode_persistence(root, output, artifact):
    def literal(source, text):
        rows = (root / source).read_text(encoding='utf-8').splitlines()
        matches = [(number, row.strip()) for number, row in enumerate(rows, 1) if text in row]
        assert len(matches) == 1, (source, text, matches)
        number, line = matches[0]
        return {'source': source, 'line': number, 'text': line}

    def symbol(source, label):
        matches = [node for node in output['nodes'] if node.get('source_file') == source and node['label'] == label]
        assert len(matches) == 1, (source, label, matches)
        return matches[0]

    graph_calls = []
    for caller_source, caller_label, target_source, target_label, token in (
        (JAVASCRIPT, 'saveForm()', JAVASCRIPT, 'changes()', 'const dropdownChanges = changes(false);'),
        (JAVASCRIPT, 'acceptSaved()', JAVASCRIPT, 'setCatalog()', 'setCatalog(items, parent.value);'),
        (CHANGES, '.persist()', CHANGES, '.normalize()', '$config = $this->normalize($change, $current);'),
        (CHANGES, '.normalize()', NORMALIZER, '.normalize()', '$config = FrontendMenuDropdownConfigNormalizer::normalize($change);'),
        (CONTROLLER, '.previewData()', CONTROLLER, '.dropdownItems()', "'data' => $this->dropdownItems()"),
        (CONTROLLER, '.dropdownItems()', BUILDER, '.items()', '}, FrontendMenuBuilder::items());'),
        (BUILDER, '.items()', NORMALIZER, '.normalize()', "isset($configs[$parentCode]) ? FrontendMenuDropdownConfigNormalizer::normalize("),
        (LEGACY, '.update_parentmenu_dropdown()', NORMALIZER, '.normalize()', '$normalized = FrontendMenuDropdownConfigNormalizer::normalize('),
    ):
        proof = literal(caller_source, token)
        source = symbol(caller_source, caller_label)
        target = symbol(target_source, target_label)
        endpoints = {source['id'], target['id']}
        matches = [e for e in output['links'] if e.get('source_file') == caller_source
                   and e.get('source_location') == f'L{proof["line"]}' and e.get('confidence') == 'EXTRACTED'
                   and e.get('relation') == 'calls' and {e['source'], e['target']} == endpoints]
        assert len(matches) == 1, (caller_source, caller_label, target_source, target_label, matches)
        graph_calls.append({**proof, 'caller': caller_label, 'target_source': target_source,
                            'callee': target_label, 'confidence': 'EXTRACTED'})

    source_evidence = [literal(source, token) for source, token in (
        (JAVASCRIPT, 'config.bootstrap.spacing_link_modes = Object.fromEntries('),
        (JAVASCRIPT, 'record.draft.config_json.bootstrap.spacing_link_modes[key] = mode;'),
        (EDITOR, 'const form = menu?.saveForm(savedPayload);'),
        (EDITOR, 'menu.acceptSaved(json.data?.dropdown_items);'),
        (REQUEST, "'dropdown_changes.*.config_json.bootstrap.spacing_link_modes' =>"),
        (REQUEST, 'Rule::in(FrontendMenuDropdownConfigNormalizer::SPACING_LINK_MODES)'),
        (CONTROLLER, "$dropdowns->persist($request->validated('dropdown_changes'"),
        (NORMALIZER, "$linkMode !== 'all' && in_array($linkMode, self::SPACING_LINK_MODES, true)"),
        (NORMALIZER, "['spacing_link_modes'][$group] = $linkMode;"),
        (LEGACY, "array_intersect_key($existingSettings['config_json']['bootstrap'], ['spacing_link_modes' => true])"),
        (TEST, '$this->assertSame($modes, $catalog[\'dropdown_config\'][\'config_json\'][\'bootstrap\'][\'spacing_link_modes\']);'),
    )]
    test = literal(TEST, 'function test_spacing_link_modes_persist_independently_of_spacing_values(')
    node = symbol(TEST, '.test_spacing_link_modes_persist_independently_of_spacing_values()')
    assert node.get('_origin') == 'ast' and node.get('source_location') == f'L{test["line"]}'
    record = {'graph_calls': graph_calls, 'source_evidence': source_evidence, 'test_symbol': test}
    (artifact / 'mode-persistence-scope.json').write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding='utf-8')
    return {'extracted_calls': len(graph_calls), 'source_literals': len(source_evidence), 'ast_regression_methods': 1}
