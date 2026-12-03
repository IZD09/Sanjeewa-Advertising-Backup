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
        Schema::create('seasonal_animations', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 100);
            $table->string('description', 255)->nullable();
            $table->boolean('is_enabled')->default(false);
            $table->boolean('auto_schedule')->default(true);
            $table->char('start_month_day', 5)->nullable();
            $table->char('end_month_day', 5)->nullable();
            $table->string('intensity', 16)->default('medium');
            $table->boolean('show_on_login')->default(true);
            $table->boolean('show_on_app')->default(true);
            $table->json('config')->nullable();
            $table->unsignedTinyInteger('priority')->default(10);
            $table->timestamps();

            $table->index(['is_enabled', 'auto_schedule', 'priority'], 'idx_seasonal_anim_active_priority');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('seasonal_animations');
    }
};
