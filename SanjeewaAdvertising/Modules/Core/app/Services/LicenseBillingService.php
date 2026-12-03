<?php

namespace Modules\Core\Services;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;
use Modules\Core\Models\SystemLicenseControl;

class LicenseBillingService
{
    public const DEFAULT_GRACE_DAYS = 14;

    /**
     * Storage file path for legacy file-based license billing state.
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
     * Check whether the system_license_controls table is available.
     */
    protected function hasControlTable(): bool
    {
        try {
            return Schema::hasTable('system_license_controls');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Compute HMAC tamper signature for critical license control fields.
     *
     * @param  array<string, mixed>  $data
     */
    public function computeSignature(array $data): string
    {
        $secret = (string) (env('ORYTINGO_LICENSE_UNLOCK_KEY') ?: config('app.key') ?: 'orytingo-license-secret');
        $canonical = implode('|', [
            (int) ((bool) ($data['is_manually_locked'] ?? false)),
            (string) ($data['due_date'] ?? ''),
            (int) ($data['grace_days'] ?? self::DEFAULT_GRACE_DAYS),
            (string) ($data['last_paid_at'] ?? ''),
        ]);

        return hash_hmac('sha256', $canonical, $secret);
    }

    /**
     * Load raw persisted license billing record from DB (with JSON file fallback).
     *
     * @return array<string, mixed>
     */
    public function loadRaw(): array
    {
        if ($this->hasControlTable()) {
            $record = SystemLicenseControl::current();
            if ($record) {
                return [
                    'is_manually_locked' => (bool) $record->is_manually_locked,
                    'due_date' => $record->due_date?->toDateString(),
                    'grace_days' => (int) ($record->grace_days ?: $this->getGraceDays()),
                    'monthly_fee' => (float) $record->monthly_fee,
                    'lock_title' => $record->lock_title,
                    'lock_message' => $record->lock_message,
                    'last_paid_at' => $record->last_paid_at?->toIso8601String(),
                    'last_paid_by' => $record->last_paid_by,
                    'last_payment_reference' => $record->last_payment_reference,
                    'used_codes' => is_array($record->used_codes) ? $record->used_codes : [],
                    'tamper_signature' => $record->tamper_signature,
                ];
            }
        }

        foreach ([$this->getStoragePath(), $this->getLegacyStoragePath()] as $path) {
            if (file_exists($path)) {
                $content = file_get_contents($path);
                if ($content !== false) {
                    $decoded = json_decode($content, true);
                    if (is_array($decoded)) {
                        return array_merge([
                            'is_manually_locked' => false,
                            'grace_days' => $this->getGraceDays(),
                            'monthly_fee' => 0.0,
                            'lock_title' => null,
                            'lock_message' => null,
                            'used_codes' => [],
                        ], $decoded);
                    }
                }
            }
        }

        return [
            'is_manually_locked' => false,
            'due_date' => env('ORYTINGO_LICENSE_DUE_DATE') ?: env('ORYTINGO_LEASE_DUE_DATE') ?: null,
            'grace_days' => $this->getGraceDays(),
            'monthly_fee' => 0.0,
            'lock_title' => null,
            'lock_message' => null,
            'last_paid_at' => null,
            'last_paid_by' => null,
            'last_payment_reference' => null,
            'used_codes' => [],
        ];
    }

    /**
     * Persist raw license billing record to DB (or JSON fallback if table unavailable).
     *
     * @param  array<string, mixed>  $data
     */
    protected function saveRaw(array $data): void
    {
        $signature = $this->computeSignature($data);

        if ($this->hasControlTable()) {
            $record = SystemLicenseControl::current() ?? new SystemLicenseControl;
            $record->fill([
                'is_manually_locked' => (bool) ($data['is_manually_locked'] ?? false),
                'due_date' => ! empty($data['due_date']) ? Carbon::parse((string) $data['due_date'])->toDateString() : null,
                'grace_days' => max(1, (int) ($data['grace_days'] ?? $this->getGraceDays())),
                'monthly_fee' => (float) ($data['monthly_fee'] ?? 0),
                'lock_title' => $data['lock_title'] ?? null,
                'lock_message' => $data['lock_message'] ?? null,
                'last_paid_at' => ! empty($data['last_paid_at']) ? Carbon::parse((string) $data['last_paid_at']) : null,
                'last_paid_by' => $data['last_paid_by'] ?? null,
                'last_payment_reference' => $data['last_payment_reference'] ?? null,
                'used_codes' => is_array($data['used_codes'] ?? null) ? $data['used_codes'] : [],
                'tamper_signature' => $signature,
            ]);
            $record->save();

            return;
        }

        $path = $this->getStoragePath();
        $dir = dirname($path);

        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $data['tamper_signature'] = $signature;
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
        $graceDays = max(1, (int) ($raw['grace_days'] ?? $this->getGraceDays()));
        $isManuallyLocked = (bool) ($raw['is_manually_locked'] ?? false);

        $base = [
            'status' => 'active',
            'is_overdue' => false,
            'is_locked' => false,
            'is_manually_locked' => $isManuallyLocked,
            'urgency' => 'none',
            'due_date' => null,
            'lock_at' => null,
            'grace_days' => $graceDays,
            'monthly_fee' => (float) ($raw['monthly_fee'] ?? 0),
            'lock_title' => $raw['lock_title'] ?? null,
            'lock_message' => $raw['lock_message'] ?? null,
            'remaining_seconds' => 0,
            'remaining_days' => 0,
            'last_paid_at' => $raw['last_paid_at'] ?? null,
            'last_paid_by' => $raw['last_paid_by'] ?? null,
            'last_payment_reference' => $raw['last_payment_reference'] ?? null,
            'support_phone' => (string) env('ORYTINGO_SUPPORT_PHONE', '+94 77 000 0000'),
            'support_email' => (string) env('ORYTINGO_SUPPORT_EMAIL', 'support@orytingo.com'),
        ];

        if (! empty($dueDateRaw)) {
            try {
                $dueDate = Carbon::parse((string) $dueDateRaw)->startOfDay();
                $lockAt = $dueDate->copy()->addDays($graceDays);
                $base['due_date'] = $dueDate->toDateString();
                $base['lock_at'] = $lockAt->toIso8601String();
            } catch (\Throwable) {
                $dueDate = null;
                $lockAt = null;
            }
        } else {
            $dueDate = null;
            $lockAt = null;
        }

        if ($isManuallyLocked) {
            $base['status'] = 'locked';
            $base['is_locked'] = true;
            $base['urgency'] = 'locked';

            return $base;
        }

        if (! $dueDate || ! $lockAt || $now->lt($dueDate)) {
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
     * Check whether the application is currently locked due to unpaid license or manual lock.
     */
    public function isLocked(?Carbon $now = null): bool
    {
        return (bool) $this->getState($now)['is_locked'];
    }

    /**
     * Manually lock or unlock the application from the Main Controller panel.
     *
     * @return array<string, mixed>
     */
    public function setManualLock(bool $locked, ?string $lockTitle = null, ?string $lockMessage = null): array
    {
        $raw = $this->loadRaw();
        $raw['is_manually_locked'] = $locked;

        if ($lockTitle !== null) {
            $raw['lock_title'] = trim($lockTitle) !== '' ? trim($lockTitle) : null;
        }

        if ($lockMessage !== null) {
            $raw['lock_message'] = trim($lockMessage) !== '' ? trim($lockMessage) : null;
        }

        $this->saveRaw($raw);

        return $this->getState();
    }

    /**
     * Update billing configuration (due date, grace days, monthly fee, lock messages).
     *
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    public function updateBillingConfig(array $attributes): array
    {
        $raw = $this->loadRaw();

        if (array_key_exists('due_date', $attributes)) {
            $raw['due_date'] = ! empty($attributes['due_date'])
                ? Carbon::parse((string) $attributes['due_date'])->startOfDay()->toDateString()
                : null;
        }

        if (array_key_exists('grace_days', $attributes) && $attributes['grace_days'] !== null) {
            $raw['grace_days'] = max(1, min(60, (int) $attributes['grace_days']));
        }

        if (array_key_exists('monthly_fee', $attributes) && $attributes['monthly_fee'] !== null) {
            $raw['monthly_fee'] = max(0, (float) $attributes['monthly_fee']);
        }

        if (array_key_exists('lock_title', $attributes)) {
            $val = trim((string) ($attributes['lock_title'] ?? ''));
            $raw['lock_title'] = $val !== '' ? $val : null;
        }

        if (array_key_exists('lock_message', $attributes)) {
            $val = trim((string) ($attributes['lock_message'] ?? ''));
            $raw['lock_message'] = $val !== '' ? $val : null;
        }

        $this->saveRaw($raw);

        return $this->getState();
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
     *
     * @return array<string, mixed>
     */
    public function markPaid(?string $nextDueDate = null, string $paidBy = 'orytingo_cli', ?string $reference = null): array
    {
        $raw = $this->loadRaw();
        $nextDue = $nextDueDate
            ? Carbon::parse($nextDueDate)->startOfDay()
            : now()->addMonth()->startOfDay();

        $raw['is_manually_locked'] = false;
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
