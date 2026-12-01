<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Transport\Models\FelestState;

class FelestStateSeeder extends Seeder
{
    /**
     * Seed fleet vehicle states (`felest_states` table) and sync existing trucks.
     */
    public function run(): void
    {
        $states = [
            'Available',
            'On Trip',
            'Maintenance',
        ];

        $stateMap = [];
        foreach ($states as $stateName) {
            $record = FelestState::firstOrCreate(['felest_state' => $stateName]);
            $stateMap[$stateName] = (int) $record->id;
        }

        // Sync existing truck records so felest_states_id matches their current status
        if (Schema::hasTable('truck') && Schema::hasColumn('truck', 'felest_states_id') && Schema::hasColumn('truck', 'status')) {
            foreach ($stateMap as $stateName => $stateId) {
                DB::table('truck')
                    ->where('status', $stateName)
                    ->update(['felest_states_id' => $stateId]);
            }
        }
    }
}
