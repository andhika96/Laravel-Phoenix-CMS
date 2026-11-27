<?php

$root = dirname(__DIR__, 3);
chdir($root);
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

function renderFragment(string $source, array $data, $compiler): string
{
    extract($data, EXTR_SKIP);
    $__env = app('view');
    ob_start();
    eval('?>'.$compiler->compileString($source));

    return ob_get_clean();
}

function contentSection(string $file): string
{
    $source = file_get_contents($file);
    preg_match("/@section\('content'\)\s*(.*?)\s*@endsection/s", $source, $matches);

    return $matches[1];
}

$compiler = $app['blade.compiler'];
$setting = App\Support\FrontendHeaderNavigationConfigNormalizer::current();
$items = App\Support\FrontendMenuBuilder::items();
$directory = 'resources/views/awesome_admin/header_navigation/';
$editorSource = contentSection($directory.'awesome_admin_header_navigation.blade.php');
$editorSource = substr($editorSource, strpos($editorSource, '<div id="headerNavigationEditor"'));
$editorSource = preg_replace('/{{ route\(.*?\) }}/', '#', $editorSource);
$editor = renderFragment($editorSource, ['is_active' => $setting['is_active']], $compiler);

$contentSource = contentSection($directory.'header_navigation_preview.blade.php');
$contentSource = preg_replace('/{{ asset\(.*?\) }}/', 'local-forest-photo', $contentSource);

$headerSource = file_get_contents('resources/views/themes/partials/frontend_menu_dropdown.blade.php');
$headerSource = str_replace('$frontendMenuItems = \App\Support\FrontendMenuBuilder::items();', '', $headerSource);
$headerSource = str_replace("{{ url('/') }}", '#', $headerSource);
$iconSource = file_get_contents('resources/views/themes/partials/frontend_menu_icon.blade.php');
$iconMarkup = static function (array $data) use ($iconSource, $compiler) {
    return renderFragment($iconSource, $data, $compiler);
};
$headerSource = preg_replace(
    '/@include\(\'themes\.partials\.frontend_menu_icon\', (\[.*?\])\)/',
    '{!! $iconMarkup($1) !!}',
    $headerSource
);
$header = renderFragment($headerSource, [
    'frontendMenuItems' => $items,
    'headerNavigationDraft' => $setting,
    'headerNavigationPreview' => true,
    'iconMarkup' => $iconMarkup,
], $compiler);
$header = preg_replace('/href="[^"]*"/', 'href="#"', $header);
$header = preg_replace('/<img\b[^>]+src="(?!data:)[^"]+"[^>]*>/i', '', $header);
$defaultDropdown = App\Support\FrontendMenuDropdownConfigNormalizer::defaultConfig();
$menu = array_map(static function (array $parent) {
    return [
        'parent_code' => $parent['parent_code'],
        'parent_name' => $parent['parent_name'],
        'category_name' => $parent['category_name'],
        'dropdown_config' => $parent['dropdown_config'],
        'submenus' => array_map(static fn (array $submenu) => [
            'submenu_name' => $submenu['submenu_name'],
            'submenu_description' => $submenu['submenu_description'],
            'icon_html' => $submenu['icon_html'],
        ], $parent['submenus']),
    ];
}, $items);
foreach ($menu as &$parent) {
    foreach (['toggle_icon_path', 'toggle_icon_url'] as $key) {
        unset($parent['dropdown_config']['config_json']['dropdown'][$key]);
    }
}
unset($parent);

$forest = imagecreatefromjpeg('public/assets/images/trees-on-forest-at-daytime-1083515.jpg');
$forest = imagescale($forest, min(2048, imagesx($forest)));
ob_start();
imagejpeg($forest, null, 89);
$forestDataUrl = 'data:image/jpeg;base64,'.base64_encode(ob_get_clean());

echo json_encode([
    'editor' => $editor,
    'header' => $header,
    'content' => $contentSource,
    'setting' => $setting,
    'menu' => $menu,
    'defaultDropdown' => $defaultDropdown,
    'forestDataUrl' => $forestDataUrl,
], JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
