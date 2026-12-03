from collections import Counter, defaultdict
from pathlib import Path
import csv
import re
import subprocess

root = Path.cwd()
out = Path(__file__).parent
exclusions = ['-g', '!*.bak*', '-g', '!**/archived/**', '-g', '!**/vendor/**',
              '-g', '!**/node_modules/**', '-g', '!*.min.js', '-g', '!*.bundle.js']
sources = ['resources/views', 'resources/js', 'resources/css', 'public/assets/js', 'public/js']
style_roots = ['public/assets/css', 'resources/css', 'resources/pagebuilder_elementor_v24/modules']
stylesheet = re.compile(r"""(?:https?://|(?:(?:\.\.?/)+|/?)(?:public/)?(?:assets|storage|build|css|js)/)[^\s<>(){}'"]+?\.css\b""", re.I)
comments = re.compile(r'{{--[\s\S]*?--}}|<!--[\s\S]*?-->')

def run_rg(*args):
    result = subprocess.run(['rg', *args], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr)
    return result.stdout.splitlines()

def existing(paths):
    return [path for path in paths if (root / path).is_dir()]

def normalize(value):
    return value.replace('\\', '/')

def dump_csv(name, headers, rows):
    with (out / name).open('w', encoding='utf-8-sig', newline='') as handle:
        writer = csv.writer(handle)
        writer.writerow(headers)
        writer.writerows(rows)

def role(value):
    for token, result in [('/assets/css/shared/', 'shared'), ('/assets/css/themes/', 'theme'),
                          ('/assets/plugins/', 'vendor'), ('/storage/fonts/', 'fonts'),
                          ('/assets/css/frontend/', 'frontend-common'), ('/assets/css/', 'feature')]:
        if token in ('/' + value.lstrip('/')):
            return result
    return 'external' if value.startswith('https://') else 'dynamic-or-local'

# Keep line numbers intact when ignoring Blade and HTML comments.
references = []
for source in sorted(run_rg('--files', *exclusions, '-g', '*.blade.php', '-g', '*.js', '-g', '*.ts', '-g', '*.vue', '-g', '*.css', *existing(sources))):
    if not Path(source).is_file():
        continue
    text = Path(source).read_text(encoding='utf-8', errors='replace')
    text = comments.sub(lambda match: '\n' * match.group(0).count('\n'), text)
    for line_number, line in enumerate(text.splitlines(), 1):
        hits = sorted(set(stylesheet.findall(line)))
        for item in hits:
            references.append((normalize(source), line_number, item, role(item)))
        if not hits and ('rel="stylesheet"' in line or "rel='stylesheet'" in line or '@vite(' in line or '@import ' in line):
            references.append((normalize(source), line_number, line.strip()[:300], 'dynamic-or-local'))
dump_csv('source-css-references.csv', ['source', 'line', 'stylesheet_or_expression', 'role'], references)

by_asset = defaultdict(set)
for source, _, item, _ in references:
    by_asset[item.removeprefix('/').removeprefix('public/')].add(source)

files = sorted(map(normalize, run_rg('--files', *exclusions, '-g', '*.css', *existing(style_roots))))
inventory = []
for path in files:
    key = path.removeprefix('public/')
    found = sorted(by_asset[key])
    classification = role(key)
    if path.startswith('resources/pagebuilder_elementor_v24/modules/'):
        classification = 'pagebuilder-module-conditional'
    elif path == 'resources/css/app.css':
        classification = 'vite-source'
    elif path.endswith('/phoenix-shared.css'):
        classification = 'shared-canonical-source'
    inventory.append((path, classification, (root / path).stat().st_size, len(found), ' | '.join(found)))
dump_csv('first-party-css.csv', ['file', 'role', 'bytes', 'literal_source_count', 'literal_sources'], inventory)

layouts = []
for path in sorted(Path('resources/views/themes').glob('*/*/*_layout.blade.php')):
    if path.parent.name not in {'cms', 'frontend', 'auth'}:
        continue
    refs = [(line, item, kind) for source, line, item, kind in references if source == path.as_posix()]
    for order, (line, item, kind) in enumerate(refs, 1):
        layouts.append((path.parent.parent.name, path.parent.name, order, path.as_posix(), line, item, kind))
dump_csv('theme-layout-css-order.csv', ['theme', 'area', 'order', 'source', 'line', 'stylesheet_or_expression', 'role'], layouts)

counts = Counter(row[1] for row in inventory)
summary = {
    'first_party_files': len(inventory),
    'source_references': len(references),
    'theme_layouts': len({row[3] for row in layouts}),
    'roles': dict(sorted(counts.items())),
    'shared_in_layouts': {
        area: dict(Counter(Path(row[5]).name for row in layouts if row[1] == area and row[-1] == 'shared'))
        for area in ('frontend', 'cms', 'auth')
    },
}
import json
(out / 'static-summary.json').write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
print(json.dumps(summary, indent=2))
