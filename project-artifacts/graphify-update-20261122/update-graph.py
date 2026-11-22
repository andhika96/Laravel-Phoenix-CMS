"""Incremental local Graphify update with verified backups and no network/LLM."""
import collections
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from graphify.extract import extract
from graphify.build import build_merge
from graphify.cluster import cluster, remap_communities_to_previous, score_all, community_member_sigs
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json
from graphify.detect import save_manifest
from laravel_links import add_laravel_links, verify_laravel_links
from vue_options import add_vue_options

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')

def git_state(root):
    args = ['git', '-C', str(root)]
    env = dict(os.environ, GIT_OPTIONAL_LOCKS='0')
    return {
        'head': subprocess.check_output(args + ['rev-parse', 'HEAD'], env=env, text=True).strip(),
        'index_diff_sha256': hashlib.sha256(subprocess.check_output(args + ['diff', '--cached', '--binary'], env=env)).hexdigest(),
        'source_status': subprocess.check_output(
            args + ['status', '--porcelain=v1', '--untracked-files=all', '--', ':!project-artifacts', ':!graphify-out'],
            env=env, text=True,
        ),
    }


def publish(stage, out, backups, stamp):
    for candidate in stage.iterdir():
        assert sha(out / candidate.name) == backups[candidate.name]['sha256'], candidate.name
    published = []
    try:
        for candidate in sorted(stage.iterdir(), key=lambda path: (path.name == 'graph.json', path.name)):
            target = out / candidate.name
            swap = out / (candidate.name + f'.tmp_{stamp}')
            try:
                shutil.copy2(candidate, swap)
                swap.replace(target)
                published.append(candidate.name)
            finally:
                swap.unlink(missing_ok=True)
    except BaseException:
        for name in reversed(published):
            shutil.copy2(backups[name]['backup'], out / name)
        raise

def clean_delta(extraction, root, unchanged):
    nodes = {node['id']: node for node in extraction['nodes']}
    dropped_stubs = [
        node['id'] for node in extraction['nodes']
        if node['id'] in unchanged and not node.get('source_file')
    ]
    extraction['nodes'] = [
        node for node in extraction['nodes']
        if node['id'] not in unchanged or node.get('source_file')
    ]
    removed_calls = []
    source_lines = {}
    for edge in extraction['edges']:
        if edge['source'] != edge['target'] or edge.get('relation') != 'calls':
            continue
        source = edge.get('source_file') or ''
        location = edge.get('source_location') or ''
        match = re.fullmatch(r'\.([A-Za-z_]\w*)\(\)', nodes.get(edge['source'], {}).get('label', ''))
        if not source.endswith('.php') or not re.fullmatch(r'L\d+', location) or not match:
            continue
        if source not in source_lines:
            source_lines[source] = (root / source).read_text(encoding='utf-8').splitlines()
        line = source_lines[source][int(location[1:]) - 1]
        method = re.escape(match[1])
        call = re.search(r'\b' + method + r'\s*\(', line, re.I)
        self_call = re.search(r'(?:\$this\s*\??->|self\s*::|static\s*::)\s*' + method + r'\s*\(', line, re.I)
        if call and not self_call:
            removed_calls.append(edge)
    removed_ids = {id(edge) for edge in removed_calls}
    extraction['edges'] = [edge for edge in extraction['edges'] if id(edge) not in removed_ids]
    return {
        'import_stubs_with_existing_source': dropped_stubs,
        'false_self_calls_removed': [
            {'source': edge['source_file'], 'line': edge['source_location'], 'node': edge['source']}
            for edge in removed_calls
        ],
    }


