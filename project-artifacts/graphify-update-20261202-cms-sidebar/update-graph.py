"""Refresh the Phoenix CMS sidebar source map with the existing local Graphify workflow."""
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from hashlib import md5, sha256
import json
from pathlib import Path
import re
import runpy
import shutil
import sys

from graphify.analyze import god_nodes, suggest_questions, surprising_connections
from graphify.build import build_merge
from graphify.cluster import cluster, community_member_sigs, remap_communities_to_previous, score_all
from graphify.detect import save_manifest
from graphify.export import to_json
from graphify.exporters.html import to_html
from graphify.extract import extract
from graphify.report import generate
from tree_sitter import Language, Parser
from tree_sitter_javascript import language

artifact = Path(__file__).resolve().parent
root = artifact.parents[1]
out = root / 'graphify-out'
helper_folder = root / 'project-artifacts/graphify-update-20261201-spacing-mode-persistence'
sys.path.insert(0, str(helper_folder))
from laravel_links import add_laravel_links
from vue_options import add_vue_options

helpers = runpy.run_path(str(helper_folder / 'update-graph.py'))
sha, write, git_state, clean_delta, publish = (
    helpers[name] for name in ('sha', 'write', 'git_state', 'clean_delta', 'publish')
)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def source_path(rel):
    file = root / rel
    assert file.resolve().is_relative_to(root) and file.is_file(), rel
    assert rel == 'composer.json' or file.parts[len(root.parts)] in {
        'app', 'bootstrap', 'database', 'public', 'resources', 'routes', 'tests',
    }, rel
    assert not set(file.relative_to(root).parts) & {'vendor', 'node_modules', 'storage', 'cache', 'graphify-out', 'project-artifacts'}, rel
    assert '.bak' not in file.name and not file.name.startswith('.env') and '.min.' not in file.name, rel
    return file


def file_index(graph):
    return {
        data['source_file']: node for node, data in graph.nodes(data=True)
        if data.get('source_file') and (
            data.get('label', '').rsplit('/', 1)[-1] == Path(data['source_file']).name
            or data.get('representation') == 'file_metadata_only'
        )
    }


def line_with(source, token):
    for number, line in enumerate(source_path(source).read_text(encoding='utf-8-sig').splitlines(), 1):
        if token in line:
            return number
    raise AssertionError(f'Current source reference not found in {source}: {token}')


def verified_edges(graph, nodes, literal, paired):
    symbol_ids = {
        (data.get('source_file'), data['label'].lstrip('.')): node
        for node, data in graph.nodes(data=True)
    }
    evidence = []

    def add(source, source_symbol, token, target, target_symbol, target_token, relation):
        location = line_with(source, token)
        a = nodes[source] if source_symbol is None else symbol_ids[source, source_symbol]
        b = nodes[target] if target_symbol is None else symbol_ids[target, target_symbol]
        item = dict(source=source, line=location, target=target, relation=relation,
                    literal=token, source_node=a, target_node=b)
        if target_token is not None:
            item.update(target_line=line_with(target, target_token), target_literal=target_token)
        assert not any({a, b} == {entry['source_node'], entry['target_node']} for entry in evidence), item
        graph.add_edge(
            a, b, relation=relation, _src=a, _tgt=b, confidence='EXTRACTED',
            confidence_score=1.0, weight=1.0, source_file=source, source_location=f'L{location}',
            _origin='local_laravel_literal', evidence='Literal reference in current source',
        )
        evidence.append(item)

    for source, target, token, *relation in literal:
        add(source, None, token, target, None, None, relation[0] if relation else 'references')
    for entry in paired:
        add(*entry)
    return evidence


def edge_key(edge):
    ends = tuple(sorted((edge['source'], edge['target'])))
    return ends + tuple(edge.get(key) for key in ('relation', 'confidence', 'source_file', 'source_location'))

def index_vue_function_properties(graph, nodes, expected):
    """Capture Vue Options API methods declared with function expressions."""
    parser = Parser(Language(language()))
    for source, *names in expected:
        if not source.endswith('.js'):
            continue
        pending = {name.removesuffix('()') for name in names}
        stack = [parser.parse(source_path(source).read_bytes()).root_node]
        while stack and pending:
            node = stack.pop()
            stack.extend(node.named_children)
            if node.type != 'pair' or not node.parent.parent or node.parent.parent.type != 'pair':
                continue
            section = node.parent.parent.child_by_field_name('key')
            value = node.child_by_field_name('value')
            key = node.child_by_field_name('key').text.decode('utf-8')
            if section.text != b'methods' or key not in pending or value.type != 'function_expression':
                continue
            host, location = nodes[source], f'L{node.start_point.row + 1}'
            method = f'{host}_vue_methods_{key}'
            graph.add_node(method, label=f'{key}()', source_file=source, source_location=location, file_type='code', _origin='ast')
            graph.add_edge(host, method, relation='contains', _src=host, _tgt=method, confidence='EXTRACTED',
                           confidence_score=1.0, weight=1.0, source_file=source, source_location=location, _origin='ast')
            pending.remove(key)


