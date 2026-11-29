@php
    $leaseModalSettings = \Modules\UI\Http\Controllers\SettingsController::getAppSettings();
    $leaseModalAgreed = ! empty($leaseModalSettings['lease_agreed']);
    $leaseModalAllowAgree = ($allowAgree ?? false) && ! $leaseModalAgreed;
@endphp

<style>
    .lease-foot-link {
        appearance: none;
        border: none;
        background: transparent;
        padding: 0;
        margin: 0;
        font: inherit;
        font-weight: 600;
        color: var(--blue, #1677ff);
        cursor: pointer;
        text-decoration: underline;
        text-underline-offset: 3px;
        transition: opacity 0.18s ease;
    }
    .lease-foot-link:hover {
        opacity: 0.8;
    }
    .lease-agree-field {
        margin: 0 0 18px;
    }
    .lease-agree-label {
        display: flex !important;
        align-items: flex-start;
        gap: 9px;
        margin: 0 !important;
        font-size: 13px !important;
        font-weight: 500 !important;
        color: var(--muted, #526079);
        line-height: 1.45;
        cursor: pointer;
    }
    .lease-agree-label input[type="checkbox"] {
        width: 17px;
        height: 17px;
        margin: 2px 0 0;
        accent-color: var(--blue, #1677ff);
        flex-shrink: 0;
        cursor: pointer;
    }
    .lease-agree-field.bad .lease-agree-label {
        color: var(--err, #c62828);
    }
    .lease-agree-field .err {
        display: none;
        margin-top: 6px;
        font-size: 12.5px;
        font-weight: 500;
        color: var(--err, #c62828);
    }
    .lease-agree-field.bad .err {
        display: block;
    }
    .lease-accepted-banner {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 12px;
        margin: 0 0 18px;
        border-radius: 10px;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.28);
        font-size: 12.5px;
        font-weight: 600;
        color: #047857;
    }
    html[data-theme="dark"] .lease-accepted-banner {
        color: #6ee7b7;
    }
    .lease-accepted-banner .lease-foot-link {
        margin-left: auto;
        font-size: 12px;
    }
    .ory-lease-accepted-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.12);
        color: #047857;
        font-size: 11.5px;
        font-weight: 700;
    }
    html[data-theme="dark"] .ory-lease-accepted-pill {
        color: #6ee7b7;
    }
    .lease-mobile-foot {
        display: none;
        text-align: center;
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--line, #e2e8f0);
        font-size: 12.5px;
        color: var(--muted, #64748b);
    }
    @media (max-width: 767px) {
        .lease-mobile-foot {
            display: block;
        }
    }
    .ory-lease-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99990;
        background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px 16px;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.22s ease, visibility 0.22s ease;
    }
    .ory-lease-modal-backdrop.is-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
    }
    .ory-lease-modal-dialog {
        width: 100%;
        max-width: 780px;
        max-height: min(88vh, 820px);
        background: var(--panel, #ffffff);
        color: var(--text, #0f172a);
        border: 1px solid var(--line, #e2e8f0);
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transform: translateY(12px) scale(0.98);
        transition: transform 0.22s cubic-bezier(0.2, 0.7, 0.2, 1);
    }
    .ory-lease-modal-backdrop.is-open .ory-lease-modal-dialog {
        transform: translateY(0) scale(1);
    }
    .ory-lease-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 18px 22px;
        border-bottom: 1px solid var(--line, #e2e8f0);
        background: var(--bg, #ffffff);
        flex-shrink: 0;
    }
    .ory-lease-modal-brand {
        display: flex;
        align-items: center;
        gap: 13px;
        min-width: 0;
    }
    .ory-lease-modal-brand img {
        width: 44px;
        height: 44px;
        border-radius: 11px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid var(--line, #e2e8f0);
    }
    .ory-lease-modal-brand h2 {
        margin: 0 !important;
        font-size: 17.5px !important;
        font-weight: 800 !important;
        color: var(--text, #0f172a) !important;
        line-height: 1.25 !important;
        letter-spacing: -0.01em !important;
    }
    .ory-lease-modal-brand span {
        display: block;
        font-size: 12px;
        color: var(--muted, #64748b);
        margin-top: 2px;
    }
    .ory-lease-modal-close {
        appearance: none;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid var(--line, #e2e8f0);
        background: transparent;
        color: var(--muted, #64748b);
        display: grid;
        place-items: center;
        font-size: 16px;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    }
    .ory-lease-modal-close:hover {
        background: var(--tint, #eff6ff);
        color: var(--text, #0f172a);
        border-color: var(--blue, #1677ff);
    }
    .ory-lease-modal-body {
        padding: 18px 22px 22px;
        overflow-y: auto;
        flex: 1 1 auto;
        min-height: 0;
        overscroll-behavior: contain;
    }
    .ory-lease-modal-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px 16px;
        padding: 14px 22px;
        border-top: 1px solid var(--line, #e2e8f0);
        background: var(--bg, #ffffff);
        flex-shrink: 0;
    }
    .ory-lease-modal-footer span {
        font-size: 12px;
        line-height: 1.4;
        color: var(--muted, #64748b);
    }
    .ory-lease-modal-actions {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .ory-lease-modal-secondary {
        appearance: none;
        border: 1px solid var(--line, #cbd5e1);
        background: transparent;
        color: var(--muted, #475569);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        padding: 8px 16px;
        border-radius: 10px;
        cursor: pointer;
        transition: border-color 0.18s ease, color 0.18s ease;
    }
    .ory-lease-modal-secondary:hover {
        border-color: var(--text, #0f172a);
        color: var(--text, #0f172a);
    }
    .ory-lease-modal-done {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        border: none;
        background: var(--blue, #1677ff);
        color: #ffffff;
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        padding: 9px 18px;
        border-radius: 10px;
        cursor: pointer;
        transition: filter 0.18s ease, transform 0.12s ease;
    }
    .ory-lease-modal-done:hover {
        filter: brightness(0.95);
    }
    .ory-lease-modal-done:active {
        transform: translateY(1px);
    }
</style>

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

<script>
    (function () {
        var modal = document.getElementById('orytingoLeaseModal');
        if (!modal) {
            return;
        }

        function openLeaseModal() {
            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function closeLeaseModal() {
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }

        document.querySelectorAll('[data-open-lease-modal]').forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                e.preventDefault();
                openLeaseModal();
            });
        });

        modal.querySelectorAll('[data-close-lease-modal]').forEach(function (btn) {
            btn.addEventListener('click', closeLeaseModal);
        });

        modal.querySelectorAll('[data-agree-lease-modal]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('[data-lease-agree-checkbox]').forEach(function (checkbox) {
                    checkbox.checked = true;
                    checkbox.dispatchEvent(new Event('change', { bubbles: true }));
                });
                closeLeaseModal();
            });
        });

        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeLeaseModal();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.classList.contains('is-open')) {
                closeLeaseModal();
            }
        });
    })();
</script>
