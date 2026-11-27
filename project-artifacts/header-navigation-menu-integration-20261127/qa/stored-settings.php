<?php

declare(strict_types=1);

use App\Support\FrontendHeaderNavigationConfigNormalizer as HeaderConfig;
use App\Support\FrontendMenuBuilder;
use App\Support\FrontendMenuDropdownConfigNormalizer as DropdownConfig;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

$root = dirname(__DIR__, 3);
require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$mode = $argv[1] ?? 'inspect';
$name = 'About Us';
$menuPage = 'awesome_admin';
$items = FrontendMenuBuilder::items($menuPage);
$targets = array_values(array_filter($items, static fn (array $item): bool => $item['parent_name'] === $name));
if (count($targets) !== 1 || count($targets[0]['submenus']) < 2 || $targets[0]['parent_code'] === '') {
    throw new RuntimeException('QA requires one existing About Us parent and at least two submenus.');
}
$parent = $targets[0]['parent_code'];
$header = static fn () => DB::table('header_navigation_settings')->where('menu_page', $menuPage);
$dropdown = static fn () => DB::table('menu_fe_parentmenu_dropdown_configs')->where('menu_page', $menuPage)->where('parent_code', $parent);
$menuFingerprint = static fn () => hash('sha256', json_encode([
    DB::table('menu_fe_parentmenu_json')->where('menu_page', $menuPage)->first(),
    DB::table('menu_fe_submenu_json')->where('parent_code', $parent)->get(),
], JSON_THROW_ON_ERROR));

if ($mode === 'inspect') {
    $output = [
        'parent' => $parent,
        'submenuCount' => count($targets[0]['submenus']),
        'header' => (array) $header()->first() ?: null,
        'dropdown' => (array) $dropdown()->first() ?: null,
        'menuFingerprint' => $menuFingerprint(),
    ];
    echo json_encode($output, JSON_THROW_ON_ERROR)."\n";
    exit;
}

if ($mode !== 'restore' || getenv('PHOENIX_ALLOW_REAL_SAVE') !== '1') {
    throw new RuntimeException('Database restore requires the scoped live QA permission.');
}

$backupPath = realpath($argv[2] ?? '');
$journalPath = realpath($argv[3] ?? '');
$backupRoot = realpath($root.'/project-artifacts/backups');
if (!$backupPath || !$journalPath || dirname($backupPath) !== dirname($journalPath)
    || dirname(dirname($backupPath)) !== $backupRoot
    || !str_starts_with(basename(dirname($backupPath)), 'header-navigation-menu-live-')) {
    throw new RuntimeException('Expected the original rows and journal inside the QA backup folder.');
}
$before = json_decode(file_get_contents($backupPath), true, flags: JSON_THROW_ON_ERROR);
$journal = json_decode(file_get_contents($journalPath), true, flags: JSON_THROW_ON_ERROR);
if (($before['parent'] ?? null) !== $parent) {
    throw new RuntimeException('About Us no longer matches the recorded parent.');
}

$knownHeader = static function (?array $row) use ($journal): bool {
    if ($row === null) return false;
    foreach ($journal as $payload) {
        if ((bool) $row['is_active'] === (bool) ($payload['is_active'] ?? false)
            && json_decode($row['config_json'] ?? 'null', true, flags: JSON_THROW_ON_ERROR) == HeaderConfig::normalize($payload['config_json'] ?? [])) {
            return true;
        }
    }
    return false;
};
$knownDropdown = static function (?array $row) use ($journal, $parent): bool {
    if ($row === null) return false;
    $current = [
        'dropdown_type' => $row['dropdown_type'],
        'mega_layout' => $row['mega_layout'],
        'config_json' => json_decode($row['config_json'] ?? 'null', true, flags: JSON_THROW_ON_ERROR),
    ];
    foreach ($journal as $payload) {
        foreach ($payload['dropdown_changes'] ?? [] as $change) {
            if (($change['parent_code'] ?? '') === $parent && $current == DropdownConfig::normalize($change)) {
                return true;
            }
        }
    }
    return false;
};

DB::transaction(function () use ($header, $dropdown, $before, $knownHeader, $knownDropdown): void {
    $rows = [
        ['header', $header, $knownHeader],
        ['dropdown', $dropdown, $knownDropdown],
    ];
    foreach ($rows as [$key, $query, $known]) {
        $original = $before[$key];
        $current = (array) $query()->lockForUpdate()->first() ?: null;
        if ($current === $original) continue;
        if (!$known($current) || ($original !== null && ($current['id'] !== $original['id']
            || $current['created_at'] !== $original['created_at']))) {
            throw new RuntimeException('Concurrent or unexpected '.$key.' change. Preserved original rows in backup.');
        }
        if ($original === null) {
            $query()->where('id', $current['id'])->delete();
        } else {
            $query()->where('id', $original['id'])->update(array_diff_key($original, ['id' => true]));
        }
    }
});

$restored = (array) $header()->first() ?: null;
$restoredDropdown = (array) $dropdown()->first() ?: null;
if ($restored !== $before['header'] || $restoredDropdown !== $before['dropdown']
    || $menuFingerprint() !== $before['menuFingerprint']) {
    throw new RuntimeException('Post-restore verification failed for exact rows or parent/submenu fingerprint.');
}
echo "Original rows and menu fingerprint verified.\n";
