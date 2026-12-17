<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
	public function up(): void
	{
		Schema::create('menu_fe_sidemenu_json', function (Blueprint $table)
		{
			$table->increments('id');
			$table->string('parent_code', 155)->unique();
			$table->string('parent_name')->nullable();
			$table->json('menu_vars')->nullable();
			$table->json('menu_vars_backup')->nullable();
		});

		DB::table('menu_fe_sidemenu_json')->insert([
			'parent_code' => 'header',
			'parent_name' => 'Header Navigation',
			'menu_vars' => '[]'
		]);
	}

	public function down(): void
	{
		Schema::dropIfExists('menu_fe_sidemenu_json');
	}
};
