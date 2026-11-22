<?php

namespace App\Http\Controllers\Web;

use App\Services\CmsStorage\MediaAdapter;
use Illuminate\Filesystem\AwsS3V3Adapter;
use Illuminate\Http\Request;
use League\Flysystem\FilesystemException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mime\MimeTypes;

final class CmsMediaController
{
    public function __invoke(Request $request, string $path): Response
    {
        abort_unless(MediaAdapter::validPublicPath($path), 404);
        $adapter = new MediaAdapter();
        try {
            $disk = $adapter->readDisk($path);
        } catch (FilesystemException) {
            abort(503, 'Penyimpanan media sedang tidak tersedia.');
        }
        abort_if($disk === null, 404);

        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $type = MimeTypes::getDefault()->getMimeTypes($extension)[0] ?? 'application/octet-stream';
        $activeContent = in_array($extension, ['htm', 'html', 'xhtml', 'mht', 'mhtml', 'xml', 'xsl', 'php', 'phtml', 'phar', 'js', 'mjs'], true);
        $headers = [
            'Content-Type' => $activeContent ? 'application/octet-stream' : $type,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'no-cache',
        ];
        if ($activeContent) {
            $headers['Content-Disposition'] = 'attachment';
        }
        if ($extension === 'svg') {
            $headers['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
        }

        if ($disk instanceof AwsS3V3Adapter) {
            if ($request->isMethod('HEAD')) {
                return response('', 200, $headers);
            }
            $temporaryUrl = $disk->temporaryUrl($path, now()->addMinutes(5), [
                'ResponseContentType' => $headers['Content-Type'],
                'ResponseContentDisposition' => $headers['Content-Disposition'] ?? 'inline',
                'ResponseCacheControl' => 'private, no-cache',
            ]);

            return redirect()->away($temporaryUrl, 307, ['Cache-Control' => 'private, no-store', 'Referrer-Policy' => 'no-referrer']);
        }

        $root = realpath($disk->path(''));
        $file = realpath($disk->path($path));
        abort_unless($root !== false && $file !== false && is_file($file)
            && str_starts_with($file, rtrim($root, '/\\').DIRECTORY_SEPARATOR), 404);

        return response()->file($file, $headers);
    }
}