def update(root, baseline_graph=None):
    root = root.resolve()
    art = root / 'project-artifacts/graphify-update-20261122'
    out = root / 'graphify-out'
    plan = json.loads((art / 'plan.json').read_text(encoding='utf-8'))
    code = [Path(p) for p in plan['code_files']]
    changed = [Path(p) for p in plan['changed']]
    source_hashes = json.loads((art/'source-hashes-before.json').read_text(encoding='utf-8'))
    before_git = git_state(root)
    write(art / 'git-before-refresh.json', before_git)
    stamp = dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).strftime('%Y%m%d_%H%M%S')
    backup = art / f'backup_{stamp}/graphify-out'
    backup.mkdir(parents=True)
    # Only generated top-level outputs are rewritten. Source, old snapshots and cache are untouched.
    hashes = {}
    if out.exists():
        for p in out.iterdir():
            if p.is_file() and p.name in {'graph.json','graph.html','GRAPH_REPORT.md','README.md','manifest.json','metadata-manifest.json','.graphify_analysis.json','.graphify_labels.json','.graphify_labels.json.sig','.graphify_ast.json','.graphify_extract.json','.graphify_detect.json','.graphify_python','.graphify_root','vis-network.min.js','.vocab.txt'}:
                target = backup / (p.name + f'.bak_{stamp}_graphify-incremental')
                shutil.copy2(p, target)
                assert sha(p) == sha(target), p
                hashes[p.name] = {'backup': str(target), 'sha256': sha(p)}
    write(art / 'backup-manifest.json', hashes)
    print(f'{root.name}: backup verified ({len(hashes)} files); extracting {len(changed)} changed code files', flush=True)
    changed_sources = {p.relative_to(root).as_posix() for p in changed}
    baseline_graph = baseline_graph or out / 'graph.json'
    previous = json.loads(baseline_graph.read_text(encoding='utf-8'))
    excluded = changed_sources | set(plan['prune'])
    context = [node for node in previous['nodes'] if node.get('source_file') not in excluded]
    extraction = extract(changed, cache_root=art, root=root, max_workers=2, resolution_context_nodes=context)
    changed_meta = {Path(p).relative_to(root).as_posix() for p in plan['changed_metadata']}
    unchanged = {
        node['id']: node['source_file'] for node in context
        if node.get('source_file') and node['source_file'] not in changed_meta
    }
    cleanup = clean_delta(extraction, root, unchanged)
    write(art / 'ast-provenance-qc.json', cleanup)
    fresh_sources = {str(n.get('source_file','')).replace(chr(92),'/') for n in extraction['nodes']}
    for p in changed:
        rel = p.relative_to(root).as_posix()
        if rel not in fresh_sources and str(p).replace(chr(92),'/') not in fresh_sources:
            extraction['nodes'].append({'id':'local_source_file_'+hashlib.sha256(rel.encode()).hexdigest()[:24],'label':rel,'source_file':rel,'file_type':'file','representation':'file_metadata_only','_origin':'local_file_metadata','content_sha256':sha(p)})
    for value in plan.get('changed_metadata',[]):
        p=Path(value);rel=p.relative_to(root).as_posix()
        extraction['nodes'].append({'id':'local_metadata_'+re.sub(r'[^a-zA-Z0-9_]','_',rel),'label':rel,'source_file':rel,'source_location':'L1','file_type':'file','representation':'file_metadata_only','_origin':'local_metadata','content_sha256':sha(p),'bytes':p.stat().st_size})
    write(art / 'extraction.json', extraction)
    graph = build_merge([extraction], graph_path=str(baseline_graph),
                        prune_sources=plan['prune'] or None, root=str(root), directed=plan['directed'], dedup=False)
    represented = {d.get('source_file') for _,d in graph.nodes(data=True)}
    no_ast_files = [p.relative_to(root).as_posix() for p in code if p.relative_to(root).as_posix() not in represented]
    for f in no_ast_files:
        node_id = 'local_source_file_' + hashlib.sha256(f.encode()).hexdigest()[:24]
        graph.add_node(node_id, label=Path(f).name, source_file=f, file_type='file',
                       representation='file_metadata_only', _origin='local_file_metadata',
                       extraction_note='Native extractor returned no entity; existence/hash only',
                       content_sha256=sha(root/f), bytes=(root/f).stat().st_size)
    # Metadata for active styles/config not parsed by native AST. Never mark metadata as runtime proof.
    metadata = {Path(p).relative_to(root).as_posix() for p in plan.get('metadata_files',[])}
    graph.remove_edges_from([(u,v) for u,v,d in graph.edges(data=True) if d.get('_origin') == 'local_metadata'])
    metadata_nodes = {}
    for f in sorted(metadata):
        matches = [n for n,d in graph.nodes(data=True) if d.get('source_file') == f and d.get('_origin') == 'local_metadata']
        node_id = matches[0] if matches else 'local_metadata_' + re.sub(r'[^a-zA-Z0-9_]', '_', f)
        metadata_nodes[f] = node_id
        graph.add_node(node_id, label=f, source_file=f, source_location='L1', file_type='stylesheet' if f.endswith('.css') else 'configuration',
                       _origin='local_metadata', representation='file_metadata_only', content_sha256=sha(root/f), bytes=(root/f).stat().st_size)
    file_nodes = {}
    for node_id,data in graph.nodes(data=True):
        f = data.get('source_file')
        if f and (data.get('label') in (f, Path(f).name) or data.get('label', '').endswith('/' + Path(f).name) or data.get('_origin') == 'local_metadata'):
            file_nodes[f] = node_id
    for source,source_id in file_nodes.items():
        p = root / source
        if not p.is_file() or p.suffix not in {'.php', '.js', '.ts', '.tsx', '.vue', '.html', '.py', '.css', '.scss', '.cmd'}:
            continue
        text = p.read_text(encoding='utf-8', errors='replace')
        for target,target_id in metadata_nodes.items():
            token = target.removeprefix('public/') if target.startswith('public/') else target
            if token not in text:
                continue
            for line_num,line in enumerate(text.splitlines(), 1):
                if token in line:
                    graph.add_edge(source_id, target_id, relation='references_stylesheet' if target.endswith('.css') else 'references_configuration',
                                   confidence='EXTRACTED', confidence_score=1.0, weight=1.0, source_file=source, source_location=f'L{line_num}',
                                   _src=source_id, _tgt=target_id,
                                   _origin='local_metadata', evidence='literal reference in current source; file metadata only; not runtime verification')
                    break
    for source,source_id in file_nodes.items():
        p=root/source
        if p.suffix not in {'.html','.css','.scss'}:continue
        text=p.read_text(encoding='utf-8',errors='replace')
        for match in re.finditer(r'''(?:src|href)\s*=\s*["']([^"']+)["']|@import\s+["']([^"']+)["']''',text):
            token=(match[1] or match[2]).split('?',1)[0].split('#',1)[0]
            if not token or '://' in token:continue
            target_path=(root/token.lstrip('/') if token.startswith('/') else p.parent/token).resolve()
            try:target=target_path.relative_to(root).as_posix()
            except ValueError:continue
            if target not in file_nodes:continue
            line=text.count('\n',0,match.start())+1
            graph.add_edge(source_id, file_nodes[target], relation='references_source_file',
                           confidence='EXTRACTED', confidence_score=1.0, weight=1.0, source_file=source, source_location=f'L{line}',
                           _src=source_id, _tgt=file_nodes[target], _origin='local_metadata',
                           evidence='Literal current markup or import reference')
    literal_references = add_laravel_links(graph, root, file_nodes, changed_sources)
    vue_members = add_vue_options(graph, root, changed_sources)
    assert {'isActiveRevision', 'canActivate', 'changeProfile'} <= {item['name'] for item in vue_members}
    assert graph.number_of_nodes(), 'Empty graph refused'
    previous_communities = {n['id']: n['community'] for n in previous['nodes'] if 'community' in n}
    communities = remap_communities_to_previous(cluster(graph), previous_communities)
    cohesion = score_all(graph, communities)
    labels = {}
    for cid,members in communities.items():
        folders = [str(graph.nodes[n].get('source_file','')).replace(chr(92),'/').rsplit('/',1)[0] or 'Root' for n in members if graph.nodes[n].get('source_file')]
        labels[cid] = collections.Counter(folders).most_common(1)[0][0] if folders else 'External symbols'
    gods = god_nodes(graph)
    surprises = surprising_connections(graph, communities)
    questions = suggest_questions(graph, communities, labels)
    stage = art / f'stage_{stamp}'
    stage.mkdir()
    assert to_json(graph, communities, str(stage/'graph.json'), community_labels=labels)
    output = json.loads((stage/'graph.json').read_text(encoding='utf-8'))
    ids = {n['id'] for n in output['nodes']}
    links = output.get('links',output.get('edges',[]))
    assert len(ids) == len(output['nodes'])
    assert all(e['source'] in ids and e['target'] in ids for e in links)
    assert len({tuple(sorted((e['source'], e['target']))) for e in links}) == len(links), 'Duplicate graph edges'
    scope = verify_laravel_links(output, literal_references)
    write(art / 'literal-scope.json', {'count': len(literal_references), 'verified': scope, 'vue_options': vue_members})
    relative_sources = {n.get('source_file') for n in output['nodes'] if n.get('source_file')}
    assert not set(plan['prune']) & relative_sources
    assert {p.relative_to(root).as_posix() for p in code} <= relative_sources
    assert relative_sources <= set(source_hashes), 'Unexpected source path in graph'
    assert {'app/Support/AuthAppearance.php','resources/views/auth/auth_layout.blade.php','public/assets/css/cms/cms-bootstrap-theme.css'} <= relative_sources
    assert {'public/assets/css/auth/'+f for f in ['auth-base.css','login.css','signup.css','forgot-password.css','reset-password.css']} <= relative_sources
    actual_sources = {n['id']: n.get('source_file') for n in output['nodes']}
    assert all(actual_sources.get(node) == source for node, source in unchanged.items()), 'Untouched source attribution changed'
    for rel,hash_value in source_hashes.items():
        assert sha(root/rel) == hash_value, f'Source changed during graph run: {rel}'
    report = generate(graph, communities, cohesion, labels, gods, surprises, plan['detection'], {'input':0,'output':0}, str(root), suggested_questions=questions)
    note = (f'\n## Verifikasi pembaruan lokal 22 November 2026\n\n'
            f'{len(changed)} file source diekstrak ulang secara incremental. '
            f'{len(plan["prune"])} jalur source yang sudah dihapus dikeluarkan. '
            f'{len(metadata)} file stylesheet dan konfigurasi diwakili metadata SHA-256. '
            f'{len(scope)} hubungan route dan Storage Settings diperiksa dari referensi literal di source. '
            f'Backup dan bukti tersedia di {art.as_posix()}.\n')
    (stage/'GRAPH_REPORT.md').write_text(report+note, encoding='utf-8')
    write(stage/'.graphify_analysis.json', {'communities':communities,'cohesion':cohesion,'gods':gods,'surprises':surprises,'questions':questions})
    write(stage/'.graphify_labels.json', labels)
    write(stage/'.graphify_labels.json.sig', community_member_sigs(communities))
    write(stage/'metadata-manifest.json', {f:sha(root/f) for f in sorted(metadata)})
    write(stage/'.graphify_ast.json', extraction)
    write(stage/'.graphify_extract.json', {'nodes':output['nodes'],'edges':links,'hyperedges':output.get('hyperedges',[])})
    write(stage/'.graphify_detect.json', plan['detection'])
    (stage/'.graphify_python').write_text(sys.executable, encoding='utf-8')
    (stage/'.graphify_root').write_text(str(root), encoding='utf-8')
    if (out/'manifest.json').exists():
        shutil.copy2(out/'manifest.json', stage/'manifest.json')
    save_manifest({'code':[str(p) for p in code]}, str(stage/'manifest.json'), kind='ast', root=root, scan_corpus=[str(p) for p in code]+[str(root/f) for f in plan['retained_non_ast_sources']])
    current_manifest = json.loads((stage/'manifest.json').read_text(encoding='utf-8'))
    assert all(hashlib.md5(p.read_bytes()).hexdigest() == current_manifest[p.relative_to(root).as_posix()]['ast_hash'] for p in code)
    library=out/'vis-network.min.js'
    if not library.is_file():
        raise RuntimeError('Offline visualization library is unavailable; publication refused')
    shutil.copy2(library,stage/'vis-network.min.js')
    from graphify.exporters.html import to_html
    to_html(graph,communities,str(stage/'graph.html'),community_labels=labels,node_limit=5000)
    html=(stage/'graph.html').read_text(encoding='utf-8')
    html=html.replace('https://unpkg.com/vis-network@9.1.6/standalone/umd/vis-network.min.js','./vis-network.min.js')
    html=re.sub(r'https://(?:unpkg.com|cdn.jsdelivr.net/npm)/vis-network[^\"\s<>]*','./vis-network.min.js',html)
    assert not re.search(r'<script[^>]+src=[\"\\\']https?://',html)
    (stage/'graph.html').write_text(html,encoding='utf-8')
    (stage/'README.md').write_text(f'# Graphify lokal — {root.name}\n\n{note}\nLabel komunitas diturunkan dari folder source secara lokal. INFERRED/AMBIGUOUS tetap harus dicek di source. Update berikutnya menunggu perintah manual pengguna.\n', encoding='utf-8')
    for rel, hash_value in source_hashes.items():
        assert sha(root/rel) == hash_value, f'Source changed before graph publication: {rel}'
    assert before_git == git_state(root), 'Git changed before graph publication'
    publish(stage, out, hashes, stamp)
    after_git = git_state(root)
    assert before_git == after_git, 'Git changed during graph publication'
    write(art / 'git-after-refresh.json', after_git)
    assert all(sha(item) == sha(out / item.name) for item in stage.iterdir())
    checks = {
        'root': str(root), 'mode': 'incremental-local-AST',
        'changed_code_files': len(changed), 'pruned_sources': plan['prune'],
        'ast_corpus_files': len(code), 'metadata_files': len(metadata),
        'changed_metadata_files': len(plan['changed_metadata']),
        'before_nodes': plan['before_nodes'], 'before_edges': plan['before_edges'],
        'nodes': len(ids), 'edges': len(links), 'communities': len(communities),
        'unchanged_nodes_preserved': len(unchanged), 'literal_scope_checks': len(scope),
        'vue_options_members': len(vue_members),
        'import_stubs_skipped': len(cleanup['import_stubs_with_existing_source']),
        'false_self_calls_removed': len(cleanup['false_self_calls_removed']),
        'duplicate_ids': 0, 'duplicate_edges': 0, 'dangling_edges': 0,
        'source_hash_mismatch': 0, 'unaffected_nodes_lost': 0,
        'source_and_staged_git_status_unchanged': True,
        'confidence': dict(collections.Counter(e.get('confidence', 'unspecified') for e in links)),
        'backup': str(backup), 'graph_sha256': sha(out / 'graph.json'),
    }
    write(art/'verification.json',checks)
    print(json.dumps(checks),flush=True)
    return checks

if __name__ == '__main__':
    update(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else None)

