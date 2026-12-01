"""Plan the approved three-file refresh from the last local Graphify checkpoint."""
import hashlib
import json
from pathlib import Path

from dropdown_spacing_scope import JAVASCRIPT, STYLESHEET, VIEW


root = Path.cwd().resolve()
artifact = Path(__file__).resolve().parent
previous = root / 'project-artifacts/backups/graphify-update-20261201_110551-spinner-focus/retry-01'
output = root / 'graphify-out'


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(name, data):
    (artifact / name).write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')


previous_hashes = read(previous / 'source-hashes-before.json')
plan = read(previous / 'plan.json')
ast_manifest = read(output / 'manifest.json')
metadata_manifest = read(output / 'metadata-manifest.json')
baseline_path = output / 'graph.json'
baseline_hash = hashlib.sha256(baseline_path.read_bytes()).hexdigest()
assert baseline_hash == read(previous / 'final-qc.json')['graph_sha256'], 'The active graph changed since the prior refresh'
baseline = read(baseline_path)

ast_inputs = {Path(p).relative_to(root).as_posix() for p in plan['code_files']}
metadata_inputs = {Path(p).relative_to(root).as_posix() for p in plan['metadata_files']}
assert ast_inputs <= ast_manifest.keys()
assert metadata_inputs == metadata_manifest.keys()
assert ast_inputs | metadata_inputs <= previous_hashes.keys()

current_hashes = {}
changed_ast = set()
changed_metadata = set()
for rel in previous_hashes:
    path = root / rel
    assert root in path.resolve().parents, rel
    assert not any(part in {'.env', 'project-artifacts', 'graphify-out', 'node_modules'} for part in Path(rel).parts) and Path(rel).parts[0] != 'vendor', rel
    assert '.bak' not in path.name and path.is_file(), rel
    content = path.read_bytes()
    current_hashes[rel] = hashlib.sha256(content).hexdigest()
    if rel in ast_inputs and hashlib.md5(content).hexdigest() != ast_manifest[rel]['ast_hash']:
        changed_ast.add(rel)
    if rel in metadata_inputs and current_hashes[rel] != metadata_manifest[rel]:
        changed_metadata.add(rel)

changed_since_checkpoint = {rel for rel in previous_hashes if previous_hashes[rel] != current_hashes[rel]}
assert changed_ast == {JAVASCRIPT, VIEW}, f'Unexpected AST changes: {sorted(changed_ast)}'
assert changed_metadata == {STYLESHEET}, f'Unexpected metadata changes: {sorted(changed_metadata)}'
assert changed_since_checkpoint == changed_ast | changed_metadata, f'Unexpected changes since checkpoint: {sorted(changed_since_checkpoint)}'

plan.update(
    artifacts=str(artifact), changed=[str(root / rel) for rel in sorted(changed_ast)],
    changed_metadata=[str(root / rel) for rel in sorted(changed_metadata)],
    prune=[], before_nodes=len(baseline['nodes']), before_edges=len(baseline['links']),
    directed=baseline['directed'], detection=read(output / '.graphify_detect.json'),
)
write('plan.json', plan)
write('source-hashes-before.json', current_hashes)
preflight = {
    'changed_ast': sorted(changed_ast), 'changed_metadata': sorted(changed_metadata),
    'registered_inputs_checked': len(current_hashes), 'baseline_graph_sha256': baseline_hash,
    'before_nodes': plan['before_nodes'], 'before_edges': plan['before_edges'],
}
write('preflight.json', preflight)
print(json.dumps(preflight))
