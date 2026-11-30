@php
    use Modules\UI\Http\Controllers\SettingsController;

    $leaseModalSettings = SettingsController::getAppSettings();
    $leaseModalAgreed = ! empty($leaseModalSettings['lease_agreed']);
    $leaseModalAllowAgree = ($allowAgree ?? false) && ! $leaseModalAgreed;
@endphp

@once
    {{ module_vite('build-ui', 'resources/assets/css/components/lease-agreement-modal.css') }}
@endonce

<div
    class="ory-lease-modal-backdrop"
    id="orytingoLeaseModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="orytingoLeaseModalTitle"
    aria-hidden="true"
>
    <div class="ory-lease-modal-dialog">
        <div class="ory-lease-modal-header">
            <div class="ory-lease-modal-brand">
                <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo Logo">
                <div>
                    <h2 id="orytingoLeaseModalTitle">Orytingo Software Lease Agreement</h2>
                    <span>මෘදුකාංග බදු ගිවිසුම &middot; Code. Innovate. Elevate</span>
                </div>
            </div>
            <button type="button" class="ory-lease-modal-close" data-close-lease-modal aria-label="Close Lease Agreement">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
        </div>

        <div class="ory-lease-modal-body">
            @include('ui::components.lease-agreement-content', ['context' => 'modal'])
        </div>

        <div class="ory-lease-modal-footer">
            @if($leaseModalAgreed)
                <span class="ory-lease-accepted-pill">
                    <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                    Accepted by Administrator
                </span>
            @else
                <span>&copy; {{ date('Y') }} <strong>Orytingo</strong> &middot; All rights reserved.</span>
            @endif
            <div class="ory-lease-modal-actions">
                @if($leaseModalAllowAgree)
                    <button type="button" class="ory-lease-modal-secondary" data-close-lease-modal>Close</button>
                    <button type="button" class="ory-lease-modal-done" data-agree-lease-modal>
                        <i class="fa-solid fa-check" aria-hidden="true"></i>
                        <span>I Agree</span>
                    </button>
                @else
                    <button type="button" class="ory-lease-modal-done" data-close-lease-modal>Close</button>
                @endif
            </div>
        </div>
    </div>
</div>

@once
    {{ module_vite('build-ui', 'resources/assets/js/components/lease-agreement-modal.js') }}
@endonce
