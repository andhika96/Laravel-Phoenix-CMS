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

    public function displayDetails(): array
    {
        [$icon, $type] = match ($this->device_type) {
            'desktop' => ['fa-desktop', 'Computer'],
            'tablet' => ['fa-tablet-alt', 'Tablet'],
            'smartphone', 'feature phone', 'phablet' => ['fa-mobile-alt', 'Phone'],
            'tv' => ['fa-tv', 'TV'],
            'console' => ['fa-gamepad', 'Console'],
            'wearable' => ['fa-clock', 'Wearable'],
            default => ['fa-question-circle', 'Unknown device'],
        };

        return [
            'icon' => $icon,
            'name' => $this->device_name ?: t($type),
            'client' => $this->client_name ?: t($this->channel === 'api' ? 'App or API client' : 'Unknown browser'),
            'location' => implode(', ', array_unique(array_filter([
                $this->login_city, $this->login_region, $this->login_country,
            ]))),
        ];
    }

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
