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

@once
    {{ module_vite('build-ui', 'resources/assets/css/components/lease-agreement-content.css') }}
@endonce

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

@once
    {{ module_vite('build-ui', 'resources/assets/js/components/lease-agreement-content.js') }}
@endonce
