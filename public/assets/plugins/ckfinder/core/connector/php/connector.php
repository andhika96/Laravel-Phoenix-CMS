<?php
/*
 * CKFinder
 * ========
 * https://ckeditor.com/ckeditor-4/ckfinder/
 * Copyright (c) 2007-2024, CKSource Holding sp. z o.o. All rights reserved.
 *
 * The software, this file and its contents are subject to the CKFinder
 * License. Please read the license.txt file before using, installing, copying,
 * modifying or distribute this file or part of its contents. The contents of
 * this file is part of the Source Code of CKFinder.
 */

use App\Services\CmsStorage\MediaAdapter;
use App\Services\CmsStorage\StorageProfiles;
use CKSource\CKFinder\CKFinder;
use Illuminate\Cache\CacheServiceProvider;
use Illuminate\Database\DatabaseServiceProvider;
use Illuminate\Encryption\EncryptionServiceProvider;
use Illuminate\Filesystem\FilesystemServiceProvider;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Bootstrap\LoadConfiguration;
use Illuminate\Foundation\Bootstrap\LoadEnvironmentVariables;
use Illuminate\Foundation\Bootstrap\RegisterFacades;

$project = dirname(__DIR__, 7);
require_once $project.'/vendor/autoload.php';
require __DIR__.'/vendor/autoload.php';

// CKFinder uses its own HTTP kernel and Symfony version.
$app = new Application($project);
$app->bootstrapWith([LoadEnvironmentVariables::class, LoadConfiguration::class, RegisterFacades::class]);
foreach ([DatabaseServiceProvider::class, FilesystemServiceProvider::class, CacheServiceProvider::class, EncryptionServiceProvider::class] as $provider) {
    $app->register($provider);
}
$app->scoped(StorageProfiles::class);

$ckfinder = new CKFinder(__DIR__ . '/../../../config.php');
$factory = $ckfinder->getBackendFactory();
$factory->registerAdapter('cms-media', static fn (array $config) => $factory->createBackend($config, new MediaAdapter('ckfinder')));

$ckfinder->run();
