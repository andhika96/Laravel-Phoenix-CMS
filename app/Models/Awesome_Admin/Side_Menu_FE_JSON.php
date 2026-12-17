<?php

namespace App\Models\Awesome_Admin;

use Illuminate\Database\Eloquent\Model;

class Side_Menu_FE_JSON extends Model
{
	protected $table = 'menu_fe_sidemenu_json';
	public $timestamps = false;
	protected $casts = ['menu_vars' => 'array', 'menu_vars_backup' => 'array'];

	public const MAX_BUTTONS = 2;

	public static function header()
	{
		return static::where('parent_code', 'header');
	}

	public function version(): string
	{
		return hash('sha256', json_encode($this->menu_vars, JSON_THROW_ON_ERROR));
	}
}
