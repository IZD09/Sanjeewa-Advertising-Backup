<?php

namespace Modules\User\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Modules\Core\Http\Controllers\BaseApiController;
use Modules\User\Http\Requests\CompletePasswordResetRequest;
use Modules\User\Http\Requests\StorePasswordResetRequest;
use Modules\User\Models\PasswordResetRequest;
use Modules\User\Services\PasswordResetRequestService;

class PasswordResetController extends BaseApiController
{
    public function __construct(
        protected PasswordResetRequestService $resetService
    ) {
    }

    /**
     * Submit a staff password reset request for administrator approval.
     */
    public function requestReset(StorePasswordResetRequest $request): JsonResponse
    {
        $resetRequest = $this->resetService->createRequest(
            username: $request->validated('username'),
            mobile: $request->validated('mobile'),
            ipAddress: $request->ip()
        );

        return $this->success([
            'request_id' => $resetRequest->id,
            'username' => $resetRequest->username,
            'status' => $resetRequest->status,
            'code_ttl_minutes' => PasswordResetRequest::CODE_TTL_MINUTES,
        ], 'Password reset request sent to your administrator. Once approved, enter the 6-digit code to set your new password.');
    }

    /**
     * Complete password reset with the admin-approved one-time 6-digit code.
     */
    public function completeReset(CompletePasswordResetRequest $request): JsonResponse
    {
        $user = $this->resetService->completeReset(
            username: $request->validated('username'),
            code: $request->validated('code'),
            newPassword: $request->validated('password')
        );

        return $this->success([
            'username' => $user->username,
        ], 'Your password has been reset successfully. You can now sign in with your new password.');
    }
}
