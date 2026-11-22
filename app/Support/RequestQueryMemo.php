<?php

namespace App\Support;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\ParameterBag;

final class RequestQueryMemo
{
    public static function remember(array $key, Closure $load): mixed
    {
        return self::get($key) ?? self::store($key, $load());
    }

    public static function get(array $key): mixed
    {
        return self::attributes()?->get(self::key($key));
    }

    public static function store(array $key, mixed $value): mixed
    {
        if ($value !== null) {
            self::attributes()?->set(self::key($key), $value);
        }

        return $value;
    }

    private static function attributes(): ?ParameterBag
    {
        // Keep reads fresh during writes and outside matched HTTP requests.
        $request = app()->bound('request') ? app('request') : null;

        return $request instanceof Request && $request->route() !== null
            && ($request->isMethod('GET') || $request->isMethod('HEAD'))
            ? $request->attributes
            : null;
    }

    private static function key(array $key): string
    {
        return self::class.':'.serialize($key);
    }
}
