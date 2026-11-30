@php
    $leaseBannerState = app(\Modules\Core\Services\LeaseBillingService::class)->getState();
    $leaseBannerVariant = $variant ?? 'topbar';
    $leaseBannerIsAdmin = Auth::guard('admin')->check()
        || ((Auth::guard('web')->user()?->username ?? null) === 'admin');
    $shouldRenderLeaseCountdown = ($leaseBannerState['status'] ?? 'active') === 'grace'
        && ($leaseBannerVariant === 'admin-login' || $leaseBannerIsAdmin);
@endphp

@if($shouldRenderLeaseCountdown)
    @php
        $isUrgent = ($leaseBannerState['urgency'] ?? 'warning') === 'urgent';
        $lockAtIso = $leaseBannerState['lock_at'] ?? '';
        $dueDateText = $leaseBannerState['due_date'] ?? '';
        $systemLockedUrl = route('ui.system-locked');
    @endphp

    @once
        {{ module_vite('build-ui', 'resources/assets/css/components/lease-countdown-banner.css') }}
    @endonce

    @if($leaseBannerVariant === 'admin-login')
        <div
            class="ory-grace-login-banner {{ $isUrgent ? 'is-urgent' : '' }}"
            data-ory-lease-countdown
            data-lock-at="{{ $lockAtIso }}"
            data-lock-url="{{ $systemLockedUrl }}"
            role="alert"
        >
            <span>
                <i class="fa-solid {{ $isUrgent ? 'fa-lock' : 'fa-triangle-exclamation' }}" aria-hidden="true"></i>
                Monthly payment overdue (Due: {{ $dueDateText }}) &middot; Locks in:
            </span>
            <span class="ory-grace-timer" data-ory-countdown-text>--d --h --m --s</span>
        </div>
    @else
        <a
            href="{{ route('ui.about-us') }}#lease-agreement"
            class="ory-grace-pill {{ $isUrgent ? 'is-urgent' : '' }}"
            data-ory-lease-countdown
            data-lock-at="{{ $lockAtIso }}"
            data-lock-url="{{ $systemLockedUrl }}"
            title="Monthly lease payment overdue since {{ $dueDateText }}. Click to view Lease Agreement."
            role="status"
        >
            <i class="fa-solid {{ $isUrgent ? 'fa-lock' : 'fa-clock' }}" aria-hidden="true"></i>
            <span class="ory-grace-label">{{ $isUrgent ? 'Urgent: Locks in' : 'Payment Due · Locks in' }}</span>
            <span class="ory-grace-timer" data-ory-countdown-text>--d --h --m --s</span>
        </a>
    @endif

    @once
        {{ module_vite('build-ui', 'resources/assets/js/components/lease-countdown-banner.js') }}
    @endonce
@endif
