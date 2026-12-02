<?php

namespace App\Models\Awesome_Admin;

use Illuminate\Database\Eloquent\Model;

class AccountSession extends Model
{
    protected $keyType = 'string';

    public $incrementing = false;

    public $timestamps = false;

    protected $guarded = [];

    protected $hidden = ['credential_id'];

    protected function casts(): array
    {
        return [
            'signed_in_at' => 'immutable_datetime',
            'last_activity_at' => 'immutable_datetime',
            'expires_at' => 'immutable_datetime',
            'revoked_at' => 'immutable_datetime',
        ];
    }
}
