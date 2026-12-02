<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('account_sessions')) {
            Schema::create('account_sessions', function (Blueprint $table): void {
                $table->uuid('id')->primary();
                $table->integer('account_id');
                $table->string('channel', 8);
                $table->string('credential_id', 100);
                $table->string('device_type', 24)->nullable();
                $table->string('device_name', 180)->nullable();
                $table->string('client_name', 100)->nullable();
                $table->string('platform', 100)->nullable();
                $table->timestamp('signed_in_at')->nullable();
                $table->timestamp('last_activity_at')->nullable();
                $table->timestamp('expires_at');
                $table->timestamp('revoked_at')->nullable();

                $table->unique(['channel', 'credential_id']);
                $table->index(['account_id', 'revoked_at', 'expires_at']);
                $table->index('expires_at');
                $table->foreign('account_id')->references('id')->on('accounts')->cascadeOnDelete();
            });
        }

        if (! Schema::hasColumn('accounts', 'session_version')) {
            Schema::table('accounts', function (Blueprint $table): void {
                $table->unsignedBigInteger('session_version')->default(0);
            });
        }
    }

    public function down(): void
    {
        Schema::table('accounts', fn (Blueprint $table) => $table->dropColumn('session_version'));
        Schema::dropIfExists('account_sessions');
    }
};