scope = read(artifact / 'scope.json')
sources = set(scope['Sidebar CMS'])
paths = {source: source_path(source) for source in sorted(sources)}
ast_manifest = read(out / 'manifest.json')
metadata = read(out / 'metadata-manifest.json')
previous = read(out / 'graph.json')
old_sources = {node['id']: node.get('source_file') for node in previous['nodes']}
unique_sources = set(old_sources.values()) - {None, ''}
code = {
    source: path for source, path in paths.items() if path.suffix != '.css'
    and (source not in unique_sources or ast_manifest.get(source, {}).get('ast_hash') != md5(path.read_bytes()).hexdigest())
}
styles = {
    source: path for source, path in paths.items() if path.suffix == '.css'
    and (source not in unique_sources or metadata.get(source) != sha(path))
}
modified = code.keys() | styles.keys()
assert modified, 'The requested sources already match the snapshot.'
references = scope['literal_references'].copy()
referenced_pairs = {frozenset(entry[:2]) for entry in references}
previous_scope = artifact.parent / 'graphify-update-20261202-device-limit-branding' / 'scope.json'
for entry in read(previous_scope)['literal_references']:
    pair = frozenset(entry[:2])
    if pair & modified and pair not in referenced_pairs:
        references.append(entry)
        referenced_pairs.add(pair)
mentions = {path for entry in references for path in entry[:2]}
mentions.update(path for entry in scope['paired_references'] for path in (entry[0], entry[3]))
hashes = {source: sha(source_path(source)) for source in sorted(sources | mentions)}
before_git = git_state(root)
write(artifact / 'preflight.json', {
    'new_sources': sorted(modified - unique_sources), 'changed_code': sorted(code),
    'changed_stylesheets': sorted(styles), 'matched_scope': sorted(sources - modified),
    'baseline_graph_sha256': sha(out / 'graph.json'), 'source_sha256': hashes,
    'head': before_git['head'], 'baseline_nodes': len(old_sources), 'baseline_edges': len(previous['links']),
})
write(artifact / 'git-before.json', before_git)

stamp = datetime.now(timezone(timedelta(hours=7))).strftime('%Y%m%d_%H%M%S')
stage = artifact / f'stage_{stamp}'
backup = artifact / f'backup_{stamp}' / 'graphify-out'
stage.mkdir()
outputs = (
    'graph.json', 'graph.html', 'GRAPH_REPORT.md', 'README.md', 'manifest.json', 'metadata-manifest.json',
    '.graphify_analysis.json', '.graphify_labels.json', '.graphify_labels.json.sig',
    '.graphify_ast.json', '.graphify_extract.json', '.graphify_detect.json',
)
backup_manifest = artifact / 'backup-manifest.json'
backups = read(backup_manifest) if backup_manifest.exists() else {}
if backups:
    assert set(backups) == set(outputs)
    assert all(sha(out / name) == sha(Path(entry['backup'])) == entry['sha256'] for name, entry in backups.items())
    backup = Path(backups['graph.json']['backup']).parent
else:
    backup.mkdir(parents=True)
    for name in outputs:
        copy = backup / f'{name}.bak_{stamp}_cms_sidebar'
        shutil.copy2(out / name, copy)
        digest = sha(out / name)
        assert sha(copy) == digest, name
        backups[name] = {'backup': str(copy), 'sha256': digest}
    write(backup_manifest, backups)
assert backups['graph.json']['sha256'] == read(artifact / 'preflight.json')['baseline_graph_sha256']
print(f'Verified {len(backups)} backups. Extracting {len(code)} code files and recording {len(styles)} stylesheets.', flush=True)

context = [node for node in previous['nodes'] if node.get('source_file') not in modified]
unchanged = {node['id']: node['source_file'] for node in context if node.get('source_file')}
delta = extract(list(code.values()), cache_root=artifact, root=root, max_workers=1, resolution_context_nodes=context)
ast_qc = clean_delta(delta, root, unchanged)
existing_by_id = {node['id']: node for node in context}
# The Blade extractor gives shared @extends names a global ID and the caller's source path.
shared_blade = {
    edge['target'] for edge in delta['edges']
    if edge['relation'] == 'extends' and (edge.get('source_file') or '').endswith('.blade.php')
}
reused_blade = {
    node['id']: unchanged[node['id']]
    for node in delta['nodes']
    if node['id'] in shared_blade and node['id'] in unchanged
    and node.get('source_location') is None
    and existing_by_id[node['id']].get('source_location') is None
    and node['label'] == existing_by_id[node['id']]['label']
}
delta['nodes'] = [node for node in delta['nodes'] if node['id'] not in reused_blade]
ast_qc['shared_blade_references_preserved'] = reused_blade
write(artifact / 'ast-provenance-qc.json', ast_qc)
graph = build_merge([delta], graph_path=out / 'graph.json', root=root, ast_sources=list(code.values()), dedup=False)

