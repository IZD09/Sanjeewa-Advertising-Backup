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
    @endphp

    <style>
        .ory-grace-pill {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 12px;
            border-radius: 9px;
            font-size: 11.5px;
            font-weight: 700;
            line-height: 1.25;
            white-space: nowrap;
            text-decoration: none;
            background: rgba(245, 158, 11, 0.14);
            border: 1px solid rgba(245, 158, 11, 0.42);
            color: #b45309;
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        html[data-theme="dark"] .ory-grace-pill {
            color: #fbbf24;
            background: rgba(245, 158, 11, 0.18);
        }
        .ory-grace-pill.is-urgent {
            background: rgba(239, 68, 68, 0.14);
            border-color: rgba(239, 68, 68, 0.45);
            color: #b91c1c;
            animation: oryGracePulse 2.2s infinite ease-in-out;
        }
        html[data-theme="dark"] .ory-grace-pill.is-urgent {
            color: #f87171;
            background: rgba(239, 68, 68, 0.2);
        }
        .ory-grace-pill .ory-grace-timer {
            font-variant-numeric: tabular-nums;
            padding: 2px 7px;
            border-radius: 6px;
            background: rgba(15, 23, 42, 0.08);
            font-weight: 800;
            letter-spacing: 0.02em;
        }
        html[data-theme="dark"] .ory-grace-pill .ory-grace-timer {
            background: rgba(255, 255, 255, 0.12);
        }
        .ory-grace-login-banner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px 12px;
            padding: 11px 14px;
            margin: 0 0 18px;
            border-radius: 12px;
            background: rgba(245, 158, 11, 0.12);
            border: 1px solid rgba(245, 158, 11, 0.4);
            color: #b45309;
            font-size: 12.5px;
            font-weight: 600;
        }
        .ory-grace-login-banner.is-urgent {
            background: rgba(239, 68, 68, 0.12);
            border-color: rgba(239, 68, 68, 0.42);
            color: #b91c1c;
        }
        .ory-grace-login-banner .ory-grace-timer {
            font-variant-numeric: tabular-nums;
            font-weight: 800;
            padding: 3px 9px;
            border-radius: 7px;
            background: rgba(15, 23, 42, 0.08);
        }
        @keyframes oryGracePulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.28); }
            50% { box-shadow: 0 0 0 5px rgba(239, 68, 68, 0); }
        }
        @media (max-width: 1100px) {
            .ory-grace-pill .ory-grace-label {
                display: none;
            }
        }
    </style>

    @if($leaseBannerVariant === 'admin-login')
        <div
            class="ory-grace-login-banner {{ $isUrgent ? 'is-urgent' : '' }}"
            data-ory-lease-countdown
            data-lock-at="{{ $lockAtIso }}"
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
            title="Monthly lease payment overdue since {{ $dueDateText }}. Click to view Lease Agreement."
            role="status"
        >
            <i class="fa-solid {{ $isUrgent ? 'fa-lock' : 'fa-clock' }}" aria-hidden="true"></i>
            <span class="ory-grace-label">{{ $isUrgent ? 'Urgent: Locks in' : 'Payment Due · Locks in' }}</span>
            <span class="ory-grace-timer" data-ory-countdown-text>--d --h --m --s</span>
        </a>
    @endif

    <script>
        (function () {
            if (window.__oryLeaseCountdownStarted) {
                return;
            }
            window.__oryLeaseCountdownStarted = true;

            function pad(n) {
                return n < 10 ? '0' + n : String(n);
            }

            function tick() {
                var nodes = document.querySelectorAll('[data-ory-lease-countdown]');
                if (!nodes.length) {
                    return;
                }
                var nowMs = Date.now();
                nodes.forEach(function (el) {
                    var lockIso = el.getAttribute('data-lock-at');
                    if (!lockIso) {
                        return;
                    }
                    var lockMs = Date.parse(lockIso);
                    if (isNaN(lockMs)) {
                        return;
                    }
                    var diffSec = Math.max(0, Math.floor((lockMs - nowMs) / 1000));
                    var days = Math.floor(diffSec / 86400);
                    var hours = Math.floor((diffSec % 86400) / 3600);
                    var mins = Math.floor((diffSec % 3600) / 60);
                    var secs = diffSec % 60;
                    var out = el.querySelector('[data-ory-countdown-text]');
                    if (out) {
                        out.textContent = days + 'd ' + pad(hours) + 'h ' + pad(mins) + 'm ' + pad(secs) + 's';
                    }
                    if (diffSec === 0 && !window.__oryLockRedirecting) {
                        window.__oryLockRedirecting = true;
                        window.location.href = '{{ route('ui.system-locked') }}';
                    }
                });
            }

            tick();
            setInterval(tick, 1000);
        })();
    </script>
@endif
