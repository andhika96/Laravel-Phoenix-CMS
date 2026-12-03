<?php

use Illuminate\Contracts\Console\Kernel;

$root = dirname(__DIR__, 2);
require $root . '/vendor/autoload.php';
$app = require $root . '/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$app['url']->forceRootUrl('http://phoenix-carousel-qa.test');

$payload = json_decode(file_get_contents('php://stdin'), true, flags: JSON_THROW_ON_ERROR);
echo view('pagebuilder_elementor_v24.frontend_renderer', [
    'pageData' => (object) ['page_name' => 'Media Carousel QA', 'status' => 'draft'],
    'nodes' => $payload['layout'],
])->render();

