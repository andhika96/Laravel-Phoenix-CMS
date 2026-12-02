<?php

namespace App\Models\Awesome_Admin;

use Illuminate\Database\Eloquent\Model;

class AccountTwoFactor extends Model
{
    protected $table = 'account_two_factors';

    protected $primaryKey = 'account_id';

    public $incrementing = false;

    public $timestamps = false;

    protected $hidden = ['secret', 'recovery_code_hashes', 'last_used_step', 'configuration_id'];

    protected function casts(): array
    {
        return [
            'secret' => 'encrypted',
            'recovery_code_hashes' => 'array',
            'confirmed_at' => 'immutable_datetime',
            'last_used_step' => 'integer',
        ];
    }
}
