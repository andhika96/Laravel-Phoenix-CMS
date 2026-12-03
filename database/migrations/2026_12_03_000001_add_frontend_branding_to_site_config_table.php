<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_config', static function (Blueprint $table): void {
            $table->string('frontend_branding_type', 16)->default('name');
            $table->string('frontend_logo', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('site_config', static function (Blueprint $table): void {
            $table->dropColumn(['frontend_branding_type', 'frontend_logo']);
        });
    }
};
