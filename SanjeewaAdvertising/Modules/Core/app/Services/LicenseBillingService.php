<?php

namespace Modules\Core\Services;

use Illuminate\Support\Carbon;

class LicenseBillingService
{
    public const DEFAULT_GRACE_DAYS = 14;

    /**
     * Storage file path for server-side license billing state.
     */
    public function getStoragePath(): string
    {
        return storage_path('app/license_billing.json');
    }

    /**
     * Legacy storage path fallback for seamless migration.
     */
    protected function getLegacyStoragePath(): string
    {
        return storage_path('app/lease_billing.json');
    }

    /**
     * Grace period duration in days after due date before locking.
     */
    public function getGraceDays(): int
    {
        $configured = (int) (env('ORYTINGO_LICENSE_GRACE_DAYS') ?: env('ORYTINGO_LEASE_GRACE_DAYS', self::DEFAULT_GRACE_DAYS));

        return $configured > 0 ? $configured : self::DEFAULT_GRACE_DAYS;
    }

    /**
     * Load raw persisted license billing record.
     *
     * @return array<string, mixed>
     */
    public function loadRaw(): array
    {
        foreach ([$this->getStoragePath(), $this->getLegacyStoragePath()] as $path) {
            if (file_exists($path)) {
                $content = file_get_contents($path);
                if ($content !== false) {
                    $decoded = json_decode($content, true);
                    if (is_array($decoded)) {
                        return $decoded;
                    }
                }
            }
        }

        return [
            'due_date' => env('ORYTINGO_LICENSE_DUE_DATE') ?: env('ORYTINGO_LEASE_DUE_DATE') ?: null,
            'last_paid_at' => null,
            'last_paid_by' => null,
            'last_payment_reference' => null,
            'used_codes' => [],
        ];
    }

