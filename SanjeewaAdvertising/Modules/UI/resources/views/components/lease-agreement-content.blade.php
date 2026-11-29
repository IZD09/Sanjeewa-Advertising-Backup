@php
    $leaseContext = $context ?? 'page';
    $leaseAppSettings = \Modules\UI\Http\Controllers\SettingsController::getAppSettings();
    $isLeaseAgreed = ! empty($leaseAppSettings['lease_agreed']);
    $leaseAgreedBy = $leaseAppSettings['lease_agreed_by'] ?? 'admin';
    $leaseAgreedAtFormatted = ! empty($leaseAppSettings['lease_agreed_at'])
        ? \Illuminate\Support\Carbon::parse($leaseAppSettings['lease_agreed_at'])->format('Y-m-d')
        : null;
    $isCurrentActorAdmin = \Illuminate\Support\Facades\Auth::guard('admin')->check()
        || ((\Illuminate\Support\Facades\Auth::guard('web')->user()?->username ?? null) === 'admin');
    $leaseClauses = [
        [
            'num' => '01',
            'icon' => 'fa-solid fa-file-shield',
            'title_en' => 'Software Scope & License',
            'title_si' => 'මෘදුකාංග බලපත්‍ර විෂය පථය',
            'en' => 'Orytingo grants the client a non-exclusive, non-transferable license to use the agreed software modules. Any additional custom modules or extra features outside the agreed scope may incur extra charges.',
            'si' => 'එකඟ වූ මෘදුකාංග පද්ධති කොටස් පමණක් භාවිතා කිරීමට Orytingo විසින් සේවාදායකයාට බලපත්‍රය ලබා දෙයි. එකඟ වූ විෂය පථයෙන් බැහැර අමතර සේවා හෝ නව විශේෂාංග සඳහා අමතර ගාස්තු අය විය හැකිය.',
            'highlight' => false,
        ],
        [
            'num' => '02',
            'icon' => 'fa-solid fa-copyright',
            'title_en' => 'Ownership & Restrictions',
            'title_si' => 'අයිතිය සහ සීමා කිරීම්',
            'en' => 'All source code, design, and intellectual property remain the sole property of Orytingo. The client may not copy, resell, sublicense, or share the system with third parties.',
            'si' => 'මෘදුකාංගයේ සියලුම කේත, සැලසුම් සහ බුද්ධිමය දේපළ අයිතිය Orytingo සතු වේ. මෙය පිටපත් කිරීම, නැවත විකිණීම හෝ වෙනත් පාර්ශ්වයන්ට ලබා දීම සපුරා තහනම් වේ.',
            'highlight' => false,
        ],
        [
            'num' => '03',
            'icon' => 'fa-solid fa-screwdriver-wrench',
            'title_en' => 'Maintenance, Updates & Revisions',
            'title_si' => 'නඩත්තු කිරීම් සහ සංශෝධන',
            'en' => 'Routine bug fixes and minor operational support are included in the active lease. Major system changes, custom reports, or new modules will be quoted separately.',
            'si' => 'සාමාන්‍ය දෝෂ නිරාකරණය සහ තාක්ෂණික සහාය මාසික ගිවිසුමට ඇතුළත් වේ. විශාල වෙනස්කම් හෝ නව modules සඳහා වෙනම ගාස්තු අය කෙරේ.',
            'highlight' => false,
        ],
        [
            'num' => '04',
            'icon' => 'fa-solid fa-database',
            'title_en' => 'Data Responsibility & Third-Party Services',
            'title_si' => 'දත්ත වගකීම සහ තෙවන පාර්ශ්ව සේවා',
            'en' => 'Business data entered into the system belongs to the client, and the client is responsible for its accuracy. Orytingo is not liable for interruptions caused by internet providers, power failures, or third-party cloud/server providers.',
            'si' => 'පද්ධතියට ඇතුළත් කරන ව්‍යාපාරික දත්තවල නිවැරදිභාවය සේවාදායකයා සතු වේ. අන්තර්ජාල, විදුලි බිඳවැටීම් හෝ තෙවන පාර්ශ්ව සේවාදායක ගැටලු නිසා සිදුවන බාධාවන් සඳහා Orytingo වගකිව යුතු නොවේ.',
            'highlight' => false,
        ],
        [
            'num' => '05',
            'icon' => 'fa-solid fa-receipt',
            'title_en' => 'Refund Policy',
            'title_si' => 'මුදල් ආපසු ලබා දීම',
            'en' => 'Payments for lease periods or services already provided are non-refundable. Any refund for unused periods will be reviewed according to the circumstances and agreed terms.',
            'si' => 'දැනටමත් ලබා දී ඇති සේවා කාලයන් සඳහා ගෙවූ මුදල් ආපසු ලබා නොදේ. භාවිතා නොකළ සේවාවන් සඳහා මුදල් ආපසු ලබා දීම අදාළ තත්ත්වයන් සහ එකඟ වූ කොන්දේසි අනුව සලකා බලනු ලැබේ.',
            'highlight' => false,
        ],
        [
            'num' => '06',
            'icon' => 'fa-solid fa-lock',
            'title_en' => 'System Lock & Reactivation',
            'title_si' => 'පද්ධතිය Lock කිරීම සහ නැවත සක්‍රිය කිරීම',
            'en' => 'If the monthly payment remains unpaid for 14 days after the due date, the system may be temporarily locked. Access will be restored after all outstanding payments are settled.',
            'si' => 'නියමිත ගෙවීම් දිනයේ සිට දින 14ක් ඇතුළත මාසික ගෙවීම සිදු නොකළහොත් පද්ධතිය තාවකාලිකව Lock කළ හැකිය. සියලුම හිඟ මුදල් ගෙවීමෙන් පසු පද්ධතිය නැවත සක්‍රිය කරනු ලැබේ.',
            'highlight' => true,
        ],
    ];
