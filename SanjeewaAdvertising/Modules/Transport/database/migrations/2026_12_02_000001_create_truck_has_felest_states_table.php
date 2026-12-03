<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('truck_has_felest_states')) {
            Schema::create('truck_has_felest_states', function (Blueprint $table): void {
                $table->increments('id');
                $table->unsignedInteger('truck_id');
                $table->unsignedTinyInteger('felest_states_id');
                $table->dateTime('change_at');

                $table->index('felest_states_id', 'fk_truck_has_felest_states_felest_states1_idx');
                $table->index('truck_id', 'fk_truck_has_felest_states_truck1_idx');

                $table->foreign('truck_id', 'fk_truck_has_felest_states_truck1')
                    ->references('id')
                    ->on('truck')
                    ->onDelete('no action')
                    ->onUpdate('no action');

                $table->foreign('felest_states_id', 'fk_truck_has_felest_states_felest_states1')
                    ->references('id')
                    ->on('felest_states')
                    ->onDelete('no action')
                    ->onUpdate('no action');
            });
        }

        // Backfill state records for any existing vehicles in the `truck` table
        if (Schema::hasTable('truck') && Schema::hasTable('felest_states')) {
            $stateIdsByName = DB::table('felest_states')
                ->pluck('id', 'felest_state')
                ->all();
            $defaultStateId = (int) ($stateIdsByName['Available'] ?? 1);

            $hasStateIdCol = Schema::hasColumn('truck', 'felest_states_id');
            $hasStatusCol = Schema::hasColumn('truck', 'status');

            $trucks = DB::table('truck')->get();
            $now = now();

            foreach ($trucks as $truck) {
                $stateId = $defaultStateId;
                if ($hasStateIdCol && ! empty($truck->felest_states_id)) {
                    $stateId = (int) $truck->felest_states_id;
                } elseif ($hasStatusCol && ! empty($truck->status) && isset($stateIdsByName[$truck->status])) {
                    $stateId = (int) $stateIdsByName[$truck->status];
                }

                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => (int) $truck->id,
                        'felest_states_id' => $stateId,
                    ],
                    [
                        'change_at' => $now,
                    ]
                );
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('truck_has_felest_states');
    }
};
