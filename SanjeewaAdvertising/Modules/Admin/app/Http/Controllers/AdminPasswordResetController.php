<?php

namespace Modules\Admin\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\Core\Http\Controllers\BaseApiController;
use Modules\User\Models\PasswordResetRequest;
use Modules\User\Services\PasswordResetRequestService;

class AdminPasswordResetController extends BaseApiController
{
    public function __construct(
        protected PasswordResetRequestService $resetService
    ) {
    }

    /**
     * Ensure the current authenticated actor is an administrator.
     */
    protected function isAdminActor(): bool
    {
        if (Auth::guard('admin')->check()) {
            return true;
        }

        $webUser = Auth::guard('web')->user();

        return $webUser !== null && ($webUser->username ?? null) === 'admin';
    }

    /**
     * List recent password reset requests and pending count.
     */
    public function index(): JsonResponse
    {
        if (! $this->isAdminActor()) {
            return $this->error('Only administrators can manage password reset requests.', 403);
        }

        $requests = $this->resetService->listRequests();
        $pendingCount = $requests->where('status', PasswordResetRequest::STATUS_PENDING)->count();
        $approvedCount = $requests->where('status', PasswordResetRequest::STATUS_APPROVED)->count();

        return $this->success([
            'requests' => $requests->values(),
            'pending_count' => $pendingCount,
            'approved_count' => $approvedCount,
            'code_ttl_minutes' => PasswordResetRequest::CODE_TTL_MINUTES,
        ], 'Password reset requests retrieved successfully.');
    }

    /**
     * Approve a request and generate a one-time 6-digit reset code.
     */
    public function approve(int $id): JsonResponse
    {
        if (! $this->isAdminActor()) {
            return $this->error('Only administrators can approve password reset requests.', 403);
        }

        $admin = Auth::guard('admin')->user();
        $adminId = $admin ? (int) $admin->getAuthIdentifier() : null;
        $adminName = $admin?->username ?? Auth::guard('web')->user()?->username ?? 'admin';

        $result = $this->resetService->approveRequest($id, $adminId, $adminName);
        $resetRequest = $result['request'];

        return $this->success([
            'id' => $resetRequest->id,
            'username' => $resetRequest->username,
            'mobile' => $resetRequest->mobile,
            'status' => $resetRequest->status,
            'code' => $result['plain_code'],
            'formatted_code' => $result['formatted_code'],
            'expires_at' => $resetRequest->expires_at?->toIso8601String(),
            'ttl_minutes' => PasswordResetRequest::CODE_TTL_MINUTES,
        ], 'One-time reset code generated. Share this code securely with the user.');
    }

    /**
     * Reject a pending or approved password reset request.
     */
    public function reject(Request $request, int $id): JsonResponse
    {
        if (! $this->isAdminActor()) {
            return $this->error('Only administrators can reject password reset requests.', 403);
        }

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $admin = Auth::guard('admin')->user();
        $adminId = $admin ? (int) $admin->getAuthIdentifier() : null;
        $adminName = $admin?->username ?? Auth::guard('web')->user()?->username ?? 'admin';

        $resetRequest = $this->resetService->rejectRequest(
            requestId: $id,
            reason: $validated['reason'] ?? null,
            adminId: $adminId,
            adminName: $adminName
        );

        return $this->success([
            'id' => $resetRequest->id,
            'status' => $resetRequest->status,
            'rejection_reason' => $resetRequest->rejection_reason,
        ], 'Password reset request rejected.');
    }
}