    /**
     * Persist raw license billing record to storage.
     *
     * @param  array<string, mixed>  $data
     */
    protected function saveRaw(array $data): void
    {
        $path = $this->getStoragePath();
        $dir = dirname($path);

        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT));
    }

    /**
     * Compute complete live license status and countdown metrics.
     *
     * @return array<string, mixed>
     */
    public function getState(?Carbon $now = null): array
    {
        $now = $now ?? now();
        $raw = $this->loadRaw();
        $dueDateRaw = $raw['due_date'] ?? null;
        $graceDays = $this->getGraceDays();

        $base = [
            'status' => 'active',
            'is_overdue' => false,
            'is_locked' => false,
            'urgency' => 'none',
            'due_date' => null,
            'lock_at' => null,
            'grace_days' => $graceDays,
            'remaining_seconds' => 0,
            'remaining_days' => 0,
            'last_paid_at' => $raw['last_paid_at'] ?? null,
            'last_paid_by' => $raw['last_paid_by'] ?? null,
            'last_payment_reference' => $raw['last_payment_reference'] ?? null,
            'support_phone' => (string) env('ORYTINGO_SUPPORT_PHONE', '+94 77 000 0000'),
            'support_email' => (string) env('ORYTINGO_SUPPORT_EMAIL', 'support@orytingo.com'),
        ];

        if (empty($dueDateRaw)) {
            return $base;
        }

        try {
            $dueDate = Carbon::parse((string) $dueDateRaw)->startOfDay();
        } catch (\Throwable) {
            return $base;
        }

        $lockAt = $dueDate->copy()->addDays($graceDays);

        $base['due_date'] = $dueDate->toDateString();
        $base['lock_at'] = $lockAt->toIso8601String();

        if ($now->lt($dueDate)) {
            return $base;
        }

        $base['is_overdue'] = true;

        if ($now->gte($lockAt)) {
            $base['status'] = 'locked';
            $base['is_locked'] = true;
            $base['urgency'] = 'locked';
            $base['remaining_seconds'] = 0;
            $base['remaining_days'] = 0;

            return $base;
        }

        $remainingSeconds = max(0, (int) $now->diffInSeconds($lockAt, false));
        $remainingDays = (int) ceil($remainingSeconds / 86400);

        $base['status'] = 'grace';
        $base['is_locked'] = false;
        $base['remaining_seconds'] = $remainingSeconds;
        $base['remaining_days'] = $remainingDays;
        $base['urgency'] = $remainingDays <= 5 ? 'urgent' : 'warning';

        return $base;
    }

    /**
     * Check whether the application is currently locked due to unpaid license.
     */
    public function isLocked(?Carbon $now = null): bool
    {
        return (bool) $this->getState($now)['is_locked'];
    }

    /**
     * Set or update the monthly license due date (YYYY-MM-DD).
     *
     * @return array<string, mixed>
     */
    public function setDueDate(string $date): array
    {
        $parsed = Carbon::parse($date)->startOfDay();
        $raw = $this->loadRaw();
        $raw['due_date'] = $parsed->toDateString();
        $this->saveRaw($raw);

        return $this->getState();
    }

    /**
     * Record a monthly license payment and extend/reactivate the system.
     * Designed for both CLI/Unlock-Key reactivation and future Payment Gateway webhooks.
     *
     * @return array<string, mixed>
     */
    public function markPaid(?string $nextDueDate = null, string $paidBy = 'orytingo_cli', ?string $reference = null): array
    {
        $raw = $this->loadRaw();
        $nextDue = $nextDueDate
            ? Carbon::parse($nextDueDate)->startOfDay()
            : now()->addMonth()->startOfDay();

        $raw['due_date'] = $nextDue->toDateString();
        $raw['last_paid_at'] = now()->toIso8601String();
        $raw['last_paid_by'] = $paidBy;
        $raw['last_payment_reference'] = $reference;

        $this->saveRaw($raw);

        return $this->getState();
    }

    /**
     * Generate a deterministic monthly one-time unlock code for the active due cycle.
     */
    public function generateMonthlyUnlockCode(?string $forDueDate = null): string
    {
        $dueKey = $forDueDate ?: ($this->loadRaw()['due_date'] ?? now()->format('Y-m'));
        $secret = (string) (env('ORYTINGO_LICENSE_UNLOCK_KEY') ?: env('ORYTINGO_LEASE_UNLOCK_KEY') ?: config('app.key') ?: 'orytingo-license-secret');
        $hash = strtoupper(hash_hmac('sha256', 'orytingo-license-unlock:'.$dueKey, $secret));

        return 'ORY-'.substr($hash, 0, 4).'-'.substr($hash, 4, 4);
    }

    /**
     * Verify a Master Unlock Key or monthly One-Time Unlock Code and reactivate the system.
     */
    public function verifyAndUnlock(string $submittedKey, ?string $nextDueDate = null): bool
    {
        $submitted = trim($submittedKey);
        if ($submitted === '') {
            return false;
        }

        $raw = $this->loadRaw();
        $masterKey = trim((string) (env('ORYTINGO_LICENSE_UNLOCK_KEY') ?: env('ORYTINGO_LEASE_UNLOCK_KEY', '')));

        if ($masterKey !== '' && hash_equals($masterKey, $submitted)) {
            $this->markPaid($nextDueDate, 'master_unlock_key', 'browser_reactivation');

            return true;
        }

        $expectedMonthlyCode = $this->generateMonthlyUnlockCode($raw['due_date'] ?? null);
        $usedCodes = is_array($raw['used_codes'] ?? null) ? $raw['used_codes'] : [];

        if (hash_equals($expectedMonthlyCode, strtoupper($submitted)) && ! in_array($expectedMonthlyCode, $usedCodes, true)) {
            $usedCodes[] = $expectedMonthlyCode;
            $raw['used_codes'] = array_slice($usedCodes, -24);
            $this->saveRaw($raw);

            $this->markPaid($nextDueDate, 'monthly_unlock_code', $expectedMonthlyCode);

            return true;
        }

        return false;
    }
}
