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
        Schema::create('system_control_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('platform_controller_id')
                ->nullable()
                ->constrained('platform_controllers')
                ->nullOnDelete();
            $table->string('action', 60)->index();
            $table->string('summary', 255);
            $table->json('payload')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('system_control_logs');
    }
};
