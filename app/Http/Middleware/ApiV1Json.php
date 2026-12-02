<?php

namespace App\Http\Middleware;

use App\Models\Awesome_Admin\Account;
use App\Services\Account\AccountDeviceSessions;
use Closure;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Auth\Middleware\Authenticate;
use Symfony\Component\HttpFoundation\Response;

class ApiV1Json extends Authenticate
{
    public function handle($request, Closure $next, ...$guards): Response
    {
        $request->headers->set('Accept', 'application/json');

        $response = parent::handle($request, function ($request) use ($next): Response {
            $account = $request->user();
            if ($account instanceof Account && ! app(AccountDeviceSessions::class)->trackApi($request, $account)) {
                throw new AuthenticationException();
            }

            return $next($request);
        }, ...$guards);

        if ($response->getStatusCode() >= 500) {
            return response()->json(['message' => 'Unable to complete the request.'], $response->getStatusCode());
        }

        return $response;
    }
}
