<?php

namespace App\Models\Awesome_Admin;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Laravel\Passport\Client;

class PassportClient extends Client
{
    protected function grantTypes(): Attribute
    {
        $default = parent::grantTypes()->get;

        return Attribute::get(function (?string $value) use ($default): array {
            $grants = $default($value);

            // Legacy personal clients have no explicit grant list.
            return $value === null && $this->personal_access_client
                ? array_values(array_diff($grants, ['client_credentials']))
                : $grants;
        });
    }
}
