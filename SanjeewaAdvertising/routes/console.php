<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Modules\Core\Services\LeaseBillingService;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('lease:status', function (LeaseBillingService $service) {
    $state = $service->getState();
    $this->info('Status: ' . strtoupper((string) $state['status']));
    $this->line('Due Date: ' . ($state['due_date'] ?? 'Not configured'));
    $this->line('Lock At: ' . ($state['lock_at'] ?? 'N/A'));
    $this->line('Remaining Days: ' . $state['remaining_days']);
    $this->line('Last Paid At: ' . ($state['last_paid_at'] ?? 'Never'));
    $this->line('Last Paid By: ' . ($state['last_paid_by'] ?? 'N/A'));
})->purpose('Show Orytingo software lease billing and 14-day grace status');

Artisan::command('lease:set-due {date : Due date in YYYY-MM-DD format}', function (string $date, LeaseBillingService $service) {
    $state = $service->setDueDate($date);
    $this->info('Lease due date updated to ' . $state['due_date'] . ' (status: ' . strtoupper((string) $state['status']) . ')');
})->purpose('Set the Orytingo monthly software lease due date');

Artisan::command('lease:mark-paid {--next= : Next due date in YYYY-MM-DD format (defaults to +1 month)}', function (LeaseBillingService $service) {
    $next = $this->option('next');
    $state = $service->markPaid(is_string($next) && $next !== '' ? $next : null, 'orytingo_cli');
    $this->info('Lease marked as PAID. System active until next due date: ' . $state['due_date']);
})->purpose('Mark monthly software lease as paid and reactivate system');

Artisan::command('lease:unlock-code', function (LeaseBillingService $service) {
    $state = $service->getState();
    $code = $service->generateMonthlyUnlockCode($state['due_date'] ?? null);
    $this->info('Monthly One-Time Unlock Code: ' . $code);
    $this->line('Valid for current due cycle: ' . ($state['due_date'] ?? now()->format('Y-m')));
})->purpose('Generate the monthly one-time Orytingo unlock code');
