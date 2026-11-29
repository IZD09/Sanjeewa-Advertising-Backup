<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Hash;
use Modules\Admin\Database\Seeders\AdminStatusSeeder;
use Modules\Admin\Database\Seeders\AdminTypeSeeder;
use Modules\Admin\Database\Seeders\DefaultAdminSeeder;
use Modules\Admin\Models\Admin;
use Modules\User\Database\Seeders\SystemModuleSeeder;
use Modules\User\Database\Seeders\UserStatusSeeder;
use Modules\User\Models\SystemModule;
use Modules\User\Models\User;
use Modules\User\Models\UserLogin;
use Modules\User\Models\UserStatus;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('migrate');

        $this->seed(UserStatusSeeder::class);
        $this->seed(AdminStatusSeeder::class);
        $this->seed(AdminTypeSeeder::class);
        $this->seed(SystemModuleSeeder::class);
        $this->seed(DefaultAdminSeeder::class);
    }

    public function test_guest_cannot_create_user_via_admin_route(): void
    {
        $response = $this->postJson('/admin/users', [
            'first_name' => 'Guest',
            'last_name' => 'Attempt',
            'mobile' => '0779991122',
            'username' => 'guest_attempt',
            'password' => 'Secret123',
            'user_statuses_id' => 1,
        ]);

        $this->assertTrue(in_array($response->status(), [401, 403, 302], true));
    }

    public function test_authenticated_admin_can_create_user_via_admin_web_route(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $unique = uniqid();
        $response = $this->actingAs($admin, 'admin')->postJson('/admin/users', [
            'first_name' => 'Dilshan',
            'last_name' => 'Silva',
            'mobile' => '077' . rand(1000000, 9999999),
            'username' => 'dilshan_' . $unique,
            'password' => 'SecretPass123',
            'user_statuses_id' => 1,
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'User created successfully.',
            ]);

        $this->assertDatabaseHas('users', [
            'username' => 'dilshan_' . $unique,
            'first_name' => 'Dilshan',
        ]);

        $this->assertDatabaseHas('activities', [
            'user_or_admin' => 2,
        ]);

        $this->assertDatabaseHas('admin_activities', [
            'admins_id' => $admin->id,
        ]);
    }

    public function test_authenticated_admin_can_create_user_via_admin_api_route(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $unique = uniqid();
        $response = $this->actingAs($admin, 'admin')->postJson('/advertising/admin/users', [
            'first_name' => 'Nuwan',
            'last_name' => 'Pradeep',
            'mobile' => '078' . rand(1000000, 9999999),
            'username' => 'nuwan_' . $unique,
            'password' => 'Nuwan123',
            'user_statuses_id' => 1,
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'User created successfully.',
            ]);

        $this->assertDatabaseHas('users', [
            'username' => 'nuwan_' . $unique,
        ]);
    }

    public function test_admin_can_update_user_status(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $inactiveStatus = UserStatus::where('user_status', 'Inactive')->first();

        $user = User::create([
            'first_name' => 'Test',
            'last_name' => 'User',
            'mobile' => '071' . rand(1000000, 9999999),
            'username' => 'test_user_' . uniqid(),
            'password' => Hash::make('password123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $response = $this->actingAs($admin, 'admin')->patchJson("/admin/users/{$user->id}/status", [
            'user_statuses_id' => $inactiveStatus->id,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'user_statuses_id' => $inactiveStatus->id,
        ]);
    }

    public function test_admin_can_sync_user_permissions(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $module = SystemModule::first();

        $user = User::create([
            'first_name' => 'Perm',
            'last_name' => 'User',
            'mobile' => '072' . rand(1000000, 9999999),
            'username' => 'perm_user_' . uniqid(),
            'password' => Hash::make('password123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $response = $this->actingAs($admin, 'admin')->putJson("/admin/users/{$user->id}/permissions/sync", [
            'permissions' => [
                [
                    'system_modules_id' => $module->id,
                    'view' => true,
                    'create' => true,
                    'edit' => false,
                    'delete' => false,
                    'export' => true,
                ],
            ],
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $this->assertDatabaseHas('system_modules_has_users', [
            'users_id' => $user->id,
            'system_modules_id' => $module->id,
            'view' => 1,
            'create' => 1,
            'edit' => 0,
            'delete' => 0,
            'export' => 1,
        ]);
    }

    public function test_admin_can_list_all_users(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $response = $this->actingAs($admin, 'admin')->getJson('/admin/users/all');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    public function test_non_admin_user_cannot_create_user_via_admin_route(): void
    {
        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $staffUser = User::create([
            'first_name' => 'Staff',
            'last_name' => 'Member',
            'mobile' => '076' . rand(1000000, 9999999),
            'username' => 'staff_' . uniqid(),
            'password' => Hash::make('password123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $response = $this->actingAs($staffUser, 'web')->postJson('/admin/users', [
            'first_name' => 'Forbidden',
            'last_name' => 'User',
            'mobile' => '0769998877',
            'username' => 'forbidden_' . uniqid(),
            'password' => 'Secret123',
            'user_statuses_id' => 1,
        ]);

        $response->assertStatus(403);
    }

    public function test_authenticated_admin_can_create_admin_via_admin_web_route(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $unique = uniqid();
        $response = $this->actingAs($admin, 'admin')->postJson('/admin/admins', [
            'first_name' => 'Sanjeewa',
            'last_name' => 'Pushpakumara',
            'username' => 'admin_' . $unique,
            'email' => "admin_{$unique}@sanjeewaadvertising.com",
            'mobile' => '077' . rand(1000000, 9999999),
            'password' => 'AdminPass123',
            'admin_types_id' => 2,
            'admin_statuses_id' => 1,
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Admin created successfully.',
            ]);

        $this->assertDatabaseHas('admins', [
            'username' => 'admin_' . $unique,
            'first_name' => 'Sanjeewa',
        ]);

        $this->assertDatabaseHas('activities', [
            'user_or_admin' => 2,
        ]);

        $this->assertDatabaseHas('admin_activities', [
            'admins_id' => $admin->id,
        ]);
    }

    public function test_non_admin_user_cannot_create_admin_via_admin_route(): void
    {
        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $staffUser = User::create([
            'first_name' => 'Staff',
            'last_name' => 'Member',
            'mobile' => '075' . rand(1000000, 9999999),
            'username' => 'staff_adm_' . uniqid(),
            'password' => Hash::make('password123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $unique = uniqid();
        $response = $this->actingAs($staffUser, 'web')->postJson('/admin/admins', [
            'first_name' => 'Forbidden',
            'last_name' => 'Admin',
            'username' => 'forbid_adm_' . $unique,
            'email' => "forbid_{$unique}@example.com",
            'mobile' => '0759998877',
            'password' => 'Secret123',
            'admin_types_id' => 2,
            'admin_statuses_id' => 1,
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_view_user_profile_with_login_logout_and_activity_details(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);

        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $user = User::create([
            'first_name' => 'Kasun',
            'last_name' => 'Bandara',
            'mobile' => '077' . rand(1000000, 9999999),
            'username' => 'kasun_prof_' . uniqid(),
            'password' => Hash::make('OldPass123'),
            'register_at' => now(),
            'is_login' => 1,
            'user_statuses_id' => $activeStatus->id,
        ]);

        UserLogin::create([
            'user_id' => $user->id,
            'login' => now()->subMinutes(45),
            'logout' => now()->subMinutes(5),
        ]);

        $response = $this->actingAs($admin, 'admin')->getJson("/admin/users/{$user->id}/profile");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'first_name' => 'Kasun',
                    'last_name' => 'Bandara',
                ],
            ])
            ->assertJsonStructure([
                'success',
                'data' => [
                    'id',
                    'username',
                    'full_name',
                    'mobile',
                    'status',
                    'logins',
                    'activities',
                    'modules',
                ],
            ]);

        $this->assertNotEmpty($response->json('data.logins'));
    }

    public function test_admin_can_change_user_password_after_admin_verification(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);
        $admin->update(['password' => Hash::make('AdminVerifyPass123')]);

        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $user = User::create([
            'first_name' => 'Chathura',
            'last_name' => 'Perera',
            'mobile' => '071' . rand(1000000, 9999999),
            'username' => 'chathura_pw_' . uniqid(),
            'password' => Hash::make('OldPassword123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $response = $this->actingAs($admin, 'admin')->putJson("/admin/users/{$user->id}/password", [
            'password' => 'NewUserPass789',
            'password_confirmation' => 'NewUserPass789',
            'admin_username' => $admin->username,
            'admin_password' => 'AdminVerifyPass123',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $this->assertTrue(Hash::check('NewUserPass789', $user->fresh()->password));
    }

    public function test_admin_cannot_change_user_password_with_invalid_admin_credentials(): void
    {
        $admin = Admin::where('username', 'admin')->first();
        $this->assertNotNull($admin);
        $admin->update(['password' => Hash::make('AdminVerifyPass123')]);

        $activeStatus = UserStatus::where('user_status', 'Active')->first();
        $user = User::create([
            'first_name' => 'Nimal',
            'last_name' => 'Jay',
            'mobile' => '072' . rand(1000000, 9999999),
            'username' => 'nimal_pw_' . uniqid(),
            'password' => Hash::make('OriginalPass123'),
            'register_at' => now(),
            'is_login' => 0,
            'user_statuses_id' => $activeStatus->id,
        ]);

        $response = $this->actingAs($admin, 'admin')->putJson("/admin/users/{$user->id}/password", [
            'password' => 'HackedPass999',
            'password_confirmation' => 'HackedPass999',
            'admin_username' => $admin->username,
            'admin_password' => 'WrongAdminPassword!',
        ]);

        $response->assertStatus(401);
        $this->assertTrue(Hash::check('OriginalPass123', $user->fresh()->password));
    }
}