for edge in previous['links']:
    u, v = edge['source'], edge['target']
    if edge.get('source_file') not in modified and u in graph and v in graph and not graph.has_edge(u, v):
        graph.add_edge(u, v, **{key: value for key, value in edge.items() if key not in {'source', 'target'}})

nodes = file_index(graph)
for source, path in styles.items():
    node = nodes.get(source, 'local_metadata_' + re.sub(r'[^a-zA-Z0-9_]', '_', source))
    graph.add_node(node, label=source, source_file=source, source_location='L1', file_type='stylesheet',
                   _origin='local_metadata', representation='file_metadata_only',
                   content_sha256=hashes[source], bytes=path.stat().st_size)
for source in code.keys() - file_index(graph).keys():
    node = 'local_source_file_' + sha256(source.encode()).hexdigest()[:24]
    graph.add_node(node, label=source, source_file=source, source_location='L1', file_type='file',
                   _origin='local_file_metadata', representation='file_metadata_only', content_sha256=hashes[source])
nodes = file_index(graph)
add_laravel_links(graph, root, nodes, set(code))
vue_members = add_vue_options(graph, root, set(code))
index_vue_function_properties(graph, nodes, scope['symbols'])
evidence = verified_edges(graph, nodes, references, scope['paired_references'])

symbols = defaultdict(dict)
for _, data in graph.nodes(data=True):
    if data.get('source_file') in sources:
        label = data['label'].lstrip('.')
        symbols[data['source_file']][label] = data.get('source_location')
verified_symbols = []
for source, *names in scope['symbols']:
    for name in names:
        assert name in symbols[source], f'Missing indexed symbol {name} in {source}'
        verified_symbols.append({'source': source, 'symbol': name, 'location': symbols[source][name]})
write(artifact / 'literal-scope.json', {'references': evidence, 'symbols': verified_symbols, 'vue_members': len(vue_members)})

previous_communities = {node['id']: node['community'] for node in context if 'community' in node}
communities = remap_communities_to_previous(cluster(graph), previous_communities)
cohesion = score_all(graph, communities)
labels = {}
for group, members in communities.items():
    folders = [str(Path(graph.nodes[node]['source_file']).parent.as_posix())
               for node in members if graph.nodes[node].get('source_file')]
    labels[group] = Counter(folders).most_common(1)[0][0] if folders else 'External symbols'
gods = god_nodes(graph)
surprises = surprising_connections(graph, communities)
questions = suggest_questions(graph, communities, labels)

assert to_json(graph, communities, str(stage / 'graph.json'), community_labels=labels, built_at_commit=before_git['head'])
current = read(stage / 'graph.json')
current_sources = {node['id']: node.get('source_file') for node in current['nodes']}
edges = current['links']
pairs = {tuple(sorted((edge['source'], edge['target']))) for edge in edges}
assert len(current_sources) == len(current['nodes']), 'Duplicate node IDs'
assert len(pairs) == len(edges), 'Duplicate edges'
assert all(edge['source'] in current_sources and edge['target'] in current_sources for edge in edges), 'Dangling edges'
assert all(current_sources.get(node) == source for node, source in unchanged.items()), 'An unaffected node is missing'
active_sources = set(current_sources.values()) - {None, ''}
assert sources <= active_sources <= unique_sources | sources, 'Unexpected graph scope'
assert {edge['source_file'] for edge in edges if edge.get('source_file')} <= unique_sources | sources
by_pair = {tuple(sorted((edge['source'], edge['target']))): edge for edge in edges}
for item in evidence:
    pair = tuple(sorted((item['source_node'], item['target_node'])))
    edge = by_pair[pair]
    assert edge['confidence'] == 'EXTRACTED' and edge['source_location'] == f"L{item['line']}", item
    assert edge['source_file'] == item['source'], item
unaffected_edges = {
    edge_key(edge) for edge in previous['links']
    if edge.get('source_file') not in modified
    and old_sources[edge['source']] not in modified and old_sources[edge['target']] not in modified
}
lost = unaffected_edges - {edge_key(edge) for edge in edges}
assert not lost, f'{len(lost)} unaffected edges are missing'

detection = read(out / '.graphify_detect.json')
seen_code = {Path(file).resolve() for file in detection['files']['code']}
detection['files']['code'].extend(str(file) for file in code.values() if file not in seen_code)
detection['total_files'] = len(active_sources)
detection['warning'] = ''
report = generate(graph, communities, cohesion, labels, gods, surprises, detection,
                  {'input': 0, 'output': 0}, str(root), suggested_questions=questions)
