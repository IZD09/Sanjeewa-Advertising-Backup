@php
    use Modules\UI\Http\Controllers\SettingsController;

    $licenseModalSettings = SettingsController::getAppSettings();
    $licenseModalAgreed = ! empty($licenseModalSettings['license_agreed']);
    $licenseModalAllowAgree = ($allowAgree ?? false) && ! $licenseModalAgreed;
@endphp

@once
    {{ module_vite('build-ui', 'resources/assets/css/components/license-agreement-modal.css') }}
@endonce

<div
    class="ory-license-modal-backdrop"
    id="orytingoLicenseModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="orytingoLicenseModalTitle"
    aria-hidden="true"
>
    <div class="ory-license-modal-dialog">
        <div class="ory-license-modal-header">
            <div class="ory-license-modal-brand">
                <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo Logo">
                <div>
                    <h2 id="orytingoLicenseModalTitle">Orytingo Software License Agreement</h2>
                    <span>මෘදුකාංග බලපත්‍ර ගිවිසුම &middot; Code. Innovate. Elevate</span>
                </div>
            </div>
            <button type="button" class="ory-license-modal-close" data-close-license-modal aria-label="Close License Agreement">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
        </div>

        <div class="ory-license-modal-body">
            @include('ui::components.license-agreement-content', ['context' => 'modal'])
        </div>

        <div class="ory-license-modal-footer">
            @if($licenseModalAgreed)
                <span class="ory-license-accepted-pill">
                    <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                    Accepted by Administrator
                </span>
            @else
                <span>&copy; {{ date('Y') }} <strong>Orytingo</strong> &middot; All rights reserved.</span>
            @endif
            <div class="ory-license-modal-actions">
                @if($licenseModalAllowAgree)
                    <button type="button" class="ory-license-modal-secondary" data-close-license-modal>Close</button>
                    <button type="button" class="ory-license-modal-done" data-agree-license-modal>
                        <i class="fa-solid fa-check" aria-hidden="true"></i>
                        <span>I Agree</span>
                    </button>
                @else
                    <button type="button" class="ory-license-modal-done" data-close-license-modal>Close</button>
                @endif
            </div>
        </div>
    </div>
</div>

@once
    {{ module_vite('build-ui', 'resources/assets/js/components/license-agreement-modal.js') }}
@endonce
