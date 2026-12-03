<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_config', static function (Blueprint $table): void {
            $table->json('frontend_logo_widths')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('site_config', static function (Blueprint $table): void {
            $table->dropColumn('frontend_logo_widths');
        });
    }
};
