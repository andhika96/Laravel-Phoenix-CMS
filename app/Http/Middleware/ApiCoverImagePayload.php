<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiCoverImagePayload
{
    public function handle(Request $request, Closure $next): Response
    {
        $meta = $request->validate([
            'cover_type' => ['required', 'in:background_image,slideshow'],
            'cover_page_name' => ['required', 'string', 'max:255'],
            'uri' => ['required', 'string', 'max:255'],
        ]);
        $type = $meta['cover_type'];
        $file = ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:15000'];
        $request->validate([
            "cover_image.$type" => ['required', 'array', 'min:1', 'max:30'],
            "cover_image.$type.*" => ['array'],
            "cover_image.$type.*.desktop_image" => $file,
            "cover_image.$type.*.mobile_image" => $file,
        ]);
        $metadata = $request->input("cover_image.$type", []);
        foreach (array_keys(data_get($request->all(), "cover_image.$type", [])) as $slot) {
            $metadata[$slot] = ($metadata[$slot] ?? []) + ['desktop_image' => null, 'mobile_image' => null];
        }
        $request->merge(['cover_image' => [$type => $metadata]]);

        return $next($request);
    }
}
