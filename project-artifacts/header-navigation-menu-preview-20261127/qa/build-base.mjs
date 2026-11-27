import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const project = new URL('../../../', import.meta.url);
const read = path => readFile(new URL(path, project), 'utf8');
const publicFile = path => read('public/' + path);
const oldPreview = 'project-artifacts/header-navigation-interactive-preview-20261126/';
const current = JSON.parse(execFileSync('php', [fileURLToPath(new URL('render-base.php', import.meta.url))], {
    cwd: fileURLToPath(project), encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
}));
const { editor, homepage } = JSON.parse(await read(oldPreview + 'qa/snapshot.json'));
const [editorCss, fullscreenCss, previewCss, headerCss, bootstrap, headerScript, coloris, editorJs, fullscreenJs, oldRuntime] = await Promise.all([
    publicFile('assets/css/header-navigation/awesome-admin-header-navigation.css'),
    publicFile('assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css'),
    publicFile('assets/css/header-navigation/awesome-admin-header-navigation-preview.css'),
    publicFile('assets/css/frontend/frontend-menu-dropdown.css'),
    publicFile('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js'),
    publicFile('assets/js/frontend-header-navigation.js'),
    publicFile('assets/vendor/coloris/coloris.min.js'),
    publicFile('assets/js/awesome-admin-header-navigation.js'),
    publicFile('assets/js/awesome-admin-header-navigation-fullscreen.js'),
    read(oldPreview + 'build/local-preview.js'),
]);
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const style = source => '<style>\n' + source.replace(/<\/style/gi, '<\\/style') + '\n</style>';
const script = source => '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>';

function replace(source, needle, replacement) {
    assert.ok(source.includes(needle), 'Source did not contain ' + needle);
    return source.replace(needle, () => replacement);
}

const canvas = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Header Navigation Preview</title>',
    ...[editor.styles[1], ...homepage.styles.slice(1, 6), headerCss, previewCss.replaceAll('../../images/trees-on-forest-at-daytime-1083515.jpg', 'local-forest-photo')].map(style),
    '</head><body>',
    current.header,
    current.content,
    script(bootstrap),
    script(headerScript),
    '</body></html>',
].join('\n');

const editorScript = replace(
    replace(editorJs, 'await fetch(editorOptions.updateUrl,', 'await previewTransport(editorOptions.updateUrl,'),
    "'Saved to database'", "'Saved for this preview'"
);
let fullscreen = replace(fullscreenJs, 'await fetch(editorOptions.previewUrl,', 'await previewTransport(editorOptions.previewUrl,');
fullscreen = replace(fullscreen, 'previewPage.src = previewPage.dataset.src;', 'previewPage.srcdoc = homepageHtml;');
fullscreen = replace(fullscreen, "    let destination = root.querySelector('[data-header-editor-exit]').href;", '');
fullscreen = replace(fullscreen, '    let leaving = false;', '');
fullscreen = replace(fullscreen, '            destination = link.href;', '');
fullscreen = replace(fullscreen, 'else { leaving = true; location.assign(destination); }', 'else { restorePreview(); }');
fullscreen = replace(fullscreen, "leaving = true; location.assign(destination);", 'restorePreview(); dialog.close();');
fullscreen = replace(fullscreen, 'if (!leaving && isDirty())', 'if (isDirty())');
fullscreen = replace(fullscreen, '    function resetPreview() {', `    function restorePreview() {
        active.checked = savedPayload.is_active;
        applyStoredConfig(savedPayload.config_json);
        updateAll();
        resetPreview();
        setSaveStatus('success', 'Preview restored');
    }

    function resetPreview() {`);

let localRuntime = replace(oldRuntime, '    const style = document.createElement', `    const outer = config.layout.outer_background;
    variables['outer-background'] = outer.mode === 'custom'
        ? outer.color
        : 'var(--ph-fe-first-section-color, var(--bs-body-bg, #fff))';
    for (const position of ['before', 'after']) {
        const blur = effects.background_blur[position + '_scroll'];
        variables['header-blur-' + position + '-scroll'] = blur.enabled ? 'blur(' + blur.intensity + 'px)' : 'none';
        variables['header-surface-' + position + '-scroll'] =
            blur.enabled ? 'var(--ph-fe-header-blur-background)' : 'var(--ph-fe-header-base-background)';
    }

    const style = document.createElement`);
localRuntime = replace(localRuntime, "        const afterScrollMargin = profile(sizing.container_margin_after_scroll ?? sizing.container_margin);", "        const afterScrollMargin = sizing.container_margin_after_scroll ? profile(sizing.container_margin_after_scroll) : {};");
localRuntime = replace(localRuntime, "afterScrollMargin[side];", "afterScrollMargin[side] ?? '0px';");
localRuntime = replace(localRuntime, "    return style.outerHTML;", `    style.textContent += '\\n.ph-fe-header-outer-background { --ph-fe-outer-background: '
        + variables['outer-background'] + '; --ph-fe-sticky-offset-top: ' + variables['sticky-offset-top'] + '; }';
    return style.outerHTML;`);
localRuntime = replace(localRuntime, "        if (sizing.link_shape === 'leaf')", "        if (!fixed) classes.push('ph-fe-header-placement-' + behavior.placement);\n        if (sizing.link_shape === 'leaf')");
localRuntime = replace(localRuntime, "        menu.querySelectorAll('.ph-fe-link.active').forEach(link => link.classList.remove('active'));", "        header.querySelector('.ph-fe-preview-action')?.remove();\n        menu.querySelectorAll('.ph-fe-link.active').forEach(link => { link.classList.remove('active'); link.removeAttribute('aria-current'); });");

const scripts = [
    'window.headerNavigationEditorOptions = ' + json({
        config: current.setting.config_json,
        isActive: current.setting.is_active,
        previewUrl: 'preview-draft',
        updateUrl: 'preview-save',
        csrfToken: '',
    }) + ';',
    'window.previewMenuFixture = ' + json({ items: current.menu, defaults: current.defaultDropdown }) + ';',
    'const headerTemplate = document.createElement("template");',
    'headerTemplate.innerHTML = ' + json(current.header.replace(/<style[\s\S]*?<\/style>/i, '').trim()) + ';',
    'const forestPhoto = ' + json(current.forestDataUrl) + ';',
    'const homepageHtml = ' + json(canvas) + '.replaceAll("local-forest-photo", forestPhoto);',
    localRuntime,
    coloris,
    editorScript,
    fullscreen,
];

const output = [
    '<!doctype html>',
    '<html lang="en" data-bs-theme="light" data-ph-theme-color="cool-gray" style="--ph-theme-primary:#667085;--ph-theme-surface-tint:#c7ccd8">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'self' about:; connect-src 'none'; form-action 'none'; base-uri 'none'">`,
    '<title>Header Navigation — Interactive Preview</title>',
    ...[...editor.styles.slice(0, 9), editorCss, fullscreenCss, editor.styles[11]].map(style),
    '</head>',
    '<body class="' + editor.theme + '">',
    current.editor,
    ...scripts.map(script),
    '</body>',
    '</html>',
].join('\n');
const destination = new URL('../_base.html', import.meta.url);
await writeFile(destination, output);
console.log(fileURLToPath(destination) + ' (' + Buffer.byteLength(output) + ' bytes)');
