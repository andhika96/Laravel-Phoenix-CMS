"""Verify the current Graphify outputs against the original snapshot and live source."""
import hashlib
import json
import re
import subprocess
from pathlib import Path


root = Path(__file__).resolve().parents[2]
artifact = Path(__file__).resolve().parent
out = root / 'graphify-out'


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def source_name(name):
    return Path(name).relative_to(root).as_posix()


plan = load(artifact / 'plan.json')
proof = load(artifact / 'verification.json')
snapshots = sorted(artifact.glob('backup-manifest.json.bak_*_scope_verification'))
assert len(snapshots) == 1
original_backups = load(snapshots[0])
current_backups = load(artifact / 'backup-manifest.json')
for group in (original_backups, current_backups):
    assert all(sha256(Path(item['backup'])) == item['sha256'] for item in group.values())

graph = load(out / 'graph.json')
original = load(Path(original_backups['graph.json']['backup']))
manifest = load(out / 'manifest.json')
meta = load(out / 'metadata-manifest.json')
assert sha256(out / 'graph.json') == proof['graph_sha256']
expected_code = {source_name(name) for name in plan['code_files']}
assert expected_code <= manifest.keys()
for name in expected_code:
    assert manifest[name]['ast_hash'] == hashlib.md5((root / name).read_bytes()).hexdigest(), name
assert set(meta) == {source_name(name) for name in plan['metadata_files']}
assert all(value == sha256(root / name) for name, value in meta.items())
source_hashes = load(artifact / 'source-hashes-before.json')
assert all(value == sha256(root / name) for name, value in source_hashes.items())

nodes = {node['id']: node for node in graph['nodes']}
links = graph['links']
assert len(nodes) == len(graph['nodes'])
assert len({tuple(sorted((edge['source'], edge['target']))) for edge in links}) == len(links)
assert all(edge['source'] in nodes and edge['target'] in nodes for edge in links)
sources = {node['source_file'] for node in nodes.values() if node.get('source_file')}
assert expected_code | set(meta) <= sources <= set(source_hashes)
assert not set(plan['prune']) & sources

changed = {source_name(name) for name in plan['changed'] + plan['changed_metadata']} | set(plan['prune'])
retained = {
    node['id']: node['source_file'] for node in original['nodes']
    if node.get('source_file') and node['source_file'] not in changed
}
assert all(node_id in nodes and nodes[node_id]['source_file'] == source for node_id, source in retained.items())
assert len(retained) == proof['unchanged_nodes_preserved']


def self_calls(items):
    return {
        (edge['source'], edge.get('source_file'), edge.get('relation'))
        for edge in items if edge['source'] == edge['target']
    }


previous_loops, current_loops = self_calls(original['links']), self_calls(links)
assert current_loops <= previous_loops, sorted(current_loops - previous_loops)

literal = load(artifact / 'literal-scope.json')
file_pairs = {
    (nodes[edge['source']].get('source_file'), nodes[edge['target']].get('source_file'))
    for edge in links
}
assert all((item['source'], item['target']) in file_pairs for item in literal['verified'])
vue_source = 'public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js'
vue_symbols = {
    node['label']: node.get('source_location') for node in nodes.values()
    if node.get('source_file') == vue_source and node.get('qualified_name')
}
vue_lines = (root / vue_source).read_text(encoding='utf-8').splitlines()
target_methods = {}
for name in ['isActiveRevision', 'canActivate', 'changeProfile']:
    line = vue_symbols[f'{name}()']
    assert re.search(r'\b' + name + r'\s*\(', vue_lines[int(line[1:]) - 1])
    target_methods[name] = line

scripts = re.findall(r"""<script\b[^>]*\bsrc=['"]([^'"]+)""", (out / 'graph.html').read_text(encoding='utf-8'), re.I)
assert scripts == ['./vis-network.min.js']
assert (out / 'vis-network.min.js').is_file()
git_before = load(artifact / 'git-before-refresh.json')
assert git_before == load(artifact / 'git-after-refresh.json')
git = ['git', '--no-optional-locks', '-C', str(root)]
assert subprocess.check_output(git + ['rev-parse', 'HEAD'], text=True).strip() == git_before['head']
assert hashlib.sha256(subprocess.check_output(git + ['diff', '--cached', '--binary'])).hexdigest() == git_before['index_diff_sha256']
status = subprocess.check_output(git + ['status', '--porcelain=v1', '--untracked-files=all', '--', ':!project-artifacts', ':!graphify-out'], text=True)
assert status == git_before['source_status']
result = {
    'original_backup_files_verified': len(original_backups),
    'current_backup_files_verified': len(current_backups),
    'code_manifest_checks': len(expected_code), 'metadata_manifest_checks': len(meta),
    'source_files_unchanged': len(source_hashes), 'untouched_nodes_with_original_source': len(retained),
    'old_self_calls': len(previous_loops), 'retained_self_calls': len(current_loops), 'new_self_calls': 0,
    'code_indexed_as_file_metadata': sorted(
        {node['source_file'] for node in nodes.values() if node.get('representation') == 'file_metadata_only'}
        & {source_name(name) for name in plan['changed']}
    ),
    'directed_scope_checks': len(literal['verified']), 'storage_vue_methods': target_methods,
    'local_html_assets': scripts, 'git_source_head_index_match': True,
}
(artifact / 'final-structural-qc.json').write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding='utf-8')
print(json.dumps(result, indent=2, ensure_ascii=False))
