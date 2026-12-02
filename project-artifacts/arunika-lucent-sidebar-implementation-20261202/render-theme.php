<?php

use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Themes_Controller;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Theme_Settings;
use App\Models\Awesome_Admin\Themes;
use App\Support\RequestQueryMemo;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Auth;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$code = $argv[1] ?? '';
$codes = ['arunika_lucent', 'arunika_prism', 'arunika_aurora', 'arunika_equinox', 'default', 'calm_green'];
if (! in_array($code, $codes, true) || ! $app->environment('local')
    || parse_url(config('app.url'), PHP_URL_HOST) !== 'laravel-13-phoenix.aruna') {
    throw new RuntimeException('Expected a local Phoenix CMS theme.');
}

$fixture = json_decode(file_get_contents(__DIR__.'/.two-factor-fixture.json'), true, flags: JSON_THROW_ON_ERROR);
$account = Account::where('uuid', $fixture['uuid'])->where('email', $fixture['email'])->firstOrFail();
$theme = Themes::where('theme_code', $code)->firstOrFail();
$settings = clone Theme_Settings::findOrFail(1);
$settings->theme_id = $theme->getKey();
$settings->theme_code = $code;
$request = Request::create(
    'https://laravel-13-phoenix.aruna/awesome_admin/themes',
    'GET',
    [],
    ['phoenix_vertical_sidebar_menu' => 'collapsed'],
);
$route = (new Route('GET', 'awesome_admin/themes', fn () => null))->name('cms.core.awesome_admin.themes');
$request->setRouteResolver(fn () => $route);
$request->setUserResolver(fn () => $account);
$app->instance('request', $request);
$app['url']->setRequest($request);
$session = $app['session']->driver();
$session->start();
$request->setLaravelSession($session);
Auth::guard('web')->setUser($account);
RequestQueryMemo::store(['theme-settings'], $settings);
RequestQueryMemo::store(['theme', $theme->getKey()], $theme);

if (custom_theme('cms') !== $code.'.cms.cms_layout') {
    throw new RuntimeException('The request-local theme override was not used.');
}
echo $app->make(Awesome_Admin_Themes_Controller::class)->index()->render();
