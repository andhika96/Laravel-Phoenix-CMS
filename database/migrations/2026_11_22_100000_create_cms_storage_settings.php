<?php

use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cms_storage_settings', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('state');
        });

        DB::table('cms_storage_settings')->insert([
            'id' => 1,
            'state' => json_encode(StorageProfiles::initialState(), JSON_THROW_ON_ERROR),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('cms_storage_settings');
    }
};
