<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('system_license_controls', function (Blueprint $table) {
            $table->id();
            $table->boolean('is_manually_locked')->default(false);
            $table->date('due_date')->nullable();
            $table->unsignedTinyInteger('grace_days')->default(14);
            $table->decimal('monthly_fee', 12, 2)->default(0);
            $table->string('lock_title', 150)->nullable();
            $table->text('lock_message')->nullable();
            $table->timestamp('last_paid_at')->nullable();
            $table->string('last_paid_by', 100)->nullable();
            $table->string('last_payment_reference', 120)->nullable();
            $table->json('used_codes')->nullable();
            $table->string('tamper_signature', 128)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('system_license_controls');
    }
};
