<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Modules\Transport\Models\ServiceHistory;
use Modules\Transport\Models\ServicesType;
use Modules\Transport\Models\Truck;

class ServiceHistorySeeder extends Seeder
{
    /**
     * Seed the `service_history` table with realistic fleet maintenance records.
     */
    public function run(): void
    {
        if (! Schema::hasTable('service_history') || ! Schema::hasTable('truck')) {
            return;
        }

        if (Truck::query()->count() === 0) {
            $this->call([
                VehicleModelSeeder::class,
                FelestStateSeeder::class,
                TruckSeeder::class,
            ]);
        }

        if (Schema::hasTable('services_types') && ServicesType::query()->count() === 0) {
            $this->call(ServicesTypeSeeder::class);
        }

        $hasServiceTypeCol = Schema::hasColumn('service_history', 'services_types_id');
        $typeIds = $hasServiceTypeCol
            ? [
                ServicesType::resolveId('Full Service'),
                ServicesType::resolveId('Oil & Filter Change'),
                ServicesType::resolveId('Brake & Tire Service'),
                ServicesType::resolveId('Preventive Inspection'),
            ]
            : [];

        $trucks = Truck::query()->orderBy('id')->get()->keyBy('register');
        if ($trucks->isEmpty()) {
            return;
        }

        $recordsByRegister = [
            'WP-LB-4521' => [
                [
                    'date' => now()->subMonths(4)->toDateString(),
                    'service_at' => 36000,
                    'next_service' => 41000,
                ],
                [
                    'date' => now()->subDays(18)->toDateString(),
                    'service_at' => 41200,
                    'next_service' => 46200,
                ],
            ],
            'WP-PE-8834' => [
                [
                    'date' => now()->subMonths(3)->toDateString(),
                    'service_at' => 21000,
                    'next_service' => 26000,
                ],
                [
                    'date' => now()->subDays(25)->toDateString(),
                    'service_at' => 26100,
                    'next_service' => 31100,
                ],
            ],
            'WP-DA-2190' => [
                [
                    'date' => now()->subMonths(3)->toDateString(),
                    'service_at' => 53500,
                    'next_service' => 58500,
                ],
                [
                    'date' => now()->subDays(12)->toDateString(),
                    'service_at' => 58600,
                    'next_service' => 63600,
                ],
            ],
            'WP-KW-6712' => [
                [
                    'date' => now()->subDays(32)->toDateString(),
                    'service_at' => 30000,
                    'next_service' => 35000,
                ],
            ],
            'WP-QD-9045' => [
                [
                    'date' => now()->subDays(20)->toDateString(),
                    'service_at' => 16500,
                    'next_service' => 19500,
                ],
            ],
        ];

        $typeIdx = 0;
        foreach ($trucks as $register => $truck) {
            $entries = $recordsByRegister[$register] ?? [
                [
                    'date' => now()->subDays(30)->toDateString(),
                    'service_at' => max(0, (int) ($truck->current_km ?? 5000) - 2000),
                    'next_service' => max(5000, (int) ($truck->current_km ?? 5000) + 3000),
                ],
            ];

            foreach ($entries as $entry) {
                $payload = [
                    'date' => $entry['date'],
                    'next_service' => $entry['next_service'],
                ];

                if ($hasServiceTypeCol && ! empty($typeIds)) {
                    $payload['services_types_id'] = $typeIds[$typeIdx % count($typeIds)];
                    $typeIdx++;
                }

                ServiceHistory::updateOrCreate(
                    [
                        'truck_id' => $truck->id,
                        'service_at' => $entry['service_at'],
                    ],
                    $payload
                );
            }
        }
    }
}
