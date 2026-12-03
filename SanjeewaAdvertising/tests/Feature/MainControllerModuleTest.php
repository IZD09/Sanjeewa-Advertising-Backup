<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Modules\Core\Database\Seeders\CoreDatabaseSeeder;
use Modules\Core\Models\PlatformController;
use Modules\Core\Models\SeasonalAnimation;
use Modules\Core\Models\SystemControlLog;
use Modules\Core\Services\LicenseBillingService;
use Tests\TestCase;

class MainControllerModuleTest extends TestCase
{
    use RefreshDatabase;

    private PlatformController $controller;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CoreDatabaseSeeder::class);

        $this->controller = PlatformController::query()->create([
            'name' => 'Test Owner',
            'username' => 'owner_test',
            'email' => 'owner_test@orytingo.com',
            'password' => Hash::make('MasterPass#2026'),
            'is_active' => true,
        ]);
    }

    public function test_guest_is_redirected_to_dedicated_orytingo_login_page(): void
    {
        $this->get('/orytingo/control')
            ->assertRedirect(route('orytingo.login'));

        $this->get('/orytingo/login')
            ->assertOk()
            ->assertSee('Orytingo Control Center');
    }

    public function test_controller_can_login_access_dashboard_and_logout(): void
    {
        $this->post('/orytingo/login', [
            'username' => 'owner_test',
            'password' => 'MasterPass#2026',
        ])->assertRedirect(route('orytingo.control'));

        $this->assertAuthenticatedAs($this->controller, 'controller');

        $this->get('/orytingo/control')
            ->assertOk()
            ->assertSee('ORYTINGO MAIN CONTROLLER')
            ->assertSee('Christmas Snowfall')
            ->assertSee('Vesak Lanterns')
            ->assertSee('New Year Fireworks');

        $this->assertDatabaseHas('system_control_logs', [
            'platform_controller_id' => $this->controller->id,
            'action' => 'controller_login',
        ]);

        $this->post('/orytingo/logout')
            ->assertRedirect(route('orytingo.login'));

        $this->assertGuest('controller');
    }

    public function test_manual_lock_blocks_client_routes_but_allows_orytingo_portal_and_unlock(): void
    {
        $this->actingAs($this->controller, 'controller')
            ->post('/orytingo/control/license/lock', [
                'is_manually_locked' => 1,
                'lock_title' => 'Monthly Subscription Suspended',
                'lock_message' => 'Please settle your monthly subscription to restore access.',
            ])
            ->assertRedirect();

        $service = app(LicenseBillingService::class);
        $this->assertTrue($service->isLocked());

        // Client login route is redirected to /system-locked
        $this->get('/login')->assertRedirect(route('ui.system-locked'));

        // Custom lock title & message render on /system-locked
        $this->get('/system-locked')
            ->assertOk()
            ->assertSee('Monthly Subscription Suspended')
            ->assertSee('Please settle your monthly subscription to restore access.');

        // Orytingo portal remains accessible even while application is locked
        $this->actingAs($this->controller, 'controller')
            ->get('/orytingo/control')
            ->assertOk()
            ->assertSee('Unlock Application Now');

        // Unlocking restores client access immediately
        $this->actingAs($this->controller, 'controller')
            ->post('/orytingo/control/license/lock', [
                'is_manually_locked' => 0,
            ])
            ->assertRedirect();

        $this->assertFalse($service->isLocked());
        $this->get('/login')->assertOk();
    }

    public function test_recording_monthly_payment_clears_lock_and_advances_due_date(): void
    {
        $service = app(LicenseBillingService::class);
        $service->setManualLock(true);
        $this->assertTrue($service->isLocked());

        $nextDue = now()->addMonth()->toDateString();

        $this->actingAs($this->controller, 'controller')
            ->post('/orytingo/control/license/payment', [
                'next_due_date' => $nextDue,
                'payment_reference' => 'SLIP-2026-12',
            ])
            ->assertRedirect();

        $state = $service->getState();
        $this->assertFalse($state['is_locked']);
        $this->assertSame($nextDue, $state['due_date']);
        $this->assertSame('SLIP-2026-12', $state['last_payment_reference']);
    }

    public function test_enabling_seasonal_animation_renders_overlay_config_on_login_page(): void
    {
        /** @var SeasonalAnimation $snow */
        $snow = SeasonalAnimation::query()->where('code', 'christmas_snow')->firstOrFail();

        $this->actingAs($this->controller, 'controller')
            ->post("/orytingo/control/animations/{$snow->id}", [
                'is_enabled' => 1,
                'auto_schedule' => 1,
                'start_month_day' => '12-01',
                'end_month_day' => '01-05',
                'intensity' => 'high',
                'show_on_login' => 1,
                'show_on_app' => 1,
            ])
            ->assertRedirect();

        $this->assertTrue($snow->fresh()->is_enabled);
        $this->assertSame('high', $snow->fresh()->intensity);

        $this->get('/login')
            ->assertOk()
            ->assertSee('ory-seasonal-animation-config', false)
            ->assertSee('christmas_snow', false);

        $this->assertGreaterThanOrEqual(1, SystemControlLog::query()->where('action', 'animation_updated')->count());
    }
}
