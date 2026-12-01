"""Capture literal Laravel references that the PHP and JavaScript ASTs omit."""
import re
from pathlib import PurePosixPath
from posixpath import normpath


ROUTE_REQUIRE = re.compile(r"""^\s*require(?:_once)?\s+__DIR__\s*\.\s*['"]([/\w.-]+\.php)['"]\s*;""")
CLASS_IMPORT = re.compile(r"^\s*use\s+(App\\[\w\\]+)(?:\s+as\s+(\w+))?\s*;", re.MULTILINE)
CLASS_REF = re.compile(r"\b(\w+)::class\b")
ROUTE_NAMESPACE = re.compile(r"""->namespace\(\s*['"](App\\[\w\\]+)['"]\s*\)""")
GROUP_CONTROLLER = re.compile(r"\bRoute::controller\(\s*\\?(\w+)::class\s*\)")
VIEW_REF = re.compile(r"""(?P<directive>@include|\bview)\(\s*['"](?P<name>[\w.-]+)['"]""")
ASSET_REF = re.compile(r"""\basset\(\s*['"](assets/[/\w.-]+\.(?:css|js))(?:\?[^'"]*)?['"]""")
BREADCRUMB = re.compile(r"""\bBreadcrumbs::render\(\s*['"]([\w.-]+)['"]""")


def add_laravel_links(graph, root, file_nodes, changed_sources):
    origin = 'local_laravel_literal'
    graph.remove_edges_from([
        (source, target) for source, target, edge in graph.edges(data=True)
        if edge.get('_origin') == origin and edge.get('source_file') in changed_sources
    ])
    breadcrumbs = (root / 'routes/breadcrumbs.php').read_text(encoding='utf-8')
    defined_breadcrumbs = set(re.findall(r"""Breadcrumbs::for\(\s*['"]([\w.-]+)['"]""", breadcrumbs))
    recorded = {}

    def add(source, target, line, relation):
        if source == target or target not in file_nodes:
            return
        source_id, target_id = file_nodes[source], file_nodes[target]
        if not graph.has_edge(source_id, target_id):
            graph.add_edge(
                source_id, target_id, relation=relation,
                _src=source_id, _tgt=target_id,
                confidence='EXTRACTED', confidence_score=1.0, weight=1.0,
                source_file=source, source_location=f'L{line}',
                _origin=origin, evidence='Literal Laravel reference in current source',
            )
        recorded.setdefault((source, target), {
            'source': source, 'target': target, 'line': line, 'relation': relation,
        })

    for source in sorted(changed_sources & file_nodes.keys()):
        if not source.endswith('.php'):
            continue
        text = (root / source).read_text(encoding='utf-8', errors='replace')
        is_route = source.startswith('routes/')
        imports = {
            alias or name.rsplit('\\', 1)[-1]: 'app/' + name[4:].replace('\\', '/') + '.php'
            for name, alias in CLASS_IMPORT.findall(text)
        } if is_route else {}
        namespace = ROUTE_NAMESPACE.search(text) if is_route else None
        namespace_line = text.count('\n', 0, namespace.start()) + 1 if namespace else None
        for number, line in enumerate(text.splitlines(), 1):
            if line.lstrip().startswith(('//', '#', '/*', '*', '{{--', '<!--')):
                continue
            if is_route:
                match = ROUTE_REQUIRE.match(line)
                if match:
                    target = normpath(str(PurePosixPath(source).parent) + '/' + match[1].lstrip('/'))
                    add(source, target, number, 'includes')
                for token in CLASS_REF.findall(line):
                    if token in imports:
                        add(source, imports[token], number, 'references')
                controller = GROUP_CONTROLLER.search(line)
                if controller and namespace and number > namespace_line and controller[1] not in imports:
                    name = namespace[1] + '\\' + controller[1]
                    add(source, 'app/' + name[4:].replace('\\', '/') + '.php', number, 'references')
            for view in VIEW_REF.finditer(line):
                target = 'resources/views/' + view['name'].replace('.', '/') + '.blade.php'
                add(source, target, number, 'includes' if view['directive'] == '@include' else 'references')
            if source.endswith('.blade.php'):
                for asset in ASSET_REF.findall(line):
                    add(source, 'public/' + asset, number,
                        'references_stylesheet' if asset.endswith('.css') else 'references')
                if set(BREADCRUMB.findall(line)) & defined_breadcrumbs:
                    add(source, 'routes/breadcrumbs.php', number, 'references')
    return list(recorded.values())


def verify_laravel_links(output, recorded):
    view = 'resources/views/awesome_admin/awesome_admin_storage.blade.php'
    controller = 'app/Http/Controllers/Web/Awesome_Admin/StorageSettingsController.php'
    required = {
        ('routes/web.php', 'routes/web/route_awesome_admin.php'),
        ('routes/web.php', 'routes/web/route_manage_article.php'),
        ('routes/web.php', 'routes/web/route_manage_event.php'),
        ('routes/api.php', 'routes/api/route_v1_account.php'),
        ('routes/api.php', 'routes/api/route_v1_manage_article.php'),
        ('routes/api.php', 'routes/api/route_v1_manage_event.php'),
        ('routes/api.php', 'routes/api/route_v1_file_manager.php'),
        ('routes/api/route_v1_file_manager.php', 'routes/shared/route_file_manager.php'),
        ('routes/web/route_filemanager_v2.php', 'routes/shared/route_file_manager.php'),
        ('routes/web/route_awesome_admin.php', controller),
        ('routes/web/route_assets.php', 'app/Http/Controllers/Web/CmsMediaController.php'),
        (controller, view),
        (view, 'public/assets/css/cms/storage-settings.css'),
        (view, 'public/assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js'),
        (view, 'resources/views/components/notice-toast.blade.php'),
        (view, 'routes/breadcrumbs.php'),
    } | {
        (view, f'resources/views/awesome_admin/storage/{name}.blade.php')
        for name in ['editor', 'details', 'confirmation', 'destination-summary']
    }
    pairs = {(item['source'], item['target']) for item in recorded}
    missing = required - pairs
    assert not missing, f'Missing literal references in the source scan: {sorted(missing)}'
    source_by_id = {node['id']: node.get('source_file') for node in output['nodes']}
    graph_pairs = {
        (source_by_id[edge['source']], source_by_id[edge['target']])
        for edge in output['links']
    }
    missing = required - graph_pairs
    assert not missing, f'Literal references missing from the staged graph: {sorted(missing)}'
    return [item for item in recorded if (item['source'], item['target']) in required]
