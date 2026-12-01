<?php

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$connection = Illuminate\Support\Facades\DB::connection();
$source = $connection->getDatabaseName();
$target = 'phoenix_branding_qa_20261201';
if ($connection->getDriverName() !== 'mysql' || $connection->getConfig('host') !== '127.0.0.1' || $source === $target) {
    throw new RuntimeException('Expected the active local MySQL database.');
}

$quote = static fn (string $name): string => chr(96).str_replace(chr(96), chr(96).chr(96), $name).chr(96);
$pdo = $connection->getPdo();
$pdo->exec('CREATE DATABASE '.$quote($target).' CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
$tables = $pdo->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")->fetchAll(PDO::FETCH_COLUMN);
foreach ($tables as $table) {
    $from = $quote($source).'.'.$quote($table);
    $to = $quote($target).'.'.$quote($table);
    $pdo->exec("CREATE TABLE $to LIKE $from");
    $pdo->exec("INSERT INTO $to SELECT * FROM $from");
}
echo 'Created isolated database '.$target.' with '.count($tables)." tables.\n";
