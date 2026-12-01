<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_config', function (Blueprint $table) {
            $table->string('site_branding_type', 16)->nullable();
            $table->string('site_branding_icon_layout', 16)->default('with-name');
            $table->unsignedTinyInteger('site_branding_gap')->default(10);
            $table->string('site_brand_logo', 255)->nullable();
            $table->decimal('site_brand_logo_width_value', 8, 2)->default(140);
            $table->string('site_brand_logo_width_unit', 4)->default('px');
        });
    }

    public function down(): void
    {
        Schema::table('site_config', function (Blueprint $table) {
            $table->dropColumn([
                'site_branding_type', 'site_branding_icon_layout', 'site_branding_gap',
                'site_brand_logo', 'site_brand_logo_width_value', 'site_brand_logo_width_unit',
            ]);
        });
    }
};
