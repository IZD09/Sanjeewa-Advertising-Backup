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
        if (! Schema::hasTable('felest_states')) {
            Schema::create('felest_states', function (Blueprint $table): void {
                $table->tinyIncrements('id');
                $table->string('felest_state', 45)->unique('felest_statescol_UNIQUE');
            });
        }

        // Ensure core fleet states exist before linking truck.felest_states_id
        $defaultStates = [
            1 => 'Available',
            2 => 'On Trip',
            3 => 'Maintenance',
        ];

        foreach ($defaultStates as $id => $stateName) {
            $exists = DB::table('felest_states')->where('felest_state', $stateName)->exists();
            if (! $exists) {
                DB::table('felest_states')->insert([
                    'id' => $id,
                    'felest_state' => $stateName,
                ]);
            }
        }

        $stateIdsByName = DB::table('felest_states')
            ->pluck('id', 'felest_state')
            ->all();
        $availableId = (int) ($stateIdsByName['Available'] ?? 1);

        if (Schema::hasTable('truck') && ! Schema::hasColumn('truck', 'felest_states_id')) {
            Schema::table('truck', function (Blueprint $table) use ($availableId): void {
                $table->unsignedTinyInteger('felest_states_id')
                    ->default($availableId)
                    ->after('model_id');
                $table->index('felest_states_id', 'fk_truck_felest_states1_idx');
            });

            // Backfill existing truck rows from their status column if present
            if (Schema::hasColumn('truck', 'status')) {
                foreach ($stateIdsByName as $stateName => $stateId) {
                    DB::table('truck')
                        ->where('status', $stateName)
                        ->update(['felest_states_id' => (int) $stateId]);
                }
            }

            Schema::table('truck', function (Blueprint $table): void {
                $table->foreign('felest_states_id', 'fk_truck_felest_states1')
                    ->references('id')
                    ->on('felest_states')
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
        if (Schema::hasTable('truck') && Schema::hasColumn('truck', 'felest_states_id')) {
            Schema::table('truck', function (Blueprint $table): void {
                $table->dropForeign('fk_truck_felest_states1');
                $table->dropIndex('fk_truck_felest_states1_idx');
                $table->dropColumn('felest_states_id');
            });
        }

        Schema::dropIfExists('felest_states');
    }
};
