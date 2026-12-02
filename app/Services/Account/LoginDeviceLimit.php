<?php

namespace App\Services\Account;

use Illuminate\Database\Eloquent\Collection;

final readonly class LoginDeviceLimit
{
    public const DEFAULT = 3;

    public const MAXIMUM = 2147483647;

    public const SELECTION_RULES = [
        'device_ids' => ['sometimes', 'array', 'list'],
        'device_ids.*' => ['required', 'uuid', 'distinct:strict'],
    ];

    public function __construct(public int $limit, public Collection $devices) {}

    public function needed(): int
    {
        return max(0, $this->devices->count() - $this->limit + 1);
    }
}
