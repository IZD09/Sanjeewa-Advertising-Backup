<?php

namespace Modules\Core\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Core\Models\SeasonalAnimation;

class SeasonalAnimationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $presets = [
            [
                'code' => 'christmas_snow',
                'name' => 'Christmas Snowfall',
                'description' => 'Gentle falling snowflakes and subtle winter frost shimmer for the Christmas season.',
                'is_enabled' => false,
                'auto_schedule' => true,
                'start_month_day' => '12-01',
                'end_month_day' => '01-05',
                'intensity' => 'medium',
                'show_on_login' => true,
                'show_on_app' => true,
                'priority' => 10,
                'config' => [
                    'palette' => ['#ffffff', '#e0f2fe', '#bae6fd'],
                    'speed' => 1.0,
                    'opacity' => 0.75,
                ],
            ],
            [
                'code' => 'vesak_lanterns',
                'name' => 'Vesak Lanterns',
                'description' => 'Warm glowing floating Vesak lanterns and soft golden sparkles.',
                'is_enabled' => false,
                'auto_schedule' => true,
                'start_month_day' => '05-01',
                'end_month_day' => '05-31',
                'intensity' => 'medium',
                'show_on_login' => true,
                'show_on_app' => true,
                'priority' => 20,
                'config' => [
                    'palette' => ['#fde047', '#fb923c', '#f43f5e', '#38bdf8', '#ffffff'],
                    'speed' => 0.8,
                    'opacity' => 0.8,
                ],
            ],
            [
                'code' => 'new_year_fireworks',
                'name' => 'New Year Fireworks',
                'description' => 'Festive soft fireworks bursts and celebratory golden sparks for New Year.',
                'is_enabled' => false,
                'auto_schedule' => true,
                'start_month_day' => '12-31',
                'end_month_day' => '01-03',
                'intensity' => 'medium',
                'show_on_login' => true,
                'show_on_app' => true,
                'priority' => 5,
                'config' => [
                    'palette' => ['#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'],
                    'speed' => 1.1,
                    'opacity' => 0.85,
                ],
            ],
            [
                'code' => 'avurudu_festive',
                'name' => 'Sinhala & Tamil New Year (Avurudu)',
                'description' => 'Warm golden sunbeams and gentle drifting floral petals for Avurudu.',
                'is_enabled' => false,
                'auto_schedule' => true,
                'start_month_day' => '04-10',
                'end_month_day' => '04-20',
                'intensity' => 'medium',
                'show_on_login' => true,
                'show_on_app' => true,
                'priority' => 15,
                'config' => [
                    'palette' => ['#f59e0b', '#fbbf24', '#ef4444', '#fef08a'],
                    'speed' => 0.9,
                    'opacity' => 0.78,
                ],
            ],
        ];

        foreach ($presets as $preset) {
            SeasonalAnimation::query()->firstOrCreate(
                ['code' => $preset['code']],
                $preset
            );
        }
    }
}
