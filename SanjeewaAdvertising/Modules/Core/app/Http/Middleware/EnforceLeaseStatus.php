<?php

namespace Modules\Core\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Modules\Core\Services\LeaseBillingService;
use Symfony\Component\HttpFoundation\Response;

class EnforceLeaseStatus
{
    public function __construct(public LeaseBillingService $leaseBillingService)
    {
    }

    /**
     * Redirect or reject requests when the 14-day lease grace period has expired.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->leaseBillingService->isLocked()) {
            return $next($request);
        }

        if (
            $request->is('system-locked')
            || $request->is('system-locked/*')
            || $request->is('up')
            || $request->is('logout')
            || $request->is('admin/logout')
        ) {
            return $next($request);
        }

        if ($request->expectsJson() || $request->is('advertising/*') || $request->is('api/*')) {
            return response()->json([
                'success' => false,
                'code' => 'SYSTEM_LOCKED',
                'message' => 'System is temporarily locked due to unpaid monthly lease. Please contact Orytingo to reactivate.',
            ], 402);
        }

        return redirect()->route('ui.system-locked');
    }
}
