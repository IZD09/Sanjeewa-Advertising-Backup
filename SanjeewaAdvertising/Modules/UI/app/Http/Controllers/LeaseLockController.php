<?php

namespace Modules\UI\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Modules\Core\Http\Controllers\BaseApiController;
use Modules\Core\Services\LeaseBillingService;

class LeaseLockController extends BaseApiController
{
    public function __construct(public LeaseBillingService $leaseBillingService)
    {
    }

    /**
     * Render the Orytingo System Locked screen when the 14-day grace period has elapsed.
     */
    public function show(): View|RedirectResponse
    {
        $state = $this->leaseBillingService->getState();

        if (! $state['is_locked']) {
            return redirect()->route('login');
        }

        return view('ui::layouts.pages.system-locked.system-locked', [
            'leaseState' => $state,
            'defaultNextDueDate' => now()->addMonth()->toDateString(),
        ]);
    }

    /**
     * Verify an Orytingo Master Key or monthly One-Time Unlock Code and reactivate the platform.
     */
    public function unlock(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'unlock_key' => ['required', 'string', 'max:120'],
            'next_due_date' => ['nullable', 'date', 'after:today'],
        ]);

        $unlocked = $this->leaseBillingService->verifyAndUnlock(
            (string) $validated['unlock_key'],
            $validated['next_due_date'] ?? null
        );

        if (! $unlocked) {
            if ($request->wantsJson() || $request->ajax()) {
                return $this->unauthorized('Invalid or already used unlock key. Please contact Orytingo.');
            }

            return back()
                ->withInput($request->only('next_due_date'))
                ->withErrors(['unlock_key' => 'Invalid or already used unlock key. Please contact Orytingo.']);
        }

        if ($request->wantsJson() || $request->ajax()) {
            return $this->success([
                'lease_state' => $this->leaseBillingService->getState(),
                'redirect_url' => route('admin.login'),
            ], 'System reactivated successfully.');
        }

        return redirect()->route('admin.login')
            ->with('success', 'System reactivated successfully.');
    }
}
