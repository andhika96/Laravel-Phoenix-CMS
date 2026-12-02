<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('account_sessions', function (Blueprint $table): void {
            $table->string('login_city', 150)->nullable();
            $table->string('login_region', 150)->nullable();
            $table->string('login_country', 150)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('account_sessions', function (Blueprint $table): void {
            $table->dropColumn(['login_city', 'login_region', 'login_country']);
        });
    }
};
