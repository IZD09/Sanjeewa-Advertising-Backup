@php
    $ssSettings = $appSettings ?? \Modules\UI\Http\Controllers\SettingsController::getAppSettings();
    $ssShopName = $ssSettings['shop_name'] ?? 'Sanjeewa Advertising';
    $ssLogoUrl = $ssSettings['logo_url'] ?? null;
    $ssLogoIcon = $ssSettings['logo_icon'] ?? 'fa-solid fa-print';
    $ssIdleSeconds = (int) ($idleSeconds ?? 60);
    $ssTimeoutMessage = session('session_timeout');
    $ssIsAutoLogout = ! empty($ssTimeoutMessage) || request()->boolean('timeout');
    $ssStartActive = $ssIsAutoLogout || request()->boolean('screensaver');
@endphp

<style>
    .ory-screensaver {
        position: fixed;
        inset: 0;
        z-index: 99980;
        background: radial-gradient(circle at 20% 20%, #101d38 0%, #070b14 55%, #03050a 100%);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 28px 20px;
        overflow: hidden;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.45s cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0.45s ease;
        user-select: none;
    }

    .ory-screensaver.is-active {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
    }

    .ory-ss-orb {
        position: absolute;
        border-radius: 50%;
        filter: blur(75px);
        opacity: 0.28;
        pointer-events: none;
        will-change: transform;
    }

    .ory-ss-orb.orb-blue {
        width: 440px;
        height: 440px;
        top: -120px;
        left: -90px;
        background: #2563eb;
        animation: orySsFloatA 18s ease-in-out infinite alternate;
    }

    .ory-ss-orb.orb-orange {
        width: 380px;
        height: 380px;
        bottom: -110px;
        right: -80px;
        background: #f97316;
        animation: orySsFloatB 22s ease-in-out infinite alternate;
    }

    .ory-ss-content {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 560px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 18px;
        padding: 36px 32px 30px;
        border-radius: 26px;
        background: rgba(15, 23, 42, 0.52);
        border: 1px solid rgba(148, 163, 184, 0.18);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55);
        transform: translateY(10px) scale(0.985);
        transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
    }

    .ory-screensaver.is-active .ory-ss-content {
        transform: translateY(0) scale(1);
    }

    .ory-ss-shop {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        padding: 7px 16px 7px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .ory-ss-shop-logo {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--blue, #2563eb);
        color: #ffffff;
        display: grid;
        place-items: center;
        overflow: hidden;
        flex-shrink: 0;
        font-size: 14px;
    }

    .ory-ss-shop-logo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .ory-ss-shop-name {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.01em;
        color: #f1f5f9;
    }

    .ory-ss-clock {
        font-size: clamp(46px, 8vw, 76px);
        font-weight: 800;
        letter-spacing: -0.04em;
        line-height: 1.02;
        font-variant-numeric: tabular-nums;
        background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        margin: 6px 0 0;
    }

    .ory-ss-date {
        font-size: 15px;
        font-weight: 600;
        color: #94a3b8;
        letter-spacing: 0.02em;
        margin: -8px 0 4px;
    }

    .ory-ss-timeout-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.36);
        color: #fbbf24;
        font-size: 12.5px;
        font-weight: 600;
    }

    .ory-ss-brand-divider {
        width: 100%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.25), transparent);
        margin: 4px 0;
    }

    .ory-ss-orytingo {
        display: inline-flex;
        align-items: center;
        gap: 12px;
    }

    .ory-ss-orytingo img {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        object-fit: cover;
        border: 1px solid rgba(249, 115, 22, 0.45);
        box-shadow: 0 0 18px rgba(249, 115, 22, 0.28);
    }

    .ory-ss-orytingo-text {
        text-align: left;
    }

    .ory-ss-orytingo-text strong {
        display: block;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #f8fafc;
    }

    .ory-ss-orytingo-text span {
        display: block;
        font-size: 10.5px;
        letter-spacing: 0.12em;
        color: #94a3b8;
        margin-top: 2px;
    }

    .ory-ss-hint {
        position: relative;
        z-index: 2;
        margin-top: 26px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 12.5px;
        font-weight: 600;
        color: rgba(203, 213, 225, 0.78);
        animation: orySsBreath 2.8s ease-in-out infinite;
    }

    @keyframes orySsFloatA {
        0% { transform: translate(0, 0) scale(1); }
        100% { transform: translate(60px, 45px) scale(1.12); }
    }

    @keyframes orySsFloatB {
        0% { transform: translate(0, 0) scale(1); }
        100% { transform: translate(-55px, -40px) scale(1.1); }
    }

    @keyframes orySsBreath {
        0%, 100% { opacity: 0.55; transform: translateY(0); }
        50% { opacity: 1; transform: translateY(-2px); }
    }

    @media (max-width: 520px) {
        .ory-ss-content {
            padding: 28px 20px 24px;
            border-radius: 20px;
        }
    }
</style>

<div
    class="ory-screensaver {{ $ssStartActive ? 'is-active' : '' }}"
    id="orytingoScreensaver"
    data-idle-seconds="{{ $ssIdleSeconds }}"
    data-start-active="{{ $ssStartActive ? '1' : '0' }}"
    role="dialog"
    aria-modal="true"
    aria-label="Orytingo Ambient Screensaver"
    aria-hidden="{{ $ssStartActive ? 'false' : 'true' }}"