date = f'{stamp[:4]}-{stamp[4:6]}-{stamp[6:8]}'
note = (
    f'\n## Verifikasi pembaruan lokal {date}\n\n'
    f'Pembaruan incremental sidebar Lucent dan safe triangle pada enam layout CMS mencakup {len(code)} berkas kode '
    f'dan {len(styles)} stylesheet dari working tree dengan HEAD {before_git["head"][:9]}. '
    'Estimasi jumlah kata berasal dari snapshot sebelumnya. Stylesheet diwakili sebagai metadata berkas. '
    f'Bukti pemeriksaan statis dan backup tersedia di {artifact.as_posix()}.\n'
)
(stage / 'GRAPH_REPORT.md').write_text(report + note, encoding='utf-8')
(stage / 'README.md').write_text(f'# Graphify lokal Phoenix\n{note}\nPembaruan berikutnya menunggu instruksi manual.\n', encoding='utf-8')
write(stage / '.graphify_analysis.json', dict(communities=communities, cohesion=cohesion, gods=gods, surprises=surprises, questions=questions))
write(stage / '.graphify_labels.json', labels)
write(stage / '.graphify_labels.json.sig', community_member_sigs(communities))
write(stage / '.graphify_ast.json', delta)
write(stage / '.graphify_extract.json', {'nodes': current['nodes'], 'edges': edges, 'hyperedges': current.get('hyperedges', [])})
write(stage / '.graphify_detect.json', detection)
write(stage / 'metadata-manifest.json', metadata | {source: hashes[source] for source in styles})
shutil.copy2(out / 'manifest.json', stage / 'manifest.json')
save_manifest({'code': [str(path) for path in code.values()]}, str(stage / 'manifest.json'), kind='ast', root=root)

library = out / 'vis-network.min.js'
assert library.is_file(), 'Offline visualization library is missing'
library_hash = sha(library)
to_html(graph, communities, str(stage / 'graph.html'), community_labels=labels, node_limit=5000)
html = (stage / 'graph.html').read_text(encoding='utf-8')
html = re.sub(r'https://(?:unpkg.com|cdn.jsdelivr.net/npm)/vis-network[^"\s<>]*', './vis-network.min.js', html)
assert './vis-network.min.js' in html and not re.search(r'<script[^>]+src=["\x27]https?://', html)
(stage / 'graph.html').write_text(html, encoding='utf-8')

new_ast = read(stage / 'manifest.json')
new_meta = read(stage / 'metadata-manifest.json')
assert all(new_ast[source]['ast_hash'] == md5(path.read_bytes()).hexdigest() for source, path in code.items())
assert all(new_meta[source] == sha(path) for source, path in styles.items())
assert all(new_ast.get(source) == entry for source, entry in ast_manifest.items() if source not in code)
assert all(new_meta.get(source) == entry for source, entry in metadata.items() if source not in styles)
assert all(sha(source_path(source)) == expected for source, expected in hashes.items())
assert git_state(root) == before_git, 'Git or source status changed before publication'

publish(stage, out, backups, stamp)
after_git = git_state(root)
assert after_git == before_git, 'Git or source status changed during publication'
assert all(sha(out / f.name) == sha(f) for f in stage.iterdir()) and sha(library) == library_hash
assert all(sha(Path(entry['backup'])) == entry['sha256'] for entry in backups.values())
write(artifact / 'git-after.json', after_git)
checks = {
    'mode': 'scoped incremental local static Graphify',
    'before_nodes': len(old_sources), 'nodes': len(current_sources), 'before_edges': len(previous['links']), 'edges': len(edges),
    'code_extracted': len(code), 'stylesheet_metadata_updated': len(styles), 'features': {'Sidebar CMS': sorted(modified)},
    'unaffected_nodes_preserved': len(unchanged), 'unaffected_edges_preserved': len(unaffected_edges),
    'duplicate_nodes': 0, 'duplicate_edges': 0, 'dangling_edges': 0, 'source_hash_mismatches': 0,
    'literal_references_verified': len(evidence), 'symbols_verified': len(verified_symbols),
    'confidence': dict(Counter(edge.get('confidence', 'unspecified') for edge in edges)),
    'backup': str(backup), 'verified_backups': len(backups), 'outputs': [str(out / name) for name in outputs],
    'graph_sha256': sha(out / 'graph.json'), 'offline_scripts': ['./vis-network.min.js'], 'git_and_source_preserved': True,
}
write(artifact / 'final-qc.json', checks)
print(json.dumps({key: value for key, value in checks.items() if key not in {'features', 'outputs'}}, ensure_ascii=False), flush=True)
