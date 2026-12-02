<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('site_config', 'device_login_limit')) {
            Schema::table('site_config', fn (Blueprint $table) => $table->unsignedInteger('device_login_limit')->default(3));
        }
        if (! Schema::hasColumn('accounts', 'device_login_limit')) {
            Schema::table('accounts', fn (Blueprint $table) => $table->unsignedInteger('device_login_limit')->nullable());
        }
    }

    public function down(): void
    {
        Schema::table('accounts', fn (Blueprint $table) => $table->dropColumn('device_login_limit'));
        Schema::table('site_config', fn (Blueprint $table) => $table->dropColumn('device_login_limit'));
    }
};
