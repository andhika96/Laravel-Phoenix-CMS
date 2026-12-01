"""Index option methods nested inside Vue.createApp, using the local JavaScript AST."""
from tree_sitter import Language, Parser
from tree_sitter_javascript import language


def add_vue_options(graph, root, changed_sources):
    parser = Parser(Language(language()))
    members = []
    candidates = [
        source for source in sorted(changed_sources)
        if source.startswith('public/assets/js/vue3/') and source.endswith('.js')
    ]
    for source in candidates:
        tree = parser.parse((root / source).read_bytes())
        parent_by_label = {
            node.get('label'): node_id for node_id, node in graph.nodes(data=True)
            if node.get('source_file') == source
        }
        for statement in tree.root_node.named_children:
            if statement.type not in {'lexical_declaration', 'variable_declaration'}:
                continue
            for declaration in statement.named_children:
                call = declaration.child_by_field_name('value')
                if not call or call.type != 'call_expression' or call.child_by_field_name('function').text != b'Vue.createApp':
                    continue
                args = call.child_by_field_name('arguments').named_children
                if not args or args[0].type != 'object':
                    continue
                name = declaration.child_by_field_name('name').text.decode('utf-8')
                host = parent_by_label.get(name)
                if host:
                    members.extend(add_members(graph, source, name, host, args[0]))
    return members


def add_members(graph, source, app_name, host, options):
    members = []
    methods = {}

    def connect(a, b, line, relation):
        graph.add_edge(
            a, b, relation=relation, _src=a, _tgt=b, source_file=source, source_location=f'L{line}',
            confidence='EXTRACTED', confidence_score=1.0, weight=1.0, _origin='ast',
        )

    for pair in options.named_children:
        if pair.type != 'pair':
            continue
        key = pair.child_by_field_name('key').text.strip(b"'\"")
        value = pair.child_by_field_name('value')
        if key not in {b'methods', b'computed'} or value.type != 'object':
            continue
        section = key.decode('utf-8')
        for member in value.named_children:
            if member.type != 'method_definition':
                continue
            name = member.child_by_field_name('name').text.decode('utf-8')
            node_id = f'{host}_vue_{section}_{name}'
            line = member.start_point.row + 1
            graph.add_node(node_id, label=f'{name}()', qualified_name=f'{app_name}.{name}',
                           file_type='code', source_file=source, source_location=f'L{line}', _origin='ast')
            connect(host, node_id, line, 'contains')
            members.append({'source': source, 'section': section, 'name': name, 'line': line})
            methods[name] = (node_id, member.child_by_field_name('body'))

    for caller, body in methods.values():
        stack = [body]
        while stack:
            node = stack.pop()
            if node.type == 'call_expression':
                func = node.child_by_field_name('function')
                if func and func.type == 'member_expression' and func.child_by_field_name('object').type == 'this':
                    callee = methods.get(func.child_by_field_name('property').text.decode('utf-8'))
                    if callee and not graph.has_edge(caller, callee[0]):
                        connect(caller, callee[0], node.start_point.row + 1, 'calls')
            if node.type not in {'function_declaration', 'function_expression', 'method_definition'}:
                stack.extend(node.named_children)
    return members
