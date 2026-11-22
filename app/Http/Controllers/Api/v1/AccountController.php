<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AccountController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $account = $request->user();

        return response()->json([
            'data' => $account->only(['id', 'uuid', 'username', 'email', 'fullname', 'status']) + [
                'profile' => $account->information?->only([
                    'avatar', 'cover_image', 'cover_image_position', 'birthdate', 'gender', 'phone_number', 'about',
                ]),
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $fields = $request->validate([
            'fullname' => ['sometimes', 'required', 'string', 'max:255'],
            'birthdate' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'before_or_equal:today'],
            'gender' => ['sometimes', 'nullable', 'string', 'max:20'],
            'phone_number' => ['sometimes', 'nullable', 'string', 'max:30'],
            'about' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);
        $account = $request->user();

        DB::transaction(function () use ($account, $fields): void {
            $locked = $account->newQuery()->whereKey($account->getKey())->lockForUpdate()->firstOrFail();
            if (array_key_exists('fullname', $fields)) {
                $locked->update(['fullname' => $fields['fullname']]);
            }
            $profile = array_diff_key($fields, ['fullname' => true]);
            if ($profile !== []) {
                $locked->information()->updateOrCreate([], $profile);
            }
        });

        $account->refresh();

        return $this->show($request);
    }
}
