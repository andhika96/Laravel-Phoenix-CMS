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
from graphify.extract import extract, _extract_generic, _JS_CONFIG, _php_mask_to_script_blocks
from graphify.build import build_merge
from graphify.cluster import cluster, remap_communities_to_previous, score_all, community_member_sigs
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json
from graphify.detect import save_manifest
from laravel_links import add_laravel_links
from vue_options import add_vue_options
from dropdown_spacing_scope import verify_dropdown_spacing
from mode_persistence_scope import verify_mode_persistence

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


SLIDER = 'resources/views/components/slider/desktop/phoenix-slider-vertical-desktop.blade.php'
SLIDER_WHEEL_FUNCTIONS = {'pixelWheelStep()', 'playWheelSteps()', 'handleWheel()'}


def add_slider_script(extraction, root, changed_sources):
    if SLIDER not in changed_sources:
        return
    path = root / SLIDER
    masked, has_script = _php_mask_to_script_blocks(path.read_text(encoding='utf-8'))
    assert has_script
    # Substitute Blade expressions with a JS placeholder while preserving line numbers.
    template = re.compile(r'\{!![\s\S]*?!!\}|\{\{[\s\S]*?\}\}')
    script = template.sub(lambda match: '0' + re.sub(r'[^\r\n]', ' ', match[0][1:]), masked)
    result = _extract_generic(path, _JS_CONFIG, source_override=script.encode('utf-8'))
    file_node = next(node for node in extraction['nodes'] if node.get('source_file') == SLIDER and node['label'] == path.name)
    script_id = result['nodes'][0]['id']
    known = {node['id'] for node in extraction['nodes']}
    for node in result['nodes'][1:]:
        if node['id'] not in known:
            extraction['nodes'].append({**node, 'source_file': SLIDER, '_origin': 'ast'})
            known.add(node['id'])
    for edge in result['edges']:
        source, target = (file_node['id'] if edge[key] == script_id else edge[key] for key in ('source', 'target'))
        if source in known and target in known:
            extraction['edges'].append({**edge, 'source': source, 'target': target, 'source_file': SLIDER, '_origin': 'ast'})


def verify_spinner_focus(root, output, art):
    menu = 'public/assets/js/awesome-admin-header-navigation-menu.js'
    fullscreen = 'public/assets/js/awesome-admin-header-navigation-fullscreen.js'
    nodes = {node['id']: node for node in output['nodes']}

    def literal(source, text):
        rows = (root / source).read_text(encoding='utf-8').splitlines()
        matches = [(line, value.strip()) for line, value in enumerate(rows, 1) if text in value]
        if len(matches) != 1:
            raise AssertionError(f'Expected one literal in {source}: {text}')
        return {'source': source, 'line': matches[0][0], 'text': matches[0][1]}

    declaration = literal(menu, 'function updatePreviewDropdown(')
    helpers = [
        node for node in nodes.values()
        if node.get('source_file') == menu and node['label'] == 'updatePreviewDropdown()'
    ]
    assert len(helpers) == 1 and helpers[0].get('_origin') == 'ast'
    helper_id = helpers[0]['id']
    assert helpers[0]['source_location'] == f'L{declaration["line"]}'

    pairs = []
    for token, expected_callers in [
        ('=> updatePreviewDropdown(target,', {'show()', 'showDropdown()'}),
        ('updatePreviewDropdown(toggle, () => instance.hide())', {'capturePreview()'}),
    ]:
        proof = literal(menu, token)
        candidates = [
            edge for edge in output['links']
            if edge.get('relation') == 'calls' and edge.get('source_file') == menu
            and edge.get('confidence') == 'EXTRACTED'
            and helper_id in {edge['source'], edge['target']}
            and edge.get('source_location') == f'L{proof["line"]}'
        ]
        assert len(candidates) == 1, f'Expected one extracted focus call at {menu}:{proof["line"]}'
        edge = candidates[0]
        caller = edge['source'] if edge['target'] == helper_id else edge['target']
        assert nodes[caller]['label'] in expected_callers, nodes[caller]['label']
        pairs.append({**proof, 'caller': nodes[caller]['label'], 'callee': helpers[0]['label'], 'confidence': edge['confidence']})

    source_context = [
        literal(fullscreen, 'menu?.capturePreview(header)'),
        literal(fullscreen, 'menu?.refreshPreview(doc, menuView)'),
    ]
    write(art / 'spinner-focus-scope.json', {
        'mode': 'local static QA',
        'updated_symbol': {**declaration, 'label': helpers[0]['label'], 'id': helper_id},
        'extracted_calls': pairs,
        'source_context': source_context,
    })
    return len(pairs)


