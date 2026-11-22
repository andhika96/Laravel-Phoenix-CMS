<?php

namespace App\Models\Article;

use App\Support\RequestQueryMemo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article_Status extends Model
{
	use HasFactory;

	protected $table = 'article_status';

	public $timestamps = false;    

	protected $guarded = [
		'id',
	];

	public static function findByCode($code): ?self
	{
		return RequestQueryMemo::remember([self::class, $code], static fn () => self::where('code_name', $code)->first());
	}
}
