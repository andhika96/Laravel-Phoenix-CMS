"""Independently check the published one-file Graphify refresh."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re


root = Path.cwd()
artifact = Path(__file__).resolve().parent
output = root / 'graphify-out'
frontend_evidence = root / 'project-artifacts/header-navigation-spacing-anchor-20261201/after/firefox-results.json'


def load(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


preflight = load(artifact / 'preflight.json')
run = load(artifact / 'verification.json')
backup = load(artifact / 'backup-manifest.json')
assert all(digest(Path(record['backup'])) == record['sha256'] for record in backup.values())
assert backup['graph.json']['sha256'] == preflight['baseline_graph_sha256']
assert digest(output / 'graph.json') == run['graph_sha256'] != preflight['baseline_graph_sha256']
before = load(Path(backup['graph.json']['backup']))
after = load(output / 'graph.json')
changed, = preflight['changed_ast']
assert not preflight['changed_metadata']
assert digest(output / 'metadata-manifest.json') == backup['metadata-manifest.json']['sha256']
old_manifest = load(Path(backup['manifest.json']['backup']))
new_manifest = load(output / 'manifest.json')
assert old_manifest.keys() == new_manifest.keys()
assert {key for key in new_manifest if old_manifest[key] != new_manifest[key]} == {changed}
assert all(digest(root / source) == value for source, value in load(artifact / 'source-hashes-before.json').items())
assert load(artifact / 'git-before-refresh.json') == load(artifact / 'git-after-refresh.json')

old_nodes = {node['id']: node.get('source_file') for node in before['nodes']}
new_nodes = {node['id']: node.get('source_file') for node in after['nodes']}
assert len(new_nodes) == len(after['nodes'])
unaffected = {key for key, source in old_nodes.items() if source != changed}
assert unaffected <= new_nodes.keys()
assert all(old_nodes[key] == new_nodes[key] for key in unaffected)


def key(edge):
    return tuple(edge.get(field) for field in ('source', 'target', 'relation', 'confidence', 'source_file', 'source_location'))


retained = {key(edge) for edge in before['links'] if edge.get('source_file') != changed
            and {edge['source'], edge['target']} <= unaffected}
assert retained <= {key(edge) for edge in after['links']}
endpoints = [(edge['source'], edge['target']) for edge in after['links']]
assert all(source in new_nodes and target in new_nodes for source, target in endpoints)
distinct = set(endpoints) if after['directed'] else {tuple(sorted(pair)) for pair in endpoints}
assert len(distinct) == len(endpoints)

scope = load(artifact / 'dropdown-spacing-scope.json')
assert len(scope['source_button_anchor']) == 6
assert all((root / entry['source']).read_text(encoding='utf-8').splitlines()[entry['line'] - 1].strip() == entry['text']
           for entry in scope['source_button_anchor'])
assert 'showSpacingLinkMenu() --calls [EXTRACTED]--> positionSpacingLinkMenu()' in (artifact / 'path-spacing-popover.txt').read_text(encoding='utf-8-sig')
assert '8 px dari tombol link' in (output / 'GRAPH_REPORT.md').read_text(encoding='utf-8')
scripts = re.findall(r'<script[^>]*\bsrc=["\x27]([^"\x27]+)', (output / 'graph.html').read_text(encoding='utf-8'))
assert scripts and all(src.startswith('./') and (output / src).is_file() for src in scripts)

firefox = load(frontend_evidence)
assert digest(root / changed) == firefox['assetSha256']
assert all(check['passed'] for check in firefox['checks'])
placements = firefox['checks'][0]['detail']
assert len(placements) == 10 and all(abs(case['gapPx'] - 8) < 0.05 for case in placements)
result = {
    'mode': 'incremental local static Graphify', 'reextracted': changed, 'changed_metadata': [],
    'before_nodes': len(old_nodes), 'nodes': len(new_nodes), 'before_edges': len(before['links']), 'edges': len(endpoints),
    'unaffected_nodes_preserved': len(unaffected), 'unaffected_edges_preserved': len(retained),
    'duplicate_nodes': 0, 'duplicate_edges': 0, 'dangling_edges': 0, 'source_hash_mismatches': 0,
    'verified_inputs': preflight['registered_inputs_checked'], 'verified_backups': len(backup),
    'confidence': dict(Counter(edge.get('confidence', 'unspecified') for edge in after['links'])),
    'source_scope': run['dropdown_spacing_scope_checks'], 'graph_sha256': run['graph_sha256'],
    'backup': run['backup'], 'outputs': [str(output / name) for name in ('graph.json', 'graph.html', 'GRAPH_REPORT.md')],
    'offline_scripts': scripts, 'verified_git_state_preserved': True,
    'existing_firefox_evidence_for_same_asset': str(frontend_evidence),
    'verification_limit': 'This refresh is static. The referenced Firefox runtime checks predate this refresh.',
}
(artifact / 'final-qc.json').write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding='utf-8')
print(json.dumps(result, ensure_ascii=False))
