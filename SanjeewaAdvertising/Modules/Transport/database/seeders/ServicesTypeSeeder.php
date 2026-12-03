<?php

namespace Modules\Transport\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Modules\Transport\Models\ServicesType;

class ServicesTypeSeeder extends Seeder
{
    /**
     * Seed the `services_types` lookup table.
     */
    public function run(): void
    {
        if (! Schema::hasTable('services_types')) {
            return;
        }

        $types = [
            'Full Service',
            'Oil & Filter Change',
            'Brake & Tire Service',
            'Engine & Mechanical Repair',
            'Electrical & Battery Check',
            'Preventive Inspection',
        ];

        foreach ($types as $type) {
            ServicesType::firstOrCreate(['services_type' => $type]);
        }
    }
}
