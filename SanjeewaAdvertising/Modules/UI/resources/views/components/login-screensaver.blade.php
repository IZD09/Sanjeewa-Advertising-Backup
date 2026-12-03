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

@once
    {{ module_vite('build-ui', 'resources/assets/css/components/login-screensaver.css') }}
@endonce

<div
    class="ory-screensaver {{ $ssStartActive ? 'is-active' : '' }}"
    id="orytingoScreensaver"
    data-idle-seconds="{{ $ssIdleSeconds }}"
    data-start-active="{{ $ssStartActive ? '1' : '0' }}"
    data-orytingo-logo="{{ asset('uploads/branding/orytingo_logo.jpg') }}"
    data-shop-logo="{{ $ssLogoUrl ?? '' }}"
    data-shop-name="{{ $ssShopName }}"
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
        <span>Click anywhere or press any key to sign in</span>
    </div>

    <canvas class="ory-ss-bubbles-canvas" id="orySsBubblesCanvas" aria-hidden="true"></canvas>
</div>

@once
    {{ module_vite('build-ui', 'resources/assets/js/components/login-screensaver.js') }}
@endonce
