<?php

namespace App\Http\Middleware;

use App\Models\Awesome_Admin\Custom_Permissions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiMenuPermission
{
    public function handle(Request $request, Closure $next, string $menu, string $permission, ?string $record = null): Response
    {
        $account = $request->user();
        $roleId = $account->roles->first()?->getKey();
        abort_if($roleId === null, 403);

        $permissions = Custom_Permissions::where('role_id', $roleId)->where('menu_link', $menu)->value('permissions');
        $grants = json_decode($permissions ?? '[]', true);
        abort_unless(is_array($grants) && in_array($permission, $grants, true), 403);

        if ($record !== null) {
            $query = $record::query()->whereKey((int) $request->route('idOrSlug'));
            if (!$account->hasAnyRole(['Super Admin', 'Administrator'])) {
                $query->where('user_id', $account->getKey());
            }
            abort_unless($query->exists(), 404);
        }

        return $next($request);
    }
}
