<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;
use Modules\Admin\Models\Admin;
use Modules\Admin\Models\AdminStatus;
use Modules\Admin\Models\AdminType;
use Modules\Core\Rules\MonetaryAmount;
use Modules\Core\Rules\NotFutureDate;
use Modules\Core\Rules\SafeBankAccount;
use Modules\Core\Rules\SafePersonName;
use Modules\Core\Rules\SafeReferenceCode;
use Modules\Core\Rules\SriLankanMobile;
use Modules\Core\Rules\SriLankanNic;
use Modules\Core\Rules\SriLankanVehicleNumber;
use Modules\Core\Rules\ValidUsername;
use Modules\User\Models\User;
use Modules\User\Models\UserStatus;
use Tests\TestCase;

class CustomValidationRulesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        UserStatus::firstOrCreate(['id' => 1], ['user_status' => 'Active']);
        AdminStatus::firstOrCreate(['id' => 1], ['admin_statas' => 'Active']);
        AdminType::firstOrCreate(['id' => 1], ['admin_type' => 'Super Admin']);
    }

    public function test_sri_lankan_mobile_rule(): void
    {
        $validMobiles = ['0771234567', '071 234 5678', '076-123-4567', '+94771234567', '94701234567'];
        foreach ($validMobiles as $mobile) {
            $this->assertTrue(Validator::make(['mobile' => $mobile], ['mobile' => [new SriLankanMobile()]])->passes(), "Expected {$mobile} to pass");
        }

        $invalidMobiles = ['12345', '0731234567', '0112345678', 'abc1234567', '077123456789'];
        foreach ($invalidMobiles as $mobile) {
            $this->assertTrue(Validator::make(['mobile' => $mobile], ['mobile' => [new SriLankanMobile()]])->fails(), "Expected {$mobile} to fail");
        }

        // Landline allowed when flag is true
        $this->assertTrue(Validator::make(['mobile' => '0112345678'], ['mobile' => [new SriLankanMobile(allowLandline: true)]])->passes());
    }

    public function test_sri_lankan_nic_rule(): void
    {
        foreach (['951234567V', '951234567v', '881234567X', '199512345678', '200156789012'] as $nic) {
            $this->assertTrue(Validator::make(['nic' => $nic], ['nic' => [new SriLankanNic()]])->passes(), "Expected {$nic} to pass");
        }

        foreach (['12345V', '951234567A', '189512345678', '19951234567V'] as $nic) {
            $this->assertTrue(Validator::make(['nic' => $nic], ['nic' => [new SriLankanNic()]])->fails(), "Expected {$nic} to fail");
        }
    }

    public function test_valid_username_rule(): void
    {
        foreach (['kasun', 'kasun_99', 'k.perera', 'admin1'] as $username) {
            $this->assertTrue(Validator::make(['username' => $username], ['username' => [new ValidUsername()]])->passes(), "Expected {$username} to pass");
        }

        foreach (['ab', 'Kasun', 'kasun perera', '.kasun', 'kasun..p', 'kasun@123'] as $username) {
            $this->assertTrue(Validator::make(['username' => $username], ['username' => [new ValidUsername()]])->fails(), "Expected {$username} to fail");
        }
    }

    public function test_sri_lankan_vehicle_number_rule(): void
    {
        foreach (['WP CAB-1234', 'WP-CAB-7788', 'CAB-1234', 'SP CAA 5678', 'AB-1234', '65-1234', '12 SRI 3456'] as $plate) {
            $this->assertTrue(Validator::make(['register' => $plate], ['register' => [new SriLankanVehicleNumber()]])->passes(), "Expected {$plate} to pass");
        }

        foreach (['INVALID', '1234', 'WP 12345', 'ABCD-1234'] as $plate) {
            $this->assertTrue(Validator::make(['register' => $plate], ['register' => [new SriLankanVehicleNumber()]])->fails(), "Expected {$plate} to fail");
        }
    }

    public function test_safe_person_name_rule(): void
    {
        foreach (['Sanjeewa', 'K. A. Perera', "O'Brien", 'Anne-Marie', 'සංජීව පෙරේරා'] as $name) {
            $this->assertTrue(Validator::make(['name' => $name], ['name' => ['required', new SafePersonName()]])->passes(), "Expected {$name} to pass");
        }

        foreach (['Kasun123', '<script>', 'User@Name', '   '] as $name) {
            $this->assertTrue(Validator::make(['name' => $name], ['name' => ['required', new SafePersonName()]])->fails(), "Expected {$name} to fail");
        }
    }

    public function test_monetary_bank_reference_and_not_future_date_rules(): void
    {
        // MonetaryAmount
        foreach ([100, 1500.5, '2500.75', 0.01] as $amount) {
            $this->assertTrue(Validator::make(['amount' => $amount], ['amount' => [new MonetaryAmount()]])->passes());
        }
        foreach ([0, -50, '100.999', 'abc'] as $amount) {
            $this->assertTrue(Validator::make(['amount' => $amount], ['amount' => [new MonetaryAmount()]])->fails());
        }
        $this->assertTrue(Validator::make(['amount' => 0], ['amount' => [new MonetaryAmount(allowZero: true)]])->passes());

        // SafeBankAccount
        foreach (['100234567890', '0012-3456-7890', '800 123 4567'] as $acct) {
            $this->assertTrue(Validator::make(['acct' => $acct], ['acct' => [new SafeBankAccount()]])->passes());
        }
        foreach (['12345', 'ACC-123456', '1234@5678'] as $acct) {
            $this->assertTrue(Validator::make(['acct' => $acct], ['acct' => [new SafeBankAccount()]])->fails());
        }

        // SafeReferenceCode
        foreach (['EXP-2026-001', 'INV/1045', 'PO_9921', '#REF-88'] as $ref) {
            $this->assertTrue(Validator::make(['ref' => $ref], ['ref' => [new SafeReferenceCode()]])->passes());
        }
        foreach (['A', '<script>alert(1)</script>', 'REF@BAD!'] as $ref) {
            $this->assertTrue(Validator::make(['ref' => $ref], ['ref' => [new SafeReferenceCode()]])->fails());
        }

        // NotFutureDate
        $this->assertTrue(Validator::make(['d' => now()->toDateString()], ['d' => [new NotFutureDate()]])->passes());
        $this->assertTrue(Validator::make(['d' => now()->subDays(5)->toDateString()], ['d' => [new NotFutureDate()]])->passes());
        $this->assertTrue(Validator::make(['d' => now()->addDays(2)->toDateString()], ['d' => [new NotFutureDate()]])->fails());
    }

    public function test_mixed_case_usernames_are_lowercased_on_store_and_accepted_on_login(): void
    {
        $admin = Admin::create([
            'first_name' => 'Super',
            'last_name' => 'Admin',
            'username' => 'SuperAdmin',
            'password' => 'adminpass123',
            'email' => 'super@example.com',
            'mobile' => '0719999999',
            'add_time' => now(),
            'admin_statuses_id' => 1,
            'admin_types_id' => 1,
        ]);

        $this->assertSame('superadmin', $admin->username);

        // Creating a staff user with mixed-case username stores lowercase
        $createResponse = $this->actingAs($admin, 'admin')->postJson(route('admin.users.store'), [
            'first_name' => 'Kasun',
            'last_name' => 'Perera',
            'mobile' => '0771234567',
            'username' => 'Kasun.Perera',
            'password' => 'secret123',
            'user_statuses_id' => 1,
        ]);

        $createResponse->assertStatus(201);
        $this->assertDatabaseHas('users', [
            'username' => 'kasun.perera',
        ]);

        // Rejects invalid mobile number
        $badMobileResponse = $this->actingAs($admin, 'admin')->postJson(route('admin.users.store'), [
            'first_name' => 'Nimal',
            'last_name' => 'Silva',
            'mobile' => '12345abc',
            'username' => 'nimal',
            'password' => 'secret123',
            'user_statuses_id' => 1,
        ]);

        $badMobileResponse->assertStatus(422)
            ->assertJsonValidationErrors(['mobile']);

        // Admin can log in typing mixed-case username
        $this->app['auth']->guard('admin')->logout();
        $loginResponse = $this->postJson(route('admin.login.submit'), [
            'username' => 'SUPERADMIN',
            'password' => 'adminpass123',
        ]);

        $loginResponse->assertOk();
    }
}
