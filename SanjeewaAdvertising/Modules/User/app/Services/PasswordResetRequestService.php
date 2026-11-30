<?php

namespace Modules\User\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Modules\Core\Services\NotificationService;
use Modules\User\Models\PasswordResetRequest;
use Modules\User\Models\User;

class PasswordResetRequestService
{
    public function __construct(
        protected NotificationService $notificationService
    ) {
    }

    /**
     * Normalize mobile number to digits for reliable matching (e.g. 077 123 4567 -> 0771234567).
     */
    public function normalizeMobile(string $mobile): string
    {
        $digits = preg_replace('/\D+/', '', trim($mobile)) ?? '';

        if (str_starts_with($digits, '94') && strlen($digits) === 11) {
            return '0' . substr($digits, 2);
        }

        return $digits;
    }

    /**
     * Normalize 6-digit reset code (strips spaces and hyphens).
     */
    public function normalizeCode(string $code): string
    {
        return preg_replace('/\D+/', '', trim($code)) ?? '';
    }

    /**
     * Create a pending password reset request after verifying username + registered mobile.
     *
     * @throws ValidationException
     */
    public function createRequest(string $username, string $mobile, ?string $ipAddress = null): PasswordResetRequest
    {
        $cleanUsername = strtolower(trim($username));
        $normalizedInputMobile = $this->normalizeMobile($mobile);

        $user = User::query()->whereRaw('LOWER(username) = ?', [$cleanUsername])->first();

        if (! $user || $this->normalizeMobile((string) $user->mobile) !== $normalizedInputMobile) {
            throw ValidationException::withMessages([
                'username' => ['Username and registered mobile number do not match our records.'],
            ]);
        }

        if ((int) $user->user_statuses_id !== 1) {
            throw ValidationException::withMessages([
                'username' => ['This account is currently inactive. Please contact your administrator.'],
            ]);
        }

        // Expire any stale approved requests first
        $this->expireStaleApprovedRequests();

        // Reuse existing pending request if one was already submitted recently
        $existingPending = PasswordResetRequest::query()
            ->where('user_id', $user->id)
            ->where('status', PasswordResetRequest::STATUS_PENDING)
            ->latest('id')
            ->first();

        if ($existingPending) {
            $existingPending->touch();

            return $existingPending;
        }

        $resetRequest = PasswordResetRequest::create([
            'user_id' => $user->id,
            'username' => $user->username,
            'mobile' => $user->mobile,
            'status' => PasswordResetRequest::STATUS_PENDING,
            'request_ip' => $ipAddress,
        ]);

        $fullName = trim(($user->first_name ?? '') . ' ' . ($user->last_name ?? '')) ?: $user->username;

        $this->notificationService->notifyAdmins(
            title: 'Password Reset Request',
            message: "{$fullName} (@{$user->username}) requested a one-time password reset code.",
            actionUrl: '/admin/user-control?tab=password-resets',
            type: 'warning',
            icon: 'fa-solid fa-key',
            metadata: [
                'reset_request_id' => $resetRequest->id,
                'user_id' => $user->id,
                'username' => $user->username,
            ]
        );

        return $resetRequest;
    }

    /**
     * Approve a pending/expired request and generate a one-time 6-digit reset code.
     *
     * @return array{request: PasswordResetRequest, plain_code: string, formatted_code: string}
     *
     * @throws ValidationException
     */
    public function approveRequest(
        int $requestId,
        ?int $adminId = null,
        ?string $adminName = null
    ): array {
        $this->expireStaleApprovedRequests();

        $resetRequest = PasswordResetRequest::with('user')->find($requestId);

        if (! $resetRequest) {
            throw ValidationException::withMessages([
                'request' => ['Password reset request not found.'],
            ]);
        }

        if ($resetRequest->status === PasswordResetRequest::STATUS_COMPLETED) {
            throw ValidationException::withMessages([
                'request' => ['This password reset request has already been completed.'],
            ]);
        }

        if ($resetRequest->status === PasswordResetRequest::STATUS_REJECTED) {
            throw ValidationException::withMessages([
                'request' => ['This password reset request was already rejected.'],
            ]);
        }

        $plainCode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $formattedCode = substr($plainCode, 0, 3) . '-' . substr($plainCode, 3, 3);

        // Invalidate any other active approved requests for the same user
        PasswordResetRequest::query()
            ->where('user_id', $resetRequest->user_id)
            ->where('id', '!=', $resetRequest->id)
            ->whereIn('status', [PasswordResetRequest::STATUS_PENDING, PasswordResetRequest::STATUS_APPROVED])
            ->update([
                'status' => PasswordResetRequest::STATUS_EXPIRED,
            ]);

        $resetRequest->forceFill([
            'status' => PasswordResetRequest::STATUS_APPROVED,
            'code_hash' => Hash::make($plainCode),
            'attempts' => 0,
            'approved_by_admin_id' => $adminId,
            'approved_by_name' => $adminName ?: 'admin',
            'approved_at' => now(),
            'expires_at' => now()->addMinutes(PasswordResetRequest::CODE_TTL_MINUTES),
            'rejection_reason' => null,
        ])->save();

        return [
            'request' => $resetRequest->fresh('user'),
            'plain_code' => $plainCode,
            'formatted_code' => $formattedCode,
        ];
    }

