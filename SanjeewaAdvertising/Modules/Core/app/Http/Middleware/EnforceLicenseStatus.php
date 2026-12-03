<?php

namespace Modules\Core\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Modules\Core\Services\LicenseBillingService;
use Symfony\Component\HttpFoundation\Response;

class EnforceLicenseStatus
{
    public function __construct(public LicenseBillingService $licenseBillingService) {}

    /**
     * Redirect or reject requests when the 14-day license grace period has expired.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->licenseBillingService->isLocked()) {
            return $next($request);
        }

        if (
            $request->is('orytingo')
            || $request->is('orytingo/*')
            || $request->is('system-locked')
            || $request->is('system-locked/*')
            || $request->is('up')
            || $request->is('logout')
            || $request->is('admin/logout')
        ) {
            return $next($request);
        }

        if ($request->expectsJson() || $request->is('advertising/*') || $request->is('api/*')) {
            $state = $this->licenseBillingService->getState();

            return response()->json([
                'success' => false,
                'code' => 'SYSTEM_LOCKED',
                'message' => $state['lock_message'] ?: 'System is temporarily locked due to unpaid monthly license. Please contact Orytingo to reactivate.',
            ], 402);
        }

        return redirect()->route('ui.system-locked');
    }
}
