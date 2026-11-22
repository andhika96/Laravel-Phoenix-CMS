<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiArticlePayload
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'uri' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'category_id' => ['required', 'integer', 'exists:article_categories,id'],
            'status' => ['required', 'in:publish,draft,pending,scheduled'],
            'visibility' => ['required', 'in:public,private,password_protected'],
            'tags' => ['nullable', 'string', 'max:255'],
            'created_at' => ['nullable', 'date_format:Y-m-d'],
            'hours' => ['required_with:created_at', 'nullable', 'integer', 'between:0,23'],
            'minutes' => ['required_with:created_at', 'nullable', 'integer', 'between:0,59'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:15000'],
        ]);

        return $next($request);
    }
}
