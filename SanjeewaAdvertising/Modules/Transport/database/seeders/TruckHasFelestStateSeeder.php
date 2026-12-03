<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Transport\Models\FelestState;
use Modules\Transport\Models\Truck;

class TruckHasFelestStateSeeder extends Seeder
{
    /**
     * Seed the `truck_has_felest_states` table with fleet vehicle state history and current state timestamps.
     */
    public function run(): void
    {
        if (! Schema::hasTable('truck_has_felest_states') || ! Schema::hasTable('felest_states') || ! Schema::hasTable('truck')) {
            return;
        }

        $availableId = FelestState::resolveId('Available');
        $onTripId = FelestState::resolveId('On Trip');
        $maintenanceId = FelestState::resolveId('Maintenance');

        if (Truck::query()->count() === 0) {
            $this->call([
                VehicleModelSeeder::class,
                TruckSeeder::class,
            ]);
        }

        $trucks = Truck::query()->orderBy('id')->get();
        if ($trucks->isEmpty()) {
            return;
        }

        foreach ($trucks as $index => $truck) {
            $baseOnboardTime = now()->subDays(max(10, 60 - ($index * 10)))->setTime(8, 0);

            // 1. Initial onboarding Available state record
            DB::table('truck_has_felest_states')->updateOrInsert(
                [
                    'truck_id' => $truck->id,
                    'felest_states_id' => $availableId,
                ],
                [
                    'change_at' => $baseOnboardTime,
                ]
            );

            // 2. Historical trip or service state records for realistic fleet history
            if ($index === 0) {
                // Primary truck: completed maintenance checkup last month, currently On Trip today
                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $maintenanceId,
                    ],
                    [
                        'change_at' => now()->subDays(18)->setTime(9, 30),
                    ]
                );

                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $onTripId,
                    ],
                    [
                        'change_at' => now()->setTime(8, 45),
                    ]
                );
            } elseif ($index === 1) {
                // Secondary truck: went On Trip yesterday, returned to Available yesterday afternoon
                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $onTripId,
                    ],
                    [
                        'change_at' => now()->subDay()->setTime(10, 15),
                    ]
                );

                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $availableId,
                    ],
                    [
                        'change_at' => now()->subDay()->setTime(15, 0),
                    ]
                );
            } elseif ($index === 2) {
                // Third truck: routine service history, returned to Available afterwards
                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $maintenanceId,
                    ],
                    [
                        'change_at' => now()->subDays(12)->setTime(11, 0),
                    ]
                );

                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $availableId,
                    ],
                    [
                        'change_at' => now()->subDays(11)->setTime(16, 30),
                    ]
                );
            }

            // 3. Ensure each truck's active state has the latest `change_at` timestamp
            $currentStateName = trim((string) ($truck->status ?: 'Available'));
            $currentStateId = ! empty($truck->felest_states_id)
                ? (int) $truck->felest_states_id
                : FelestState::resolveId($currentStateName);

            if ($currentStateId !== $availableId || $index === 0) {
                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => $truck->id,
                        'felest_states_id' => $currentStateId,
                    ],
                    [
                        'change_at' => now(),
                    ]
                );
            }
        }
    }
}
