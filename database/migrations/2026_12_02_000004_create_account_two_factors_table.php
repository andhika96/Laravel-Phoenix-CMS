<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('account_two_factors', function (Blueprint $table): void {
            $table->integer('account_id')->primary();
            $table->uuid('configuration_id');
            $table->text('secret');
            $table->json('recovery_code_hashes');
            $table->unsignedBigInteger('last_used_step');
            $table->timestamp('confirmed_at');
            $table->foreign('account_id')->references('id')->on('accounts')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('account_two_factors');
    }
};