>
    <div class="ory-ss-orb orb-blue" aria-hidden="true"></div>
    <div class="ory-ss-orb orb-orange" aria-hidden="true"></div>

    <div class="ory-ss-content">
        <div class="ory-ss-shop">
            <span class="ory-ss-shop-logo" aria-hidden="true">
                @if(!empty($ssLogoUrl))
                    <img src="{{ $ssLogoUrl }}" alt="{{ $ssShopName }}">
                @else
                    <i class="{{ $ssLogoIcon }}"></i>
                @endif
            </span>
            <span class="ory-ss-shop-name">{{ $ssShopName }}</span>
        </div>

        <div class="ory-ss-clock" id="orySsClock">--:--:--</div>
        <div class="ory-ss-date" id="orySsDate">Loading date...</div>

        <div class="ory-ss-timeout-pill" id="orySsTimeoutBadge" role="status" style="{{ $ssIsAutoLogout ? '' : 'display: none;' }}">
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <span>Session locked due to inactivity</span>
        </div>

        <div class="ory-ss-brand-divider" aria-hidden="true"></div>

        <div class="ory-ss-orytingo">
            <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo Logo">
            <div class="ory-ss-orytingo-text">
                <strong>ORYTINGO</strong>
                <span>CODE. INNOVATE. ELEVATE</span>
            </div>
        </div>
    </div>

    <div class="ory-ss-hint">
        <i class="fa-solid fa-computer-mouse" aria-hidden="true"></i>
        <span>Move mouse, click, or press any key to sign in</span>
    </div>
</div>

<script>
    (function () {
        var overlay = document.getElementById('orytingoScreensaver');
        if (!overlay || overlay.dataset.ssBound === '1') {
            return;
        }
        overlay.dataset.ssBound = '1';

        var idleSeconds = parseInt(overlay.getAttribute('data-idle-seconds') || '60', 10);
        var idleMs = (isNaN(idleSeconds) || idleSeconds < 5 ? 60 : idleSeconds) * 1000;
        var clockEl = document.getElementById('orySsClock');
        var dateEl = document.getElementById('orySsDate');

        var isActive = overlay.getAttribute('data-start-active') === '1';
        var timeoutBadge = document.getElementById('orySsTimeoutBadge');

        try {
            if (sessionStorage.getItem('ory_screensaver_timeout') === '1') {
                sessionStorage.removeItem('ory_screensaver_timeout');
                isActive = true;
                overlay.classList.add('is-active');
                overlay.setAttribute('aria-hidden', 'false');
                if (timeoutBadge) {
                    timeoutBadge.style.display = 'inline-flex';
                }
            }
        } catch (_) {}

        var activatedAt = isActive ? Date.now() : 0;
        var idleTimer = null;
        var lastMoveX = null;
        var lastMoveY = null;

        function updateClock() {
            var now = new Date();
            if (clockEl) {
                clockEl.textContent = now.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                });
            }
            if (dateEl) {
                dateEl.textContent = now.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
            }
        }

        function showScreensaver() {
            var leaseModal = document.getElementById('orytingoLeaseModal');
            if (leaseModal && leaseModal.classList.contains('is-open')) {
                scheduleIdleTimer();
                return;
            }
            isActive = true;
            activatedAt = Date.now();
            lastMoveX = null;
            lastMoveY = null;
            updateClock();
            overlay.classList.add('is-active');
            overlay.setAttribute('aria-hidden', 'false');
        }

        function hideScreensaver() {
            if (!isActive) {
                return;
            }
            isActive = false;
            overlay.classList.remove('is-active');
            overlay.setAttribute('aria-hidden', 'true');
            if (window.history && window.history.replaceState && (window.location.search.includes('timeout=1') || window.location.search.includes('screensaver=1'))) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
            scheduleIdleTimer();
        }

        function scheduleIdleTimer() {
            if (idleTimer) {
                clearTimeout(idleTimer);
            }
            idleTimer = setTimeout(showScreensaver, idleMs);
        }

        function onWakeOrActivity(event) {
            if (isActive) {
                // Never dismiss screensaver on browser autofill (input), layout scroll, or synthetic events
                if (event.isTrusted === false || event.type === 'input' || event.type === 'scroll') {
                    return;
                }
                if (event.type === 'mousemove') {
                    if (Date.now() - activatedAt < 1000) {
                        return;
                    }
                    if (lastMoveX === null || lastMoveY === null) {
                        lastMoveX = event.clientX;
                        lastMoveY = event.clientY;
                        return;
                    }
                    var dx = Math.abs(event.clientX - lastMoveX);
                    var dy = Math.abs(event.clientY - lastMoveY);
                    if (dx < 12 && dy < 12) {
                        return;
                    }
                }
                hideScreensaver();
            } else {
                scheduleIdleTimer();
            }
        }

        updateClock();
        setInterval(updateClock, 1000);

        if (!isActive) {
            scheduleIdleTimer();
        }

        ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'input'].forEach(function (evtName) {
            document.addEventListener(evtName, onWakeOrActivity, { passive: true });
        });
    })();
</script>
