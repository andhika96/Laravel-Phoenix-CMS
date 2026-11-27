import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const folder = new URL('../', import.meta.url);
const at = (name) => readFile(new URL(name, import.meta.url), 'utf8');
const [base, panel, css, js] = await Promise.all([
    readFile(new URL('_base.html', folder), 'utf8'),
    at('menu-panel.html'), at('menu-panel.css'), at('menu-panel.js'),
]);

function replaceOnce(source, marker, replacement) {
    assert.ok(source.includes(marker), 'Prototype base missing marker: ' + marker);
    return source.replace(marker, () => replacement);
}

const tab = '<button id="headerNavigationMenuTab" type="button" class="inspector-tab" data-inspector-tab="menu" role="tab" aria-controls="headerNavigationMenuPanel" aria-selected="false" tabindex="-1">Menu</button>';
let html = base;
assert.ok(html.includes('id="headerNavigationAdvancedTab"'));
const endOfTabs = html.indexOf('</div>', html.indexOf('id="headerNavigationAdvancedTab"'));
assert.ok(endOfTabs > 0);
html = html.slice(0, endOfTabs) + tab + '\n' + html.slice(endOfTabs);
const layoutPanel = /<section\b[^>]*id=["']headerNavigationLayoutPanel["'][^>]*>/;
assert.match(html, layoutPanel);
html = html.replace(layoutPanel, (opening) => panel + '\n' + opening);
html = replaceOnce(html, '</head>', '<style>\n' + css + '\n</style>\n</head>');
html = replaceOnce(html, 'const isDirty = () => snapshot() !== saved;', 'const isDirty = () => snapshot() !== saved || window.menuDropdownDraft?.isDirty() === true;');
html = replaceOnce(html, 'savedPayload = event.detail;', 'window.menuDropdownDraft?.save();\n        savedPayload = event.detail;');
html = replaceOnce(html, 'function restorePreview() {', 'function restorePreview() {\n        window.menuDropdownDraft?.restore();');
// Make the prototype's measured viewport placement win over the packaged static fallback.
html = replaceOnce(html, "menu.style.left = left+'px';", "menu.style.setProperty('left', left+'px', 'important');");
const bodyEnd = html.lastIndexOf('</body>');
assert.ok(bodyEnd > 0);
const safeScript = js.replace(/<\/script/gi, '<\\/script');
html = html.slice(0, bodyEnd) + '<script>\n' + safeScript + '\n</script>\n' + html.slice(bodyEnd);
const destination = new URL('index.html', folder);
await writeFile(destination, html, { encoding: 'utf8', flag: 'wx' });
console.log('Built file at ' + destination.pathname + ' (' + Buffer.byteLength(html) + ' bytes)');