@endphp

<style>
    .ory-lease-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }
    .ory-lease-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 14px;
        border-bottom: 1px solid var(--border, var(--line, #e2e8f0));
    }
    .ory-lease-heading-wrap {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
    }
    .ory-lease-badge-icon {
        width: 40px;
        height: 40px;
        border-radius: 11px;
        background: linear-gradient(135deg, #1677ff, #0958d9);
        color: #ffffff;
        display: grid;
        place-items: center;
        font-size: 17px;
        flex-shrink: 0;
        box-shadow: 0 4px 12px rgba(22, 119, 255, 0.22);
    }
    .ory-lease-heading-text h3 {
        margin: 0 !important;
        font-size: 16px !important;
        font-weight: 800 !important;
        color: var(--text, #0f172a) !important;
        line-height: 1.3 !important;
    }
    .ory-lease-heading-text p {
        margin: 2px 0 0 !important;
        font-size: 12.5px !important;
        color: var(--text-muted, var(--muted, #64748b)) !important;
        line-height: 1.4 !important;
    }
    .ory-lease-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
    }
    .ory-lease-lang-group {
        display: inline-flex;
        align-items: center;
        background: var(--surface-2, var(--tint, #f1f5f9));
        border: 1px solid var(--border, var(--line, #e2e8f0));
        border-radius: 999px;
        padding: 3px;
        gap: 2px;
    }
    .ory-lease-lang-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--text-muted, var(--muted, #64748b));
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 5px 12px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
    }
    .ory-lease-lang-btn:hover {
        color: var(--text, #0f172a);
    }
    .ory-lease-lang-btn.is-active {
        background: var(--blue, #1677ff);
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(22, 119, 255, 0.28);
    }
    .ory-lease-print-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid var(--border, var(--line, #cbd5e1));
        background: var(--surface, var(--panel, #ffffff));
        color: var(--text, #0f172a);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.18s ease, color 0.18s ease, background 0.18s ease;
    }
    .ory-lease-print-btn:hover {
        border-color: var(--blue, #1677ff);
        color: var(--blue, #1677ff);
    }
    .ory-lease-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
    }
    .ory-lease-section[data-context="modal"] .ory-lease-grid {
        grid-template-columns: 1fr;
        gap: 12px;
    }
    .ory-lease-clause {
        padding: 16px 18px;
        border-radius: 12px;
        background: var(--surface-2, #f8fafc);
        border: 1px solid var(--border, var(--line, #e2e8f0));
        display: flex;
        flex-direction: column;
        gap: 9px;
        transition: border-color 0.2s ease, transform 0.2s ease;
    }
    html[data-theme="dark"] .ory-lease-clause {
        background: rgba(15, 23, 42, 0.65);
    }
    .ory-lease-clause.is-highlight {
        background: linear-gradient(135deg, rgba(249, 115, 22, 0.08), rgba(239, 68, 68, 0.05));
        border-color: rgba(249, 115, 22, 0.38);
    }
    .ory-lease-clause-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px 12px;
    }
    .ory-lease-clause-title-wrap {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        flex: 1 1 220px;
        min-width: 0;
    }
    .ory-lease-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 26px;
        height: 24px;
        padding: 0 7px;
        border-radius: 7px;
        background: rgba(22, 119, 255, 0.12);
        color: var(--blue, #1677ff);
        font-size: 11.5px;
        font-weight: 800;
        letter-spacing: 0.02em;
        flex-shrink: 0;
        margin-top: 1px;
    }
    .ory-lease-clause.is-highlight .ory-lease-num {
        background: rgba(234, 88, 12, 0.16);
        color: #ea580c;
    }
    .ory-lease-clause-title {
        margin: 0;
        font-size: 13.5px;
        font-weight: 700;
        color: var(--text, #0f172a);
        line-height: 1.4;
        min-width: 0;
        word-break: break-word;
    }
    .ory-lease-clause-title .ory-title-sep {
        color: var(--text-muted, var(--muted, #94a3b8));
        margin: 0 4px;
        font-weight: 500;
    }
    .ory-lease-grace-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 10.5px;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(234, 88, 12, 0.14);
        color: #c2410c;
        white-space: nowrap;
        flex-shrink: 0;
    }
    html[data-theme="dark"] .ory-lease-grace-pill {
        color: #fb923c;
    }
    .ory-lease-clause .ory-lease-lang-block {
        margin: 0;
        font-size: 12.75px;
        line-height: 1.65;
        color: var(--text-muted, var(--muted, #475569));
    }
    .ory-lease-lang-block strong.ory-lang-tag {
        display: inline-block;
        font-size: 10.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--text, #334155);
        background: rgba(148, 163, 184, 0.18);
        padding: 1px 6px;
        border-radius: 4px;
        margin-right: 6px;
        vertical-align: baseline;
    }
    .ory-lease-section[data-lang="en"] .ory-lang-si,
    .ory-lease-section[data-lang="en"] .ory-title-si,
    .ory-lease-section[data-lang="en"] .ory-title-sep {
        display: none !important;
    }
    .ory-lease-section[data-lang="si"] .ory-lang-en,
    .ory-lease-section[data-lang="si"] .ory-title-en,
    .ory-lease-section[data-lang="si"] .ory-title-sep {
        display: none !important;
    }
    .ory-lease-foot-note {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px 16px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(22, 119, 255, 0.06);
        border: 1px dashed rgba(22, 119, 255, 0.28);
        font-size: 12px;
        line-height: 1.5;
        color: var(--text-muted, var(--muted, #64748b));
    }
    .ory-lease-foot-note span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }
    .ory-lease-section[data-context="modal"] .ory-lease-foot-note {
        display: none;
    }
    .ory-lease-status-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.12);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #047857;
        font-size: 12px;
        font-weight: 700;
    }
    html[data-theme="dark"] .ory-lease-status-pill {
        color: #6ee7b7;
    }
    .ory-lease-accept-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 7px 16px;
        border-radius: 999px;
        border: none;
        background: var(--blue, #1677ff);
        color: #ffffff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(22, 119, 255, 0.25);
        transition: filter 0.18s ease, transform 0.12s ease;
    }
    .ory-lease-accept-btn:hover:not(:disabled) {
        filter: brightness(0.95);
    }
    .ory-lease-accept-btn:disabled {
        opacity: 0.65;
        cursor: wait;
    }
    @media (max-width: 900px) {
        .ory-lease-grid {
            grid-template-columns: 1fr;
        }
    }
</style>

<div class="ory-lease-section" data-ory-lease-root data-context="{{ $leaseContext }}" data-lang="both">
    <div class="ory-lease-toolbar">
        @if($leaseContext === 'page')
            <div class="ory-lease-heading-wrap">
                <div class="ory-lease-badge-icon" aria-hidden="true">
                    <i class="fa-solid fa-file-contract"></i>
                </div>
                <div class="ory-lease-heading-text">
                    <h3>Software Lease Agreement &middot; මෘදුකාංග බදු ගිවිසුම</h3>
                    <p>Official licensing, maintenance, data responsibility, and billing terms governed by <strong>Orytingo</strong>.</p>
                </div>
            </div>
        @else
            <div class="ory-lease-heading-text">
                <p>Please review the active software licensing, support, and billing terms below.</p>
            </div>
        @endif

        <div class="ory-lease-controls">
            <div class="ory-lease-lang-group" role="group" aria-label="Agreement language filter">
                <button type="button" class="ory-lease-lang-btn is-active" data-ory-lease-lang="both">Both</button>
                <button type="button" class="ory-lease-lang-btn" data-ory-lease-lang="en">English</button>
                <button type="button" class="ory-lease-lang-btn" data-ory-lease-lang="si">සිංහල</button>
            </div>
            <button type="button" class="ory-lease-print-btn" data-ory-lease-print title="Print Software Lease Agreement">
                <i class="fa-solid fa-print" aria-hidden="true"></i>
                <span>Print</span>
            </button>
        </div>
    </div>

    <div class="ory-lease-grid">
        @foreach($leaseClauses as $clause)
            <article class="ory-lease-clause {{ $clause['highlight'] ? 'is-highlight' : '' }}">
                <div class="ory-lease-clause-head">
                    <div class="ory-lease-clause-title-wrap">
                        <span class="ory-lease-num">{{ $clause['num'] }}</span>
                        <h4 class="ory-lease-clause-title">
                            <span class="ory-title-en">{{ $clause['title_en'] }}</span>
                            <span class="ory-title-sep">|</span>
                            <span class="ory-title-si">{{ $clause['title_si'] }}</span>
                        </h4>
                    </div>
                    @if($clause['highlight'])
                        <span class="ory-lease-grace-pill">
                            <i class="fa-solid fa-clock" aria-hidden="true"></i> 14-Day Grace
                        </span>
                    @endif
                </div>

                <p class="ory-lease-lang-block ory-lang-en">
                    <strong class="ory-lang-tag">EN</strong>{{ $clause['en'] }}
                </p>

                <p class="ory-lease-lang-block ory-lang-si">
                    <strong class="ory-lang-tag">සිං</strong>{{ $clause['si'] }}
                </p>
            </article>
        @endforeach
    </div>

    <div class="ory-lease-foot-note">
        <span><i class="fa-solid fa-shield-halved" style="color: var(--blue, #1677ff);" aria-hidden="true"></i> Licensor: <strong>Orytingo</strong> (<em>Code. Innovate. Elevate</em>)</span>
        <div data-ory-lease-status-slot>
            @if($isLeaseAgreed)
                <span class="ory-lease-status-pill">
                    <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                    Accepted by {{ $leaseAgreedBy }}@if($leaseAgreedAtFormatted) on {{ $leaseAgreedAtFormatted }}@endif
                </span>
            @elseif($leaseContext === 'page' && $isCurrentActorAdmin)
                <button
                    type="button"
                    class="ory-lease-accept-btn"
                    data-ory-lease-accept-url="{{ route('ui.lease-agreement.agree') }}"
                >
                    <i class="fa-solid fa-check" aria-hidden="true"></i>
                    <span>I Agree to Software Lease Agreement</span>
                </button>
            @else
                <span>Governed by the Orytingo Software Lease Agreement.</span>
            @endif
        </div>
    </div>
</div>

<script>
    (function () {
        if (window.__orytingoLeaseHandlersBound) {
            return;
        }
        window.__orytingoLeaseHandlersBound = true;

        document.addEventListener('click', function (event) {
            var langBtn = event.target.closest('[data-ory-lease-lang]');
            if (langBtn) {
                var root = langBtn.closest('[data-ory-lease-root]');
                var lang = langBtn.getAttribute('data-ory-lease-lang') || 'both';
                if (root) {
                    root.setAttribute('data-lang', lang);
                    root.querySelectorAll('[data-ory-lease-lang]').forEach(function (btn) {
                        btn.classList.toggle('is-active', btn === langBtn);
                    });
                }
                return;
            }

            var acceptBtn = event.target.closest('[data-ory-lease-accept-url]');
            if (acceptBtn) {
                var acceptUrl = acceptBtn.getAttribute('data-ory-lease-accept-url');
                var csrfMeta = document.querySelector('meta[name="csrf-token"]');
                var csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';
                acceptBtn.disabled = true;
                fetch(acceptUrl, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: JSON.stringify({ agree_lease: true })
                })
                    .then(function (res) { return res.json(); })
                    .then(function (json) {
                        if (json && json.success !== false) {
                            var slot = acceptBtn.closest('[data-ory-lease-status-slot]');
                            if (slot) {
                                var agreedBy = (json.data && json.data.lease_agreed_by) ? json.data.lease_agreed_by : 'admin';
                                var pill = document.createElement('span');
                                pill.className = 'ory-lease-status-pill';
                                var ico = document.createElement('i');
                                ico.className = 'fa-solid fa-circle-check';
                                ico.setAttribute('aria-hidden', 'true');
                                pill.appendChild(ico);
                                pill.appendChild(document.createTextNode(' Accepted by ' + agreedBy + ' on ' + new Date().toISOString().slice(0, 10)));
                                slot.innerHTML = '';
                                slot.appendChild(pill);
                            }
                        } else {
                            acceptBtn.disabled = false;
                        }
                    })
                    .catch(function () {
                        acceptBtn.disabled = false;
                    });
                return;
            }

            var printBtn = event.target.closest('[data-ory-lease-print]');
            if (printBtn) {
                var section = printBtn.closest('[data-ory-lease-root]');
                if (!section) {
                    window.print();
                    return;
                }
                var printWin = window.open('', '_blank', 'width=860,height=720');
                if (!printWin) {
                    window.print();
                    return;
                }
                var printDoc = printWin.document;
                printDoc.open();
                printDoc.close();
                printDoc.title = 'Orytingo Software Lease Agreement';

                var styleEl = printDoc.createElement('style');
                styleEl.textContent = [
                    'body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:32px 40px;color:#0f172a;line-height:1.55;margin:0;}',
                    '.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:14px;margin-bottom:22px;}',
                    '.hdr h1{margin:0;font-size:20px;}',
                    '.hdr p{margin:4px 0 0;font-size:12px;color:#475569;}',
                    '.hdr-date{font-size:12px;color:#475569;}',
                    '.clause{border:1px solid #cbd5e1;border-radius:8px;padding:12px 16px;margin-bottom:12px;page-break-inside:avoid;}',
                    '.ory-lease-clause-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px;}',
                    '.ory-lease-clause-title-wrap{display:flex;align-items:flex-start;gap:8px;}',
                    '.ory-lease-num{font-weight:800;color:#1d4ed8;font-size:12px;}',
                    '.ory-lease-clause-title{margin:0;font-size:14px;}',
                    '.ory-lease-grace-pill{font-size:11px;font-weight:700;color:#c2410c;white-space:nowrap;}',
                    '.ory-lease-lang-block{margin:4px 0;font-size:12.5px;color:#334155;}',
                    '.ory-lang-tag{font-size:10px;background:#e2e8f0;padding:1px 5px;border-radius:3px;margin-right:6px;}',
                    '[data-lang="en"] .ory-lang-si,[data-lang="en"] .ory-title-si,[data-lang="en"] .ory-title-sep{display:none!important;}',
                    '[data-lang="si"] .ory-lang-en,[data-lang="si"] .ory-title-en,[data-lang="si"] .ory-title-sep{display:none!important;}',
                    '.ftr{margin-top:20px;font-size:11.5px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:10px;display:flex;justify-content:space-between;}'
                ].join('');
                printDoc.head.appendChild(styleEl);

                var activeLang = section.getAttribute('data-lang') || 'both';
                var wrapper = printDoc.createElement('div');
                wrapper.setAttribute('data-lang', activeLang);

                var hdr = printDoc.createElement('div');
                hdr.className = 'hdr';
                var hdrLeft = printDoc.createElement('div');
                var h1 = printDoc.createElement('h1');
                h1.textContent = 'Orytingo Software Lease Agreement';
                var sub = printDoc.createElement('p');
                sub.textContent = 'මෘදුකාංග බදු ගිවිසුම \u00b7 Code. Innovate. Elevate';
                hdrLeft.appendChild(h1);
                hdrLeft.appendChild(sub);
                var hdrDate = printDoc.createElement('div');
                hdrDate.className = 'hdr-date';
                hdrDate.textContent = 'Printed: ' + new Date().toLocaleDateString();
                hdr.appendChild(hdrLeft);
                hdr.appendChild(hdrDate);
                wrapper.appendChild(hdr);

                section.querySelectorAll('.ory-lease-clause').forEach(function (clauseEl) {
                    var box = printDoc.createElement('div');
                    box.className = 'clause';
                    box.innerHTML = clauseEl.innerHTML;
                    wrapper.appendChild(box);
                });

                var ftr = printDoc.createElement('div');
                ftr.className = 'ftr';
                var ftrLeft = printDoc.createElement('span');
                ftrLeft.textContent = '\u00a9 ' + new Date().getFullYear() + ' Orytingo. All rights reserved.';
                var ftrRight = printDoc.createElement('span');
                ftrRight.textContent = 'Authorized Software Lease Terms';
                ftr.appendChild(ftrLeft);
                ftr.appendChild(ftrRight);
                wrapper.appendChild(ftr);

                printDoc.body.appendChild(wrapper);
                printWin.focus();
                setTimeout(function () {
                    printWin.print();
                }, 250);
            }
        });
    })();
</script>
