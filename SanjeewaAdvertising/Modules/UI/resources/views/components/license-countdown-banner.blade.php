@php
    $licenseBannerState = app(\Modules\Core\Services\LicenseBillingService::class)->getState();
    $licenseBannerVariant = $variant ?? 'topbar';
    $licenseBannerIsAdmin = Auth::guard('admin')->check()
        || ((Auth::guard('web')->user()?->username ?? null) === 'admin');
    $shouldRenderLicenseCountdown = ($licenseBannerState['status'] ?? 'active') === 'grace'
        && ($licenseBannerVariant === 'admin-login' || $licenseBannerIsAdmin);
@endphp

@if($shouldRenderLicenseCountdown)
    @php
        $isUrgent = ($licenseBannerState['urgency'] ?? 'warning') === 'urgent';
        $lockAtIso = $licenseBannerState['lock_at'] ?? '';
        $dueDateText = $licenseBannerState['due_date'] ?? '';
        $systemLockedUrl = route('ui.system-locked');
    @endphp

    @once
        {{ module_vite('build-ui', 'resources/assets/css/components/license-countdown-banner.css') }}
    @endonce

    @if($licenseBannerVariant === 'admin-login')
        <div
            class="ory-grace-login-banner {{ $isUrgent ? 'is-urgent' : '' }}"
            data-ory-license-countdown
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
            href="{{ route('ui.about-us') }}#license-agreement"
            class="ory-grace-pill {{ $isUrgent ? 'is-urgent' : '' }}"
            data-ory-license-countdown
            data-lock-at="{{ $lockAtIso }}"
            data-lock-url="{{ $systemLockedUrl }}"
            title="Monthly license payment overdue since {{ $dueDateText }}. Click to view License Agreement."
            role="status"
        >
            <i class="fa-solid {{ $isUrgent ? 'fa-lock' : 'fa-clock' }}" aria-hidden="true"></i>
            <span class="ory-grace-label">{{ $isUrgent ? 'Urgent: Locks in' : 'Payment Due · Locks in' }}</span>
            <span class="ory-grace-timer" data-ory-countdown-text>--d --h --m --s</span>
        </a>
    @endif

    @once
        {{ module_vite('build-ui', 'resources/assets/js/components/license-countdown-banner.js') }}
    @endonce
@endif
