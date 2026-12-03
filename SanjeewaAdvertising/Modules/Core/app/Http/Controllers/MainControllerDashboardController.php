<?php

namespace Modules\Core\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\Core\Models\PlatformController;
use Modules\Core\Models\SeasonalAnimation;
use Modules\Core\Models\SystemControlLog;
use Modules\Core\Services\LicenseBillingService;
use Modules\Core\Services\SeasonalAnimationService;

class MainControllerDashboardController extends BaseApiController
{
    public function __construct(
        public LicenseBillingService $licenseBillingService,
        public SeasonalAnimationService $seasonalAnimationService
    ) {}

    /**
     * Render the Orytingo Main Controller Dashboard.
     */
    public function index(): View
    {
        /** @var PlatformController $controller */
        $controller = Auth::guard('controller')->user();

        $licenseState = $this->licenseBillingService->getState();
        $monthlyUnlockCode = $this->licenseBillingService->generateMonthlyUnlockCode($licenseState['due_date'] ?? null);
        $animations = $this->seasonalAnimationService->allPresets();
        $activeLoginAnimation = $this->seasonalAnimationService->getActiveForContext('login');
        $activeAppAnimation = $this->seasonalAnimationService->getActiveForContext('app');
        $logs = SystemControlLog::query()
            ->with('controller:id,name,username')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(40)
            ->get();

        return view('ui::layouts.orytingo.control', [
            'controller' => $controller,
            'licenseState' => $licenseState,
            'monthlyUnlockCode' => $monthlyUnlockCode,
            'animations' => $animations,
            'activeLoginAnimation' => $activeLoginAnimation,
            'activeAppAnimation' => $activeAppAnimation,
            'logs' => $logs,
            'defaultNextDueDate' => now()->addMonth()->toDateString(),
        ]);
    }

    /**
     * Manually lock or unlock the client application immediately.
     */
    public function toggleLock(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'is_manually_locked' => ['required', 'boolean'],
            'lock_title' => ['nullable', 'string', 'max:150'],
            'lock_message' => ['nullable', 'string', 'max:1000'],
        ]);

        $locked = (bool) $validated['is_manually_locked'];
        $state = $this->licenseBillingService->setManualLock(
            $locked,
            $validated['lock_title'] ?? null,
            $validated['lock_message'] ?? null
        );

        $this->recordLog(
            $request,
            $locked ? 'manual_lock' : 'manual_unlock',
            $locked
                ? 'Application manually locked from Main Controller.'
                : 'Application manually unlocked from Main Controller.',
            [
                'is_manually_locked' => $locked,
                'status' => $state['status'],
            ]
        );

        $message = $locked
            ? 'Application has been locked immediately.'
            : 'Application has been unlocked.';

        if ($request->expectsJson()) {
            return $this->success(['license_state' => $state], $message);
        }

        return back()->with('status', $message);
    }

    /**
     * Update monthly due date, grace days, monthly fee, and custom lock message.
     */
    public function updateLicenseSettings(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'due_date' => ['nullable', 'date'],
            'grace_days' => ['required', 'integer', 'min:1', 'max:60'],
            'monthly_fee' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'lock_title' => ['nullable', 'string', 'max:150'],
            'lock_message' => ['nullable', 'string', 'max:1000'],
        ]);

        $state = $this->licenseBillingService->updateBillingConfig($validated);

        $this->recordLog(
            $request,
            'license_settings_updated',
            'License billing settings updated (Due: '.($state['due_date'] ?? 'None').', Grace: '.$state['grace_days'].'d).',
            $validated
        );

        if ($request->expectsJson()) {
            return $this->success([
                'license_state' => $state,
                'monthly_unlock_code' => $this->licenseBillingService->generateMonthlyUnlockCode($state['due_date'] ?? null),
            ], 'License billing settings saved.');
        }

        return back()->with('status', 'License billing settings saved.');
    }

    /**
     * Record a monthly payment, clear manual lock, and extend the due date.
     */
    public function recordPayment(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'next_due_date' => ['nullable', 'date'],
            'payment_reference' => ['nullable', 'string', 'max:120'],
        ]);

        /** @var PlatformController|null $controller */
        $controller = Auth::guard('controller')->user();
        $paidBy = 'orytingo_controller:'.($controller?->username ?? 'system');

        $state = $this->licenseBillingService->markPaid(
            $validated['next_due_date'] ?? null,
            $paidBy,
            $validated['payment_reference'] ?? null
        );

        $this->recordLog(
            $request,
            'payment_recorded',
            'Monthly payment recorded. Next due date set to '.($state['due_date'] ?? 'N/A').'.',
            [
                'next_due_date' => $state['due_date'],
                'payment_reference' => $validated['payment_reference'] ?? null,
            ]
        );

        if ($request->expectsJson()) {
            return $this->success([
                'license_state' => $state,
                'monthly_unlock_code' => $this->licenseBillingService->generateMonthlyUnlockCode($state['due_date'] ?? null),
            ], 'Monthly payment recorded and application active.');
        }

        return back()->with('status', 'Monthly payment recorded and application reactivated.');
    }

    /**
     * Update a seasonal animation preset (toggle, schedule, intensity, visibility).
     */
    public function updateAnimation(Request $request, SeasonalAnimation $animation): JsonResponse|RedirectResponse
    {
        $monthDayRegex = '/^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/';

        $validated = $request->validate([
            'is_enabled' => ['required', 'boolean'],
            'auto_schedule' => ['required', 'boolean'],
            'start_month_day' => ['nullable', 'string', 'size:5', "regex:{$monthDayRegex}"],
            'end_month_day' => ['nullable', 'string', 'size:5', "regex:{$monthDayRegex}"],
            'intensity' => ['required', 'string', 'in:low,medium,high'],
            'show_on_login' => ['required', 'boolean'],
            'show_on_app' => ['required', 'boolean'],
        ]);

        $updated = $this->seasonalAnimationService->updatePreset($animation, $validated);

        $this->recordLog(
            $request,
            'animation_updated',
            "Updated seasonal animation '{$updated->name}' (Enabled: ".($updated->is_enabled ? 'Yes' : 'No').', Auto: '.($updated->auto_schedule ? 'Yes' : 'No').').',
            [
                'code' => $updated->code,
                'is_enabled' => $updated->is_enabled,
                'auto_schedule' => $updated->auto_schedule,
                'start_month_day' => $updated->start_month_day,
                'end_month_day' => $updated->end_month_day,
                'intensity' => $updated->intensity,
            ]
        );

        if ($request->expectsJson()) {
            return $this->success(['animation' => $updated], "{$updated->name} settings saved.");
        }

        return back()->with('status', "{$updated->name} settings saved.");
    }

    /**
     * Write an audit entry to system_control_logs.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function recordLog(Request $request, string $action, string $summary, array $payload = []): void
    {
        /** @var PlatformController|null $controller */
        $controller = Auth::guard('controller')->user();

        SystemControlLog::query()->create([
            'platform_controller_id' => $controller?->id,
            'action' => $action,
            'summary' => $summary,
            'payload' => $payload,
            'ip_address' => $request->ip(),
            'created_at' => now(),
        ]);
    }
}
