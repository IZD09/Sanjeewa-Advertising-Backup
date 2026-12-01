<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Modules\Admin\Models\Admin;
use Modules\Admin\Models\AdminStatus;
use Modules\Admin\Models\AdminType;
use Modules\User\Models\User;
use Modules\User\Models\UserStatus;
use Tests\TestCase;

class LicenseAgreementTest extends TestCase
{
    use RefreshDatabase;

    private ?string $originalSettingsContent = null;

    protected function setUp(): void
    {
        parent::setUp();

        $path = storage_path('app/settings.json');
        if (file_exists($path)) {
            $content = file_get_contents($path);
            $this->originalSettingsContent = $content !== false ? $content : null;
        }

        $this->writeSettings([
            'license_agreed' => false,
            'license_agreed_at' => null,
            'license_agreed_by' => null,
        ]);
    }

    protected function tearDown(): void
    {
        $path = storage_path('app/settings.json');
        if ($this->originalSettingsContent !== null) {
            file_put_contents($path, $this->originalSettingsContent);
        } elseif (file_exists($path)) {
            unlink($path);
        }

        parent::tearDown();
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function writeSettings(array $overrides): void
    {
        $path = storage_path('app/settings.json');
        if (! is_dir(dirname($path))) {
            mkdir(dirname($path), 0755, true);
        }

        $existing = [];
        if (file_exists($path)) {
            $decoded = json_decode((string) file_get_contents($path), true);
            if (is_array($decoded)) {
                $existing = $decoded;
            }
        }

        unset($existing['lease_agreed'], $existing['lease_agreed_at'], $existing['lease_agreed_by']);

        file_put_contents($path, json_encode(array_merge($existing, $overrides), JSON_PRETTY_PRINT));
    }

    public function test_staff_login_does_not_require_license_agreement_tick(): void
    {
        $response = $this->get('/login');

        $response->assertOk();
        $response->assertSee('data-open-license-modal', false);
        $response->assertSee('id="orytingoLicenseModal"', false);
        $response->assertDontSee('name="agree_license"', false);
        $response->assertDontSee('id="adminLicenseAgree"', false);
    }

    public function test_admin_login_shows_license_checkbox_until_accepted_and_persists_consent(): void
    {
        $before = $this->get('/admin/login');
        $before->assertOk();
        $before->assertSee('name="agree_license"', false);
        $before->assertSee('id="adminLicenseAgree"', false);
        $before->assertSee('Software Scope & License');
        $before->assertSee('පද්ධතිය Lock කිරීම සහ නැවත සක්‍රිය කිරීම');

        $adminStatus = AdminStatus::create(['admin_statas' => 'Active']);
        $adminType = AdminType::create(['admin_type' => 'Super Admin']);
        $admin = Admin::create([
            'first_name' => 'System',
            'last_name' => 'Admin',
            'email' => 'admin-license@example.com',
            'mobile' => '0779990001',
            'username' => 'admin_license_owner',
            'password' => Hash::make('secret123'),
            'is_log' => 0,
            'add_time' => now(),
            'admin_statuses_id' => $adminStatus->id,
            'admin_types_id' => $adminType->id,
        ]);

        $agreeResponse = $this->actingAs($admin, 'admin')
            ->postJson('/about-us/license-agree');

        $agreeResponse->assertOk();
        $agreeResponse->assertJsonPath('data.license_agreed', true);
        $agreeResponse->assertJsonPath('data.license_agreed_by', 'admin_license_owner');

        $this->app['auth']->guard('admin')->logout();

        $after = $this->get('/admin/login');
        $after->assertOk();
        $after->assertDontSee('name="agree_license"', false);
        $after->assertSee('data-license-accepted-banner', false);
        $after->assertSee('Software License Agreement accepted');
    }

    public function test_staff_user_cannot_accept_license_agreement_and_can_view_about_us(): void
    {
        $status = UserStatus::create(['id' => 1, 'user_status' => 'Active']);
        $user = User::create([
            'first_name' => 'Staff',
            'last_name' => 'Member',
            'mobile' => '0772223333',
            'register_at' => now(),
            'username' => 'staff_license_test',
            'password' => Hash::make('password123'),
            'is_login' => 0,
            'user_statuses_id' => $status->id,
        ]);

        $this->actingAs($user, 'web')
            ->postJson('/about-us/license-agree')
            ->assertForbidden();

        $about = $this->actingAs($user, 'web')->get('/about-us');
        $about->assertOk();
        $about->assertSee('id="license-agreement"', false);
        $about->assertDontSee('I Agree to Software License Agreement');
    }
}
