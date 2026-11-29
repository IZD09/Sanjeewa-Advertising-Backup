<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Admin\Models\Admin;
use Modules\HR\Models\Staff;
use Modules\HR\Models\StaffStatus;
use Modules\Transport\Models\StaffType;
use Modules\Transport\Models\Truck;

class AssignedDriverSeeder extends Seeder
{
    /**
     * Seed the `assigned_driver` table linking fleet trucks to drivers with assignment dates.
     */
    public function run(): void
    {
        if (! Schema::hasTable('assigned_driver')) {
            return;
        }

        $admin = Admin::query()->first();
        if (! $admin) {
            return;
        }

        $driverType = StaffType::firstOrCreate(['staff_type' => 'Driver']);
        $assistantType = StaffType::firstOrCreate(['staff_type' => 'Delivery Assistant']);
        $activeStatus = StaffStatus::firstOrCreate(['staff_status' => 'Active']);

        $driversData = [
            [
                'nic' => '198812345670',
                'first_name' => 'Pradeep',
                'last_name' => 'Wijesinghe',
                'mobile' => '0774455661',
                'staff_type_id' => $driverType->id,
                'add_at' => now()->subDays(90),
                'assigne_date' => now()->subDays(60)->toDateString(),
            ],
            [
                'nic' => '199123456781',
                'first_name' => 'Janaka',
                'last_name' => 'Rathnayake',
                'mobile' => '0715566772',
                'staff_type_id' => $driverType->id,
                'add_at' => now()->subDays(75),
                'assigne_date' => now()->subDays(45)->toDateString(),
            ],
            [
                'nic' => '199334567892',
                'first_name' => 'Nuwan',
                'last_name' => 'Kumara',
                'mobile' => '0763344553',
                'staff_type_id' => $driverType->id,
                'add_at' => now()->subDays(50),
                'assigne_date' => now()->subDays(30)->toDateString(),
            ],
            [
                'nic' => '199545678903',
                'first_name' => 'Chaminda',
                'last_name' => 'Perera',
                'mobile' => '0756677884',
                'staff_type_id' => $driverType->id,
                'add_at' => now()->subDays(40),
                'assigne_date' => now()->subDays(20)->toDateString(),
            ],
            [
                'nic' => '199856789014',
                'first_name' => 'Kasun',
                'last_name' => 'Bandara',
                'mobile' => '0707788995',
                'staff_type_id' => $assistantType->id,
                'add_at' => now()->subDays(25),
                'assigne_date' => now()->subDays(10)->toDateString(),
            ],
        ];

        $seededDrivers = [];
        foreach ($driversData as $item) {
            $seededDrivers[] = [
                'model' => Staff::updateOrCreate(
                    ['nic' => $item['nic']],
                    [
                        'first_name' => $item['first_name'],
                        'last_name' => $item['last_name'],
                        'mobile' => $item['mobile'],
                        'staff_statuses_id' => $activeStatus->id,
                        'staff_type_id' => $item['staff_type_id'],
                        'add_at' => $item['add_at'],
                        'add_by' => $admin->id,
                    ]
                ),
                'assigne_date' => $item['assigne_date'],
            ];
        }

        $trucks = Truck::query()->orderBy('id')->get();
        if ($trucks->isEmpty()) {
            return;
        }

        foreach ($trucks as $index => $truck) {
            $driverEntry = $seededDrivers[$index % count($seededDrivers)];
            $driver = $driverEntry['model'];

            DB::table('assigned_driver')->updateOrInsert(
                [
                    'truck_id' => $truck->id,
                    'staff_id' => $driver->id,
                ],
                [
                    'assigne_date' => $driverEntry['assigne_date'],
                ]
            );

            if (Schema::hasColumn('truck', 'default_staff_id') && empty($truck->default_staff_id)) {
                $truck->update(['default_staff_id' => $driver->id]);
            }
        }
    }
}
