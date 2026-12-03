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
        if (! Schema::hasTable('service_history')) {
            Schema::create('service_history', function (Blueprint $table): void {
                $table->increments('id');
                $table->unsignedInteger('truck_id');
                $table->date('date');
                $table->unsignedInteger('service_at');
                $table->unsignedInteger('next_service');

                $table->index('truck_id', 'fk_service_history_truck1_idx');

                $table->foreign('truck_id', 'fk_service_history_truck1')
                    ->references('id')
                    ->on('truck')
                    ->onDelete('no action')
                    ->onUpdate('no action');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('service_history');
    }
};
