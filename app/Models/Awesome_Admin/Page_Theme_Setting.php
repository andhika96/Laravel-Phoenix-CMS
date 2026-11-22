<?php

namespace App\Models\Awesome_Admin;

use App\Support\RequestQueryMemo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page_Theme_Setting extends Model
{
	use HasFactory;

	protected $table = 'page_theme_settings';

	public $timestamps = false;

	/**
	 * The attributes that are mass assignable.
	 *
	 * @var array<int, string>
	 */
	protected $fillable = [
		'uri',
		'page_name',
		'page_theme',
		'page_primary_color',
		'page_color_nuances',
		'page_background_image',
		'page_theme_options',
		'updated_at',
		'created_at'
	];    

	protected $guarded = [
		'id',
	];

	protected $casts = [
		'page_theme_options' => 'array',
	];

	public static function findForUri($uri): ?self
	{
		$setting = RequestQueryMemo::remember([self::class, $uri], static fn () => self::where('uri', $uri)->first());

		return $setting ? clone $setting : null;
	}
}
