<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Modules\Admin\Models\Admin;
use Modules\Admin\Models\AdminStatus;
use Modules\Admin\Models\AdminType;
use Modules\Core\Services\LicenseBillingService;
use Modules\User\Models\User;
use Modules\User\Models\UserStatus;
use Tests\TestCase;

class LicenseGraceTimerAndLockTest extends TestCase
{
    use RefreshDatabase;

    private ?string $originalBillingContent = null;

    protected function setUp(): void
    {
        parent::setUp();

        $path = storage_path('app/license_billing.json');
        if (file_exists($path)) {
            $content = file_get_contents($path);
            $this->originalBillingContent = $content !== false ? $content : null;
            unlink($path);
        }

        $legacyPath = storage_path('app/lease_billing.json');
        if (file_exists($legacyPath)) {
            unlink($legacyPath);
        }
    }

    protected function tearDown(): void
    {
        $path = storage_path('app/license_billing.json');
        if ($this->originalBillingContent !== null) {
            file_put_contents($path, $this->originalBillingContent);
        } elseif (file_exists($path)) {
            unlink($path);
        }

        parent::tearDown();
    }

    public function test_active_license_does_not_show_countdown_and_redirects_from_locked_page(): void
    {
        $service = app(LicenseBillingService::class);
        $service->setDueDate(now()->addDays(10)->toDateString());

        $this->get('/admin/login')
            ->assertOk()
            ->assertDontSee('data-ory-license-countdown', false);

        $this->get('/system-locked')
            ->assertRedirect('/login');
    }

    public function test_grace_period_shows_countdown_to_admin_only(): void
    {
        $service = app(LicenseBillingService::class);
        $service->setDueDate(now()->subDays(10)->toDateString());

        $state = $service->getState();
        $this->assertSame('grace', $state['status']);
        $this->assertSame('urgent', $state['urgency']);
        $this->assertFalse($state['is_locked']);

        $this->get('/admin/login')
            ->assertOk()
            ->assertSee('data-ory-license-countdown', false);

        $adminStatus = AdminStatus::create(['admin_statas' => 'Active']);
        $adminType = AdminType::create(['admin_type' => 'Super Admin']);
        $admin = Admin::create([
            'first_name' => 'Owner',
            'last_name' => 'Admin',
            'email' => 'owner-grace@example.com',
            'mobile' => '0779991111',
            'username' => 'owner_grace_admin',
            'password' => Hash::make('secret123'),
            'is_log' => 0,
            'add_time' => now(),
            'admin_statuses_id' => $adminStatus->id,
            'admin_types_id' => $adminType->id,
        ]);

        $this->actingAs($admin, 'admin')
            ->get('/about-us')
            ->assertOk()
            ->assertSee('data-ory-license-countdown', false);

        $this->app['auth']->guard('admin')->logout();

        $staffStatus = UserStatus::create(['id' => 1, 'user_status' => 'Active']);
        $staff = User::create([
            'first_name' => 'Regular',
            'last_name' => 'Staff',
            'mobile' => '0772224444',
            'register_at' => now(),
            'username' => 'regular_staff_grace',
            'password' => Hash::make('password123'),
            'is_login' => 0,
            'user_statuses_id' => $staffStatus->id,
        ]);

        $this->actingAs($staff, 'web')
            ->get('/about-us')
            ->assertOk()
            ->assertDontSee('data-ory-license-countdown', false);
    }

    public function test_expired_14_day_grace_locks_system_and_monthly_code_unlocks_once(): void
    {
        $service = app(LicenseBillingService::class);
        $service->setDueDate(now()->subDays(15)->toDateString());

        $this->assertTrue($service->isLocked());

        $this->get('/admin/login')
            ->assertRedirect(route('ui.system-locked'));

        $this->getJson('/advertising/invoices/available-jobs')
            ->assertStatus(402)
            ->assertJsonPath('code', 'SYSTEM_LOCKED');

        $this->get('/system-locked')
            ->assertOk()
            ->assertSee('System Temporarily Locked')
            ->assertSee('Orytingo Reactivation / Unlock');

        $this->postJson('/system-locked/unlock', [
            'unlock_key' => 'WRONG-CODE-0000',
        ])->assertStatus(401);

        $validCode = $service->generateMonthlyUnlockCode();
        $nextDue = now()->addMonth()->toDateString();

        $this->postJson('/system-locked/unlock', [
            'unlock_key' => $validCode,
            'next_due_date' => $nextDue,
        ])
            ->assertOk()
            ->assertJsonPath('data.license_state.is_locked', false)
            ->assertJsonPath('data.license_state.due_date', $nextDue);

        $this->assertFalse($service->isLocked());
        $this->assertFalse($service->verifyAndUnlock($validCode, $nextDue));
    }
}
