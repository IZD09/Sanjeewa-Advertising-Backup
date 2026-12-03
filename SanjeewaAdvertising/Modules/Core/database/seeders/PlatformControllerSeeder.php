<?php

namespace Modules\Core\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Core\Models\PlatformController;

class PlatformControllerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $username = strtolower(trim((string) env('ORYTINGO_CONTROLLER_USERNAME', 'orytingo')));
        $email = (string) env('ORYTINGO_CONTROLLER_EMAIL', 'control@orytingo.com');
        $password = (string) env('ORYTINGO_CONTROLLER_PASSWORD', 'Orytingo@2026');

        PlatformController::query()->firstOrCreate(
            ['username' => $username],
            [
                'name' => 'Orytingo Master Controller',
                'email' => $email,
                'password' => Hash::make($password),
                'is_active' => true,
            ]
        );
    }
}
