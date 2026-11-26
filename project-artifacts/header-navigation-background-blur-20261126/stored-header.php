<?php

use App\Support\FrontendHeaderNavigationConfigNormalizer as Config;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

$root = dirname(__DIR__, 2);
require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$backup = __DIR__.'/header-setting-before.json';
$expected = __DIR__.'/header-expected-saves.json';
$query = static fn () => DB::table('header_navigation_settings')->where('menu_page', 'awesome_admin');
$mode = $argv[1] ?? 'verify';

if ($mode === 'backup') {
    $row = (array) $query()->first();
    if (!$row || is_file($backup)) {
        throw new RuntimeException('An existing setting and a new backup path are required.');
    }
    file_put_contents($backup, json_encode($row, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)."\n");
    echo "Saved original header row.\n";
    exit;
}

$original = json_decode(file_get_contents($backup), true, flags: JSON_THROW_ON_ERROR);
$matches = static fn (array $row, array $candidate): bool => $row['id'] === $original['id']
    && $row['created_at'] === $original['created_at']
    && (bool) $row['is_active'] === $candidate['is_active']
    && json_decode($row['config_json'], true, flags: JSON_THROW_ON_ERROR) == Config::normalize($candidate['config_json']);

if ($mode === 'verify-last') {
    $candidates = json_decode(file_get_contents($expected), true, flags: JSON_THROW_ON_ERROR);
    if (!$matches((array) $query()->first(), $candidates[array_key_last($candidates)])) {
        throw new RuntimeException('Stored setting differs from the most recent audit save.');
    }
    echo "Audit save verified.\n";
    exit;
}

if ($mode === 'restore') {
    DB::transaction(function () use ($query, $original, $expected, $matches): void {
        $current = (array) $query()->lockForUpdate()->first();
        if ($current === $original) {
            return;
        }
        $candidates = json_decode(file_get_contents($expected), true, flags: JSON_THROW_ON_ERROR);
        $matchesTest = false;
        foreach ($candidates as $candidate) {
            if ($matches($current, $candidate)) {
                $matchesTest = true;
                break;
            }
        }
        if (!$matchesTest) {
            throw new RuntimeException('Header setting differs from the audit saves. The original backup was preserved.');
        }
        $query()->update(array_diff_key($original, array_flip(['id', 'menu_page'])));
    });
}

if ((array) $query()->first() !== $original) {
    throw new RuntimeException('Stored setting differs from the backup.');
}
echo "Original row verified, including config and timestamps.\n";
