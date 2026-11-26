import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const publicRoot = new URL('../../../public/', import.meta.url);
const toolFile = name => readFile(new URL(name, import.meta.url), 'utf8');
const publicFile = name => readFile(new URL(name, publicRoot), 'utf8');
const { editor, homepage } = JSON.parse(await toolFile('../qa/snapshot.json'));
const resolveMedia = markup => markup.replace(/preview-media-(\d+)/g, (_, index) => homepage.media[index]);
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const style = source => '<style>\n' + source.replace(/<\/style/gi, '<\\/style') + '\n</style>';
const script = source => '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>';

function replace(source, needle, replacement) {
    assert.ok(source.includes(needle), 'Editor source no longer contains ' + needle);
    return source.replace(needle, replacement);
}

const [appearance, localRuntime, bootstrap, headerRuntime, coloris, liveEditor, liveFullscreen] = await Promise.all([
    toolFile('ui-polish.css'),
    toolFile('local-preview.js'),
    publicFile('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js'),
    publicFile('assets/js/frontend-header-navigation.js'),
    publicFile('assets/vendor/coloris/coloris.min.js'),
    publicFile('assets/js/awesome-admin-header-navigation.js'),
    publicFile('assets/js/awesome-admin-header-navigation-fullscreen.js'),
]);

const previewConfig = structuredClone(editor.config);
if (previewConfig.behavior.transparent_before_scroll && /^#(?:fff|ffffff)$/i.test(previewConfig.colors.transparent.header_text)) {
    previewConfig.behavior.transparent_color_mode = 'custom';
    previewConfig.colors.transparent.mode = 'custom';
    previewConfig.colors.transparent.header_text = previewConfig.colors.header_text;
    previewConfig.colors.transparent.link = previewConfig.colors.header_text;
}

const homepageHeader = resolveMedia(homepage.header);
const homepageContent = resolveMedia(homepage.content);
const savedSpacer = homepage.hasFixedSpacer ? '<div class="ph-fe-header-spacer" aria-hidden="true"></div>' : '';
const carousel = `
for (const background of document.querySelectorAll('[data-preview-background]')) {
    background.style.backgroundImage = 'url("' + background.previousElementSibling.src + '")';
}
const slider = document.querySelector('.splide');
if (slider && window.Splide) {
    const instance = new Splide(slider, {
        type: slider.classList.contains('splide--loop') ? 'loop' : 'slide',
        direction: slider.classList.contains('splide--ttb') ? 'ttb' : 'ltr',
        height: 'auto',
        autoplay: false,
        arrows: false,
        autoHeight: false,
        updateOnMove: true,
        perPage: 1,
        pagination: true,
        focus: 0
    });
    function sizeSlide() {
        const current = slider.querySelector('.splide__slide.is-active');
        if (!current || current.offsetHeight < 1) return;
        slider.style.height = current.offsetHeight + 'px';
        slider.querySelector('.splide__track').style.height = current.offsetHeight + 'px';
    }
    instance.on('mounted active resized', () => requestAnimationFrame(sizeSlide));
    slider.querySelectorAll('img').forEach(image => image.addEventListener('load', sizeSlide));
    instance.mount();
}
`;
const homepageHtml = [
    '<!doctype html><html lang="en">',
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homepage preview</title>',
    ...homepage.styles.map(style),
    '</head>',
    '<body class="' + homepage.theme + '">',
    homepageHeader,
    savedSpacer,
    homepageContent,
    script(bootstrap),
    script(headerRuntime),
    homepage.slider ? script(homepage.slider) + script(carousel) : '',
    '</body></html>',
].join('\n');

let editorScript = replace(liveEditor, 'await fetch(editorOptions.updateUrl,', 'await previewTransport(editorOptions.updateUrl,');
editorScript = replace(editorScript, "'Saved to database'", "'Saved for this preview'");
let fullscreen = replace(liveFullscreen, 'await fetch(editorOptions.previewUrl,', 'await previewTransport(editorOptions.previewUrl,');
fullscreen = replace(fullscreen, 'previewPage.src = previewPage.dataset.src;', 'previewPage.srcdoc = homepageHtml;');
fullscreen = replace(fullscreen, '<summary>Preview options</summary>', '<summary aria-controls="headerPreviewOptions" aria-expanded="false">Preview options</summary>');
fullscreen = replace(fullscreen, '<div class="header-preview-options-panel">', '<div id="headerPreviewOptions" class="header-preview-options-panel">');
fullscreen = replace(fullscreen,
    "options.querySelector('.header-preview-options-panel').append(scaleStatus, root.querySelector('#resetPreview'));",
    "options.querySelector('.header-preview-options-panel').append(root.querySelector('#resetPreview'));\n" +
    "    root.querySelector('.preview-toolbar-copy').append(scaleStatus);\n" +
    "    options.addEventListener('toggle', () => options.querySelector('summary').setAttribute('aria-expanded', String(options.open)));"
);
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

const scripts = [
    'window.headerNavigationEditorOptions = ' + json({
        config: previewConfig,
        isActive: editor.isActive,
        previewUrl: 'preview-draft',
        updateUrl: 'preview-save',
        csrfToken: '',
    }) + ';',
    'const headerTemplate = document.createElement("template");',
    'headerTemplate.innerHTML = ' + json(homepageHeader) + ';',
    'const homepageHtml = ' + json(homepageHtml) + ';',
    localRuntime,
    coloris,
    editorScript,
    fullscreen,
];

const output = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; media-src data:; font-src data:; frame-src \'self\' about:; form-action \'none\'; base-uri \'none\'">',
    '<title>Header Navigation — Interactive Preview</title>',
    ...editor.styles.map(style),
    style(appearance),
    '</head>',
    '<body class="' + editor.theme + '">',
    editor.markup,
    ...scripts.map(script),
    '</body>',
    '</html>',
].join('\n');

const destination = new URL('../' + (process.argv[2] ?? 'header-navigation-preview.html'), import.meta.url);
await writeFile(destination, output);
console.log(JSON.stringify({
    file: fileURLToPath(destination),
    bytes: Buffer.byteLength(output),
    startingTransparency: previewConfig.behavior.transparent_color_mode,
}, null, 2));
