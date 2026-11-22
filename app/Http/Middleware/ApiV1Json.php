<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Middleware\Authenticate;
use Symfony\Component\HttpFoundation\Response;

class ApiV1Json extends Authenticate
{
    public function handle($request, Closure $next, ...$guards): Response
    {
        $request->headers->set('Accept', 'application/json');

        $response = parent::handle($request, $next, ...$guards);

        if ($response->getStatusCode() >= 500) {
            return response()->json(['message' => 'Unable to complete the request.'], $response->getStatusCode());
        }

        return $response;
    }
}
