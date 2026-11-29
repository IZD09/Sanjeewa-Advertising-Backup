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
        if (! Schema::hasTable('assigned_driver')) {
            Schema::create('assigned_driver', function (Blueprint $table): void {
                $table->unsignedInteger('truck_id');
                $table->unsignedBigInteger('staff_id');
                $table->date('assigne_date');

                $table->primary(['truck_id', 'staff_id']);
                $table->index('truck_id', 'fk_assigned_driver_truck1_idx');
                $table->index('staff_id', 'fk_assigned_driver_staff1_idx');

                $table->foreign('truck_id', 'fk_assigned_driver_truck1')
                    ->references('id')
                    ->on('truck')
                    ->onDelete('no action')
                    ->onUpdate('no action');

                $table->foreign('staff_id', 'fk_assigned_driver_staff1')
                    ->references('id')
                    ->on('staff')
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
        Schema::dropIfExists('assigned_driver');
    }
};
