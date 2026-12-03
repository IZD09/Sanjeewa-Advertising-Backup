<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;

class TransportDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            StaffTypeSeeder::class,
            VehicleModelSeeder::class,
            FelestStateSeeder::class,
            TruckSeeder::class,
            DesialPriceSeeder::class,
            AssignedDriverSeeder::class,
            TransportSeeder::class,
            TruckHasFelestStateSeeder::class,
            ServicesTypeSeeder::class,
            ServiceHistorySeeder::class,
        ]);
    }
}
