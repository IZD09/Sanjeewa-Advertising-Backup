<?php

namespace Modules\Core\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Core\Models\SystemLicenseControl;
use Modules\Core\Services\LicenseBillingService;

class SystemLicenseControlSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (SystemLicenseControl::query()->exists()) {
            return;
        }

        $billingService = app(LicenseBillingService::class);
        $raw = $billingService->loadRaw();

        SystemLicenseControl::query()->create([
            'is_manually_locked' => false,
            'due_date' => $raw['due_date'] ?? null,
            'grace_days' => $billingService->getGraceDays(),
            'monthly_fee' => 0,
            'lock_title' => 'Application Temporarily Locked',
            'lock_message' => 'Your monthly software license payment is overdue. Please contact Orytingo to reactivate access.',
            'last_paid_at' => $raw['last_paid_at'] ?? null,
            'last_paid_by' => $raw['last_paid_by'] ?? null,
            'last_payment_reference' => $raw['last_payment_reference'] ?? null,
            'used_codes' => is_array($raw['used_codes'] ?? null) ? $raw['used_codes'] : [],
        ]);
    }
}