    /**
     * Reject a pending or approved password reset request.
     *
     * @throws ValidationException
     */
    public function rejectRequest(
        int $requestId,
        ?string $reason = null,
        ?int $adminId = null,
        ?string $adminName = null
    ): PasswordResetRequest {
        $resetRequest = PasswordResetRequest::with('user')->find($requestId);

        if (! $resetRequest) {
            throw ValidationException::withMessages([
                'request' => ['Password reset request not found.'],
            ]);
        }

        if ($resetRequest->status === PasswordResetRequest::STATUS_COMPLETED) {
            throw ValidationException::withMessages([
                'request' => ['Completed requests cannot be rejected.'],
            ]);
        }

        $resetRequest->forceFill([
            'status' => PasswordResetRequest::STATUS_REJECTED,
            'code_hash' => null,
            'approved_by_admin_id' => $adminId,
            'approved_by_name' => $adminName ?: 'admin',
            'rejection_reason' => $reason ? trim($reason) : 'Rejected by administrator',
        ])->save();

        return $resetRequest->fresh('user');
    }

    /**
     * Complete password reset using username + admin-issued 6-digit code + new password.
     *
     * @throws ValidationException
     */
    public function completeReset(string $username, string $code, string $newPassword): User
    {
        $this->expireStaleApprovedRequests();

        $cleanUsername = strtolower(trim($username));
        $normalizedCode = $this->normalizeCode($code);

        if (strlen($normalizedCode) !== 6) {
            throw ValidationException::withMessages([
                'code' => ['Please enter the valid 6-digit reset code provided by your administrator.'],
            ]);
        }

        $resetRequest = PasswordResetRequest::with('user')
            ->whereRaw('LOWER(username) = ?', [$cleanUsername])
            ->where('status', PasswordResetRequest::STATUS_APPROVED)
            ->latest('approved_at')
            ->first();

        if (! $resetRequest || ! $resetRequest->user) {
            throw ValidationException::withMessages([
                'code' => ['No active approved reset code was found for this username. Please request a new code from your administrator.'],
            ]);
        }

        if ($resetRequest->isExpired()) {
            $resetRequest->update(['status' => PasswordResetRequest::STATUS_EXPIRED, 'code_hash' => null]);

            throw ValidationException::withMessages([
                'code' => ['This reset code has expired. Please ask your administrator for a new code.'],
            ]);
        }

        if ($resetRequest->attempts >= PasswordResetRequest::MAX_ATTEMPTS) {
            $resetRequest->update(['status' => PasswordResetRequest::STATUS_EXPIRED, 'code_hash' => null]);

            throw ValidationException::withMessages([
                'code' => ['Too many invalid attempts. This reset code has been invalidated.'],
            ]);
        }

        if (! $resetRequest->code_hash || ! Hash::check($normalizedCode, $resetRequest->code_hash)) {
            $attempts = $resetRequest->attempts + 1;
            $updates = ['attempts' => $attempts];
            if ($attempts >= PasswordResetRequest::MAX_ATTEMPTS) {
                $updates['status'] = PasswordResetRequest::STATUS_EXPIRED;
                $updates['code_hash'] = null;
            }
            $resetRequest->update($updates);

            $remaining = max(0, PasswordResetRequest::MAX_ATTEMPTS - $attempts);
            $msg = $remaining > 0
                ? "Invalid reset code. {$remaining} attempt(s) remaining."
                : 'Too many invalid attempts. This reset code has been invalidated.';

            throw ValidationException::withMessages([
                'code' => [$msg],
            ]);
        }

        $user = $resetRequest->user;
        $user->password = $newPassword;
        $user->save();

        $resetRequest->forceFill([
            'status' => PasswordResetRequest::STATUS_COMPLETED,
            'code_hash' => null,
            'completed_at' => now(),
        ])->save();

        $fullName = trim(($user->first_name ?? '') . ' ' . ($user->last_name ?? '')) ?: $user->username;
        $this->notificationService->notifyAdmins(
            title: 'Password Reset Completed',
            message: "{$fullName} (@{$user->username}) successfully reset their password using the one-time code.",
            actionUrl: '/admin/user-control?tab=password-resets',
            type: 'success',
            icon: 'fa-solid fa-shield-check',
            metadata: [
                'reset_request_id' => $resetRequest->id,
                'user_id' => $user->id,
                'username' => $user->username,
            ]
        );

        return $user;
    }

    /**
     * Mark any approved requests whose expiry has passed as expired.
     */
    public function expireStaleApprovedRequests(): void
    {
        PasswordResetRequest::query()
            ->where('status', PasswordResetRequest::STATUS_APPROVED)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->update([
                'status' => PasswordResetRequest::STATUS_EXPIRED,
                'code_hash' => null,
            ]);
    }

    /**
     * List recent password reset requests for Admin User Control.
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function listRequests(int $limit = 30): Collection
    {
        $this->expireStaleApprovedRequests();

        return PasswordResetRequest::with('user')
            ->orderByRaw("CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 WHEN 'completed' THEN 2 WHEN 'rejected' THEN 3 ELSE 4 END")
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->map(function (PasswordResetRequest $req): array {
                $user = $req->user;
                $fullName = $user
                    ? trim(($user->first_name ?? '') . ' ' . ($user->last_name ?? ''))
                    : $req->username;

                return [
                    'id' => $req->id,
                    'user_id' => $req->user_id,
                    'full_name' => $fullName ?: $req->username,
                    'username' => $req->username,
                    'mobile' => $req->mobile,
                    'status' => $req->status,
                    'attempts' => $req->attempts,
                    'max_attempts' => PasswordResetRequest::MAX_ATTEMPTS,
                    'approved_by_name' => $req->approved_by_name,
                    'rejection_reason' => $req->rejection_reason,
                    'request_ip' => $req->request_ip,
                    'created_at' => $req->created_at?->toIso8601String(),
                    'created_at_human' => $req->created_at?->diffForHumans(),
                    'approved_at' => $req->approved_at?->toIso8601String(),
                    'expires_at' => $req->expires_at?->toIso8601String(),
                    'completed_at' => $req->completed_at?->toIso8601String(),
                ];
            });
    }
}
