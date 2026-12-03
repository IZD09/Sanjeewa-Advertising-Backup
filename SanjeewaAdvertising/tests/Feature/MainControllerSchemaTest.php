<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;
use Modules\Core\Database\Seeders\CoreDatabaseSeeder;
use Modules\Core\Models\PlatformController;
use Modules\Core\Models\SeasonalAnimation;
use Modules\Core\Models\SystemControlLog;
use Modules\Core\Models\SystemLicenseControl;
use Tests\TestCase;

class MainControllerSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_main_controller_tables_and_columns_exist(): void
    {
        $this->assertTrue(Schema::hasTable('platform_controllers'));
        $this->assertTrue(Schema::hasTable('system_license_controls'));
        $this->assertTrue(Schema::hasTable('seasonal_animations'));
        $this->assertTrue(Schema::hasTable('system_control_logs'));

        $this->assertTrue(Schema::hasColumns('platform_controllers', [
            'id', 'name', 'username', 'email', 'password', 'is_active', 'last_login_at',
        ]));
        $this->assertTrue(Schema::hasColumns('system_license_controls', [
            'id', 'is_manually_locked', 'due_date', 'grace_days', 'monthly_fee', 'lock_title', 'lock_message', 'used_codes', 'tamper_signature',
        ]));
        $this->assertTrue(Schema::hasColumns('seasonal_animations', [
            'id', 'code', 'name', 'is_enabled', 'auto_schedule', 'start_month_day', 'end_month_day', 'intensity', 'show_on_login', 'show_on_app', 'config', 'priority',
        ]));
        $this->assertTrue(Schema::hasColumns('system_control_logs', [
            'id', 'platform_controller_id', 'action', 'summary', 'payload', 'ip_address', 'created_at',
        ]));
    }

    public function test_core_seeder_populates_main_controller_defaults_idempotently(): void
    {
        $this->seed(CoreDatabaseSeeder::class);
        $this->seed(CoreDatabaseSeeder::class);

        $this->assertSame(1, PlatformController::query()->count());
        $this->assertSame(1, SystemLicenseControl::query()->count());
        $this->assertSame(4, SeasonalAnimation::query()->count());

        $this->assertDatabaseHas('seasonal_animations', ['code' => 'christmas_snow']);
        $this->assertDatabaseHas('seasonal_animations', ['code' => 'vesak_lanterns']);
        $this->assertDatabaseHas('seasonal_animations', ['code' => 'new_year_fireworks']);
        $this->assertDatabaseHas('seasonal_animations', ['code' => 'avurudu_festive']);
    }

    public function test_seasonal_animation_schedule_handles_year_wrap_and_manual_override(): void
    {
        $this->seed(CoreDatabaseSeeder::class);

        /** @var SeasonalAnimation $christmas */
        $christmas = SeasonalAnimation::query()->where('code', 'christmas_snow')->firstOrFail();

        $this->assertTrue($christmas->isActiveForDate(Carbon::parse('2026-12-25')));
        $this->assertTrue($christmas->isActiveForDate(Carbon::parse('2027-01-03')));
        $this->assertFalse($christmas->isActiveForDate(Carbon::parse('2026-07-15')));

        $christmas->update(['is_enabled' => true]);
        $this->assertTrue($christmas->fresh()->isActiveForDate(Carbon::parse('2026-07-15')));

        /** @var SeasonalAnimation $vesak */
        $vesak = SeasonalAnimation::query()->where('code', 'vesak_lanterns')->firstOrFail();
        $this->assertTrue($vesak->isActiveForDate(Carbon::parse('2026-05-15')));
        $this->assertFalse($vesak->isActiveForDate(Carbon::parse('2026-08-15')));
    }

    public function test_system_control_log_links_to_controller_and_nullifies_on_delete(): void
    {
        $this->seed(CoreDatabaseSeeder::class);

        /** @var PlatformController $controller */
        $controller = PlatformController::query()->firstOrFail();

        $log = SystemControlLog::query()->create([
            'platform_controller_id' => $controller->id,
            'action' => 'manual_lock',
            'summary' => 'Application locked due to overdue monthly payment.',
            'payload' => ['is_manually_locked' => true],
            'ip_address' => '127.0.0.1',
        ]);

        $this->assertSame($controller->id, $log->controller->id);

        $controller->delete();
        $this->assertNull($log->fresh()->platform_controller_id);
    }
}
