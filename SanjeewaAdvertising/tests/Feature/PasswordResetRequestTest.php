<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Modules\Admin\Models\Admin;
use Modules\Admin\Models\AdminStatus;
use Modules\Admin\Models\AdminType;
use Modules\User\Models\PasswordResetRequest;
use Modules\User\Models\User;
use Modules\User\Models\UserStatus;
use Tests\TestCase;

class PasswordResetRequestTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        UserStatus::firstOrCreate(['id' => 1], ['user_status' => 'Active']);
        AdminStatus::firstOrCreate(['id' => 1], ['admin_statas' => 'Active']);
        AdminType::firstOrCreate(['id' => 1], ['admin_type' => 'Super Admin']);
    }

    protected function createStaffUser(string $username = 'kasun', string $mobile = '0771234567'): User
    {
        return User::create([
            'first_name' => 'Kasun',
            'last_name' => 'Perera',
            'mobile' => $mobile,
            'register_at' => now(),
            'username' => $username,
            'password' => 'oldpass123',
            'is_login' => false,
            'user_statuses_id' => 1,
        ]);
    }

    protected function createAdminUser(string $username = 'superadmin'): Admin
    {
        return Admin::create([
            'first_name' => 'Super',
            'last_name' => 'Admin',
            'username' => $username,
            'password' => 'adminpass123',
            'email' => $username . '@example.com',
            'mobile' => '0719999999',
            'add_time' => now(),
            'admin_statuses_id' => 1,
            'admin_types_id' => 1,
        ]);
    }

    public function test_login_page_renders_forgot_password_modal_and_trigger(): void
    {
        $response = $this->get('/login');

        $response->assertOk();
        $response->assertSee('data-open-forgot-modal', false);
        $response->assertSee('id="oryForgotPasswordModal"', false);
    }

    public function test_end_to_end_admin_approved_one_time_code_password_reset(): void
    {
        $user = $this->createStaffUser('kasun', '0771234567');
        $admin = $this->createAdminUser();

        // 1. Staff submits reset request
        $requestResponse = $this->postJson(route('user.password-reset.request'), [
            'username' => 'kasun',
            'mobile' => '077 123 4567',
        ]);

        $requestResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', PasswordResetRequest::STATUS_PENDING);

        $requestId = $requestResponse->json('data.request_id');
        $this->assertDatabaseHas('password_reset_requests', [
            'id' => $requestId,
            'user_id' => $user->id,
            'status' => PasswordResetRequest::STATUS_PENDING,
        ]);
        $this->assertGreaterThanOrEqual(1, $admin->notifications()->count());

        // 2. Admin lists & approves the request to generate a 6-digit code
        $listResponse = $this->actingAs($admin, 'admin')
            ->getJson(route('admin.password-resets.index'));

        $listResponse->assertOk()
            ->assertJsonPath('data.pending_count', 1);

        $approveResponse = $this->actingAs($admin, 'admin')
            ->postJson(route('admin.password-resets.approve', ['id' => $requestId]));

        $approveResponse->assertOk()
            ->assertJsonPath('data.status', PasswordResetRequest::STATUS_APPROVED);

        $formattedCode = $approveResponse->json('data.formatted_code');
        $this->assertMatchesRegularExpression('/^\d{3}-\d{3}$/', $formattedCode);

        // Ensure raw code is never stored in plain text
        $stored = PasswordResetRequest::find($requestId);
        $this->assertNotSame(str_replace('-', '', $formattedCode), $stored->code_hash);

        // 3. Staff completes reset using the formatted 6-digit code
        $this->app['auth']->guard('admin')->logout();

        $completeResponse = $this->postJson(route('user.password-reset.complete'), [
            'username' => 'kasun',
            'code' => $formattedCode,
            'password' => 'NewSecret#2026',
            'password_confirmation' => 'NewSecret#2026',
        ]);

        $completeResponse->assertOk()
            ->assertJsonPath('success', true);

        $user->refresh();
        $this->assertTrue(Hash::check('NewSecret#2026', $user->password));
        $this->assertDatabaseHas('password_reset_requests', [
            'id' => $requestId,
            'status' => PasswordResetRequest::STATUS_COMPLETED,
        ]);

        // 4. Reusing the same code must fail (single-use)
        $reuseResponse = $this->postJson(route('user.password-reset.complete'), [
            'username' => 'kasun',
            'code' => $formattedCode,
            'password' => 'AnotherPass99',
            'password_confirmation' => 'AnotherPass99',
        ]);

        $reuseResponse->assertStatus(422);
    }

    public function test_mismatched_mobile_and_invalid_code_attempts_are_rejected(): void
    {
        $user = $this->createStaffUser('nimal', '0775554444');
        $admin = $this->createAdminUser('admin2');

        // Wrong mobile
        $this->postJson(route('user.password-reset.request'), [
            'username' => 'nimal',
            'mobile' => '0770000000',
        ])->assertStatus(422);

        // Valid request + approve
        $reqId = $this->postJson(route('user.password-reset.request'), [
            'username' => 'nimal',
            'mobile' => '0775554444',
        ])->json('data.request_id');

        $plainCode = $this->actingAs($admin, 'admin')
            ->postJson(route('admin.password-resets.approve', ['id' => $reqId]))
            ->json('data.code');

        $this->app['auth']->guard('admin')->logout();

        // Pick a guaranteed-wrong code
        $wrongCode = $plainCode === '111111' ? '222222' : '111111';

        for ($i = 0; $i < PasswordResetRequest::MAX_ATTEMPTS; $i++) {
            $this->postJson(route('user.password-reset.complete'), [
                'username' => 'nimal',
                'code' => $wrongCode,
                'password' => 'NewPass123',
                'password_confirmation' => 'NewPass123',
            ])->assertStatus(422);
        }

        // After MAX_ATTEMPTS, even the real code is invalidated
        $this->assertDatabaseHas('password_reset_requests', [
            'id' => $reqId,
            'status' => PasswordResetRequest::STATUS_EXPIRED,
        ]);
    }

    public function test_non_admin_cannot_manage_reset_requests_and_admin_can_reject(): void
    {
        $user = $this->createStaffUser('sunil', '0778887777');
        $admin = $this->createAdminUser('admin3');

        $reqId = $this->postJson(route('user.password-reset.request'), [
            'username' => 'sunil',
            'mobile' => '0778887777',
        ])->json('data.request_id');

        // Staff user forbidden
        $this->actingAs($user, 'web')
            ->getJson(route('admin.password-resets.index'))
            ->assertStatus(403);

        $this->app['auth']->guard('web')->logout();

        // Admin rejects
        $this->actingAs($admin, 'admin')
            ->postJson(route('admin.password-resets.reject', ['id' => $reqId]), [
                'reason' => 'Unverified request',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', PasswordResetRequest::STATUS_REJECTED);
    }
}
