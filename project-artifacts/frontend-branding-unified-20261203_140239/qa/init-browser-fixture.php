<?php

require dirname(__DIR__, 3).'/vendor/autoload.php';

$fixture = __DIR__.'/browser-runtime/site-config-branding.sqlite';
if (! is_file($fixture)) {
    throw new RuntimeException('Expected the isolated SQLite fixture initialized by the QA router.');
}
$database = new PDO('sqlite:'.$fixture, options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$database->beginTransaction();
$database->exec("UPDATE site_config SET site_name = 'LaraPhoenix CMS', site_branding_type = 'name',
    frontend_branding_type = 'name', frontend_logo = NULL, frontend_logo_widths = NULL WHERE id = 1");
$database->exec("DELETE FROM header_navigation_settings WHERE menu_page = 'awesome_admin'");
$record = $database->prepare('INSERT INTO header_navigation_settings (menu_page, is_active, config_json) VALUES (?, ?, ?)');
$record->execute(['awesome_admin', 1, json_encode(App\Support\FrontendHeaderNavigationConfigNormalizer::defaultConfig(), JSON_THROW_ON_ERROR)]);
$database->commit();
