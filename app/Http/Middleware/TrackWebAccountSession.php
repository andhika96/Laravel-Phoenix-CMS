<?php

namespace App\Http\Middleware;

use App\Models\Awesome_Admin\Account;
use App\Services\Account\AccountDeviceSessions;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class TrackWebAccountSession
{
    public function __construct(private AccountDeviceSessions $sessions) {}

    public function handle(Request $request, Closure $next): Response
    {
        $guard = Auth::guard('web');
        $before = $guard->user();
        $credential = $this->sessions->webCredential($request);
        $existing = $before instanceof Account && $before->session_version !== null;

        $remembered = $guard->viaRemember();
        if ($existing && ! $this->sessions->trackWeb($request, $before, $remembered, $remembered)) {
            return $this->signedOut($request);
        }

        $response = $next($request);

        $after = $guard->user();
        $tracked = $after instanceof Account && $after->session_version !== null;
        $differentAccount = $tracked && (! $existing || $before->getKey() !== $after->getKey());
        $changedId = $credential !== $this->sessions->webCredential($request);
        $signedIn = $differentAccount || ($changedId && $request->routeIs('cms.core.auth.login.authenticate'));

        if ($existing && (! $tracked || $differentAccount || $changedId)) {
            $this->sessions->retireWeb($before, $credential);
        }

        if ($tracked && ($differentAccount || $changedId) &&
            ! $this->sessions->trackWeb($request, $after, $signedIn)) {
            return $this->signedOut($request);
        }

        return $response;
    }

    private function signedOut(Request $request): Response
    {
        $this->sessions->endCurrentWeb($request);

        return $request->expectsJson()
            ? response()->json(['message' => 'Unauthenticated.'], 401)
            : redirect()->route('cms.core.auth.login');
    }
}