def update(root, baseline_graph=None):
    root = root.resolve()
    art = Path(__file__).resolve().parent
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
    add_slider_script(extraction, root, changed_sources)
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
                        prune_sources=plan['prune'] or None, root=str(root), directed=plan['directed'],
                        ast_sources=changed, dedup=False)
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
    # Preserve literal Blade asset references omitted during the core merge.
    literal_sources = changed_sources | {
        edge['source_file'] for edge in previous['links']
        if edge.get('_origin') == 'local_laravel_literal' and edge.get('source_file') not in excluded
        and edge['source'] in graph and edge['target'] in graph
        and not graph.has_edge(edge['source'], edge['target'])
    }
    restored_literals_from = sorted(literal_sources - changed_sources)
    literal_references = add_laravel_links(graph, root, file_nodes, literal_sources)
    vue_members = add_vue_options(graph, root, changed_sources)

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
    indexed_source = {node['id']: node.get('source_file') for node in output['nodes']}
    linked_files = {frozenset((indexed_source[edge['source']], indexed_source[edge['target']])) for edge in links}
    assert all(frozenset((ref['source'], ref['target'])) in linked_files for ref in literal_references)
    scope = literal_references
    v24_sources = {src for src in indexed_source.values() if src and (
        src.startswith(('resources/pagebuilder_elementor_v24/', 'resources/views/pagebuilder_elementor_v24/',
                        'public/js/pagebuilder_elementor_v24/', 'app/Support/PageBuilderElementorV24/',
                        'app/Http/Controllers/Web/PageBuilderElementorV24/'))
        or src == 'routes/web/route_pagebuilder_elementor_v24.php'
    )}
    hero_path = 'resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/'
    hero_files = {hero_path + f for f in ('module.json','Settings.vue','Canvas.vue','definition.js','frontend.blade.php','runtime.js','styles.css')}
    assert hero_files <= v24_sources
    assert 'routes/web/route_pagebuilder_elementor_v24.php' in v24_sources
    write(art / 'literal-scope.json', {'count': len(literal_references), 'verified': scope, 'vue_options': vue_members})
    relative_sources = {n.get('source_file') for n in output['nodes'] if n.get('source_file')}
    assert not set(plan['prune']) & relative_sources
    assert {p.relative_to(root).as_posix() for p in code} <= relative_sources
    assert relative_sources <= set(source_hashes), 'Unexpected source path in graph'
    assert {e['source_file'] for e in links if e.get('source_file')} <= set(source_hashes), 'Unexpected edge provenance'
    assert {'app/Support/AuthAppearance.php','resources/views/auth/auth_layout.blade.php','public/assets/css/cms/cms-bootstrap-theme.css'} <= relative_sources
    assert {'public/assets/css/auth/'+f for f in ['auth-base.css','login.css','signup.css','forgot-password.css','reset-password.css']} <= relative_sources
    actual_sources = {n['id']: n.get('source_file') for n in output['nodes']}
    assert all(actual_sources.get(node) == source for node, source in unchanged.items()), 'Untouched source attribution changed'
    for rel,hash_value in source_hashes.items():
        assert sha(root/rel) == hash_value, f'Source changed during graph run: {rel}'
    report = generate(graph, communities, cohesion, labels, gods, surprises, plan['detection'], {'input':0,'output':0}, str(root), suggested_questions=questions)
    date = dt.datetime.strptime(stamp[:8], '%Y%m%d').strftime('%Y-%m-%d')
    note = (
        f'\n## Verifikasi pembaruan lokal {date}\n\n'
        f'Pembaruan inkremental mencakup {len(changed)} file source dan {len(changed_meta)} file metadata '
        f'dari working tree dengan HEAD `{before_git["head"][:9]}`. Ekstraksi terbatas pada '
        'penyimpanan pilihan mode link per grup Dropdown Spacing di Menu Header Navigation. '
        'Jumlah kata corpus berasal dari snapshot sebelumnya. Verifikasi ini bersifat statis. '
        f'Backup serta bukti pemeriksaan tersedia di `{art.as_posix()}`.\n'
    )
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
    save_manifest({'code':[str(p) for p in changed]}, str(stage/'manifest.json'), kind='ast', root=root)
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
    def edge_key(edge):
        return tuple(edge.get(key) for key in ('source', 'target', 'relation', 'confidence', 'source_file', 'source_location'))

    modified_sources = excluded | changed_meta
    previous_sources = {n['id']: n.get('source_file') for n in previous['nodes']}
    unaffected_edges = {
        edge_key(e) for e in previous['links']
        if e.get('source_file') not in modified_sources
        and previous_sources[e['source']] not in modified_sources
        and previous_sources[e['target']] not in modified_sources
    }
    actual_edges = {edge_key(e) for e in links}
    lost_edges = unaffected_edges - actual_edges
    if lost_edges:
        write(art/'unaffected-edge-mismatch.json', sorted(lost_edges, key=str))
        raise AssertionError(f'{len(lost_edges)} unaffected edges missing')

    header_controller = 'app/Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php'
    preview_view = 'resources/views/awesome_admin/header_navigation/header_navigation_preview.blade.php'
    editor_view = 'resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'
    editor_menu = 'resources/views/awesome_admin/header_navigation/header_navigation_menu.blade.php'
    header_view = 'resources/views/themes/partials/frontend_menu_dropdown.blade.php'
    home_view = 'resources/views/homepage/homepage.blade.php'
    page_builder = 'resources/views/pagebuilder_elementor_v24/frontend_renderer.blade.php'
    required_references = [
        ('routes/web/route_awesome_admin.php', header_controller),
        (header_controller, preview_view),
        (header_controller, header_view),
        (preview_view, 'public/assets/css/header-navigation/awesome-admin-header-navigation-preview.css'),
        (header_view, 'public/assets/js/frontend-header-navigation.js'),
        (editor_view, editor_menu),
        (editor_view, 'public/assets/js/awesome-admin-header-navigation-menu.js'),
        (editor_view, 'public/assets/css/header-navigation/awesome-admin-header-navigation-menu.css'),
        (editor_menu, 'public/assets/js/vue3/workflow/workflow-icons.js'),
        (header_view, 'resources/views/themes/partials/frontend_menu_icon.blade.php'),
        ('app/Http/Controllers/Web/Homepage/Homepage_Controller.php', home_view),
        (home_view, page_builder),
        (page_builder, 'resources/views/pagebuilder_elementor_v24/partials/render_node.blade.php'),
    ]
    missing_references = [(src, dst) for src, dst in required_references if frozenset((src, dst)) not in linked_files]
    assert not missing_references, f'Header Navigation references missing: {missing_references}'
    slider_symbols = {
        n['label']: n['id'] for n in output['nodes'] if n.get('source_file') == SLIDER and n['label'] in SLIDER_WHEEL_FUNCTIONS
    }
    assert set(slider_symbols) == SLIDER_WHEEL_FUNCTIONS, f'Missing slider AST symbols: {SLIDER_WHEEL_FUNCTIONS - set(slider_symbols)}'
    assert all(
        any(e['source'] == slider_symbols['handleWheel()'] and e['target'] == slider_symbols[name]
            and e['relation'] == 'calls' and e.get('confidence') == 'EXTRACTED' for e in links)
        for name in ('pixelWheelStep()', 'playWheelSteps()')
    ), 'Missing extracted calls from handleWheel'
    focus_scope_checks = verify_spinner_focus(root, output, art)
    spacing_scope_checks = verify_dropdown_spacing(root, output, art)
    persistence_checks = verify_mode_persistence(root, output, art)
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
        'unaffected_edges_preserved': len(unaffected_edges),
        'restored_literal_sources': restored_literals_from,
        'dropdown_spacing_scope_checks': spacing_scope_checks,
        'mode_persistence_scope_checks': persistence_checks,
        'header_navigation_references_verified': len(required_references), 'spinner_focus_calls_verified': focus_scope_checks, 'commit': before_git['head'],
        'slider_inline_symbols': sorted(slider_symbols),
        'vue_options_members': len(vue_members), 'pagebuilder_v24_sources': len(v24_sources), 'hero_slider_sources': sorted(hero_files),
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



