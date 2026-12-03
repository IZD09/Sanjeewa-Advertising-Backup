<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Orytingo Main Controller</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    {{ module_vite('build-ui', 'resources/assets/css/orytingo-control.css') }}
</head>
<body class="ory-body">
    <header class="ory-topbar">
        <div class="ory-topbar-left">
            <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo">
            <div>
                <strong>ORYTINGO MAIN CONTROLLER</strong>
                <span>Sanjeewa Advertising &middot; Platform Control Center</span>
            </div>
        </div>

        <div class="ory-topbar-right">
            @php
                $statusClass = $licenseState['is_locked'] ? 'locked' : ($licenseState['status'] === 'grace' ? 'grace' : 'active');
                $statusLabel = $licenseState['is_locked'] ? 'Application Locked' : ($licenseState['status'] === 'grace' ? 'Grace Period (' . $licenseState['remaining_days'] . 'd left)' : 'License Active');
            @endphp
            <span class="ory-status-pill {{ $statusClass }}">
                <i class="fa-solid {{ $licenseState['is_locked'] ? 'fa-lock' : ($licenseState['status'] === 'grace' ? 'fa-clock' : 'fa-circle-check') }}"></i>
                {{ $statusLabel }}
            </span>

            <span class="ory-user-pill">
                <i class="fa-solid fa-user-shield"></i>
                {{ $controller->username }}
            </span>

            <form method="POST" action="{{ route('orytingo.logout') }}" data-turbo="false">
                @csrf
                <button type="submit" class="ory-btn ory-btn-ghost">
                    <i class="fa-solid fa-right-from-bracket"></i>
                    <span>Sign Out</span>
                </button>
            </form>
        </div>
    </header>

    <main class="ory-container">
        @if(session('status'))
            <div class="ory-alert ory-alert-success" role="status">
                <i class="fa-solid fa-circle-check"></i>
                <span>{{ session('status') }}</span>
            </div>
        @endif

        @if($errors->any())
            <div class="ory-alert ory-alert-error" role="alert">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>{{ $errors->first() }}</span>
            </div>
        @endif

        <!-- Preview Banner (hidden until Preview clicked) -->
        <div class="ory-preview-bar" id="oryPreviewBar" hidden>
            <div>
                <i class="fa-solid fa-wand-magic-sparkles"></i>
                <span>Live Preview Active: <strong id="oryPreviewName">Animation</strong></span>
            </div>
            <button type="button" class="ory-btn ory-btn-danger-sm" id="oryStopPreviewBtn">
                <i class="fa-solid fa-stop"></i> Stop Preview
            </button>
        </div>

        <!-- Tabs Navigation -->
        <nav class="ory-tabs" role="tablist">
            <button type="button" class="ory-tab active" data-ory-tab="license">
                <i class="fa-solid fa-lock"></i>
                <span>License &amp; Lock Control</span>
            </button>
            <button type="button" class="ory-tab" data-ory-tab="animations">
                <i class="fa-solid fa-snowflake"></i>
                <span>Seasonal Animations</span>
            </button>
            <button type="button" class="ory-tab" data-ory-tab="logs">
                <i class="fa-solid fa-clock-rotate-left"></i>
                <span>Audit Logs ({{ $logs->count() }})</span>
            </button>
        </nav>

        <!-- TAB 1: LICENSE & LOCK CONTROL -->
        <section class="ory-pane active" id="oryPane-license">
            <div class="ory-grid-2">
                <!-- Card 1: Instant Lock / Unlock Switch -->
                <div class="ory-card">
                    <div class="ory-card-head">
                        <div>
                            <h2><i class="fa-solid fa-power-off"></i> Application Lock Switch</h2>
                            <p>Lock the client application immediately if monthly payment is overdue, or unlock it at any time.</p>
                        </div>
                        <span class="ory-status-pill {{ $statusClass }}">{{ strtoupper($licenseState['status']) }}</span>
                    </div>

                    <div class="ory-metrics-row">
                        <div class="ory-metric">
                            <small>Next Due Date</small>
                            <strong>{{ $licenseState['due_date'] ?: 'Not Set' }}</strong>
                        </div>
                        <div class="ory-metric">
                            <small>Grace Period</small>
                            <strong>{{ $licenseState['grace_days'] }} Days</strong>
                        </div>
                        <div class="ory-metric">
                            <small>Monthly Fee</small>
                            <strong>LKR {{ number_format((float) ($licenseState['monthly_fee'] ?? 0), 2) }}</strong>
                        </div>
                    </div>

                    <div class="ory-lock-actions">
                        @if($licenseState['is_locked'])
                            <form method="POST" action="{{ route('orytingo.control.license.lock') }}" data-turbo="false">
                                @csrf
                                <input type="hidden" name="is_manually_locked" value="0">
                                <button type="submit" class="ory-btn ory-btn-success ory-btn-full">
                                    <i class="fa-solid fa-lock-open"></i>
                                    <span>Unlock Application Now</span>
                                </button>
                            </form>
                        @else
                            <form method="POST" action="{{ route('orytingo.control.license.lock') }}" data-turbo="false">
                                @csrf
                                <input type="hidden" name="is_manually_locked" value="1">
                                <button type="submit" class="ory-btn ory-btn-danger ory-btn-full">
                                    <i class="fa-solid fa-lock"></i>
                                    <span>Lock Application Immediately</span>
                                </button>
                            </form>
                        @endif
                    </div>

                    <div class="ory-code-box">
                        <div>
                            <small>Active Monthly One-Time Unlock Code</small>
                            <code id="oryUnlockCodeText">{{ $monthlyUnlockCode }}</code>
                        </div>
                        <button type="button" class="ory-btn ory-btn-ghost" data-copy-target="#oryUnlockCodeText">
                            <i class="fa-regular fa-copy"></i> Copy
                        </button>
                    </div>
                </div>

                <!-- Card 2: Record Monthly Payment -->
                <div class="ory-card">
                    <div class="ory-card-head">
                        <div>
                            <h2><i class="fa-solid fa-credit-card"></i> Record Monthly Payment</h2>
                            <p>Recording a payment clears any active lock and advances the next due date automatically.</p>
                        </div>
                    </div>

                    <form method="POST" action="{{ route('orytingo.control.license.payment') }}" class="ory-form" data-turbo="false">
                        @csrf
                        <div class="ory-field">
                            <label for="nextDueDate">Next Monthly Due Date</label>
                            <input id="nextDueDate" name="next_due_date" type="date" value="{{ $defaultNextDueDate }}" required>
                        </div>
                        <div class="ory-field">
                            <label for="paymentRef">Payment Reference / Receipt #</label>
                            <input id="paymentRef" name="payment_reference" type="text" placeholder="e.g. BANK-SLIP-2026-12">
                        </div>
                        <button type="submit" class="ory-btn ory-btn-primary ory-btn-full">
                            <i class="fa-solid fa-check-double"></i>
                            <span>Mark Monthly Payment Received</span>
                        </button>
                    </form>

                    @if(!empty($licenseState['last_paid_at']))
                        <div class="ory-last-paid">
                            <i class="fa-solid fa-receipt"></i>
                            <span>Last paid: <strong>{{ \Illuminate\Support\Carbon::parse($licenseState['last_paid_at'])->format('Y-m-d H:i') }}</strong> ({{ $licenseState['last_payment_reference'] ?: 'No Ref' }})</span>
                        </div>
                    @endif
                </div>
            </div>

            <!-- Card 3: Billing & Lock Screen Configuration -->
            <div class="ory-card ory-mt-20">
                <div class="ory-card-head">
                    <div>
                        <h2><i class="fa-solid fa-sliders"></i> Billing Schedule &amp; Lock Screen Message</h2>
                        <p>Customize the monthly due date, grace period duration, and the message shown when locked.</p>
                    </div>
                </div>

                <form method="POST" action="{{ route('orytingo.control.license.settings') }}" class="ory-form" data-turbo="false">
                    @csrf
                    <div class="ory-grid-3">
                        <div class="ory-field">
                            <label for="cfgDueDate">Due Date</label>
                            <input id="cfgDueDate" name="due_date" type="date" value="{{ $licenseState['due_date'] }}">
                        </div>
                        <div class="ory-field">
                            <label for="cfgGraceDays">Grace Days (1–60)</label>
                            <input id="cfgGraceDays" name="grace_days" type="number" min="1" max="60" value="{{ $licenseState['grace_days'] }}" required>
                        </div>
                        <div class="ory-field">
                            <label for="cfgMonthlyFee">Monthly License Fee (LKR)</label>
                            <input id="cfgMonthlyFee" name="monthly_fee" type="number" step="0.01" min="0" value="{{ $licenseState['monthly_fee'] ?? 0 }}">
                        </div>
                    </div>

                    <div class="ory-field">
                        <label for="cfgLockTitle">Custom Lock Screen Title</label>
                        <input id="cfgLockTitle" name="lock_title" type="text" value="{{ $licenseState['lock_title'] }}" placeholder="System Temporarily Locked">
                    </div>

                    <div class="ory-field">
                        <label for="cfgLockMessage">Custom Lock Screen Message</label>
                        <textarea id="cfgLockMessage" name="lock_message" rows="3" placeholder="Your monthly software license payment is overdue...">{{ $licenseState['lock_message'] }}</textarea>
                    </div>

                    <div class="ory-form-actions">
                        <button type="submit" class="ory-btn ory-btn-primary">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span>Save License Configuration</span>
                        </button>
                    </div>
                </form>
            </div>
        </section>

        <!-- TAB 2: SEASONAL ANIMATIONS -->
        <section class="ory-pane" id="oryPane-animations">
            <div class="ory-anim-summary">
                <div class="ory-metric">
                    <small>Active on Login Pages</small>
                    <strong>{{ $activeLoginAnimation['name'] ?? 'None' }}</strong>
                </div>
                <div class="ory-metric">
                    <small>Active Inside Application</small>
                    <strong>{{ $activeAppAnimation['name'] ?? 'None' }}</strong>
                </div>
            </div>

            <div class="ory-grid-2">
                @foreach($animations as $anim)
                    @php
                        $iconMap = [
                            'christmas_snow' => 'fa-snowflake',
                            'vesak_lanterns' => 'fa-lantern',
                            'new_year_fireworks' => 'fa-wand-sparkles',
                            'avurudu_festive' => 'fa-sun',
                        ];
                        $iconClass = $iconMap[$anim->code] ?? 'fa-sparkles';
                        if ($iconClass === 'fa-lantern') {
                            $iconClass = 'fa-fire-flame-curved';
                        }
                        $isLiveNow = $anim->isActiveForDate();
                    @endphp
                    <div class="ory-card ory-anim-card">
                        <div class="ory-card-head">
                            <div>
                                <h2>
                                    <i class="fa-solid {{ $iconClass }}"></i>
                                    {{ $anim->name }}
                                </h2>
                                <p>{{ $anim->description }}</p>
                            </div>
                            <span class="ory-status-pill {{ $isLiveNow ? 'active' : 'muted' }}">
                                {{ $isLiveNow ? 'LIVE NOW' : 'STANDBY' }}
                            </span>
                        </div>

                        <form method="POST" action="{{ route('orytingo.control.animations.update', $anim) }}" class="ory-form" data-turbo="false">
                            @csrf
                            <div class="ory-toggle-row">
                                <label class="ory-switch">
                                    <input type="hidden" name="is_enabled" value="0">
                                    <input type="checkbox" name="is_enabled" value="1" {{ $anim->is_enabled ? 'checked' : '' }}>
                                    <span>Force Enable Now</span>
                                </label>
                                <label class="ory-switch">
                                    <input type="hidden" name="auto_schedule" value="0">
                                    <input type="checkbox" name="auto_schedule" value="1" {{ $anim->auto_schedule ? 'checked' : '' }}>
                                    <span>Auto-Schedule by Date</span>
                                </label>
                            </div>

                            <div class="ory-grid-3">
                                <div class="ory-field">
                                    <label>Start (MM-DD)</label>
                                    <input name="start_month_day" type="text" value="{{ $anim->start_month_day }}" placeholder="12-01" maxlength="5">
                                </div>
                                <div class="ory-field">
                                    <label>End (MM-DD)</label>
                                    <input name="end_month_day" type="text" value="{{ $anim->end_month_day }}" placeholder="01-05" maxlength="5">
                                </div>
                                <div class="ory-field">
                                    <label>Intensity</label>
                                    <select name="intensity" class="ory-intensity-select">
                                        <option value="low" {{ $anim->intensity === 'low' ? 'selected' : '' }}>Low (Subtle)</option>
                                        <option value="medium" {{ $anim->intensity === 'medium' ? 'selected' : '' }}>Medium</option>
                                        <option value="high" {{ $anim->intensity === 'high' ? 'selected' : '' }}>High (Festive)</option>
                                    </select>
                                </div>
                            </div>

                            <div class="ory-toggle-row">
                                <label class="ory-switch">
                                    <input type="hidden" name="show_on_login" value="0">
                                    <input type="checkbox" name="show_on_login" value="1" {{ $anim->show_on_login ? 'checked' : '' }}>
                                    <span>Show on Login Pages</span>
                                </label>
                                <label class="ory-switch">
                                    <input type="hidden" name="show_on_app" value="0">
                                    <input type="checkbox" name="show_on_app" value="1" {{ $anim->show_on_app ? 'checked' : '' }}>
                                    <span>Show Inside App</span>
                                </label>
                            </div>

                            <div class="ory-card-actions">
                                <button
                                    type="button"
                                    class="ory-btn ory-btn-ghost"
                                    data-preview-animation="{{ $anim->code }}"
                                    data-preview-name="{{ $anim->name }}"
                                >
                                    <i class="fa-solid fa-play"></i> Live Preview
                                </button>
                                <button type="submit" class="ory-btn ory-btn-primary">
                                    <i class="fa-solid fa-floppy-disk"></i> Save Preset
                                </button>
                            </div>
                        </form>
                    </div>
                @endforeach
            </div>
        </section>

        <!-- TAB 3: AUDIT LOGS -->
        <section class="ory-pane" id="oryPane-logs">
            <div class="ory-card">
                <div class="ory-card-head">
                    <div>
                        <h2><i class="fa-solid fa-clock-rotate-left"></i> Main Controller Audit Trail</h2>
                        <p>Recent lock/unlock actions, monthly payment recordings, and seasonal animation changes.</p>
                    </div>
                </div>

                <div class="ory-table-wrap">
                    <table class="ory-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Controller</th>
                                <th>Action</th>
                                <th>Summary</th>
                                <th>IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($logs as $log)
                                <tr>
                                    <td>{{ $log->created_at?->format('Y-m-d H:i:s') }}</td>
                                    <td>{{ $log->controller?->username ?? 'system' }}</td>
                                    <td><span class="ory-action-badge">{{ $log->action }}</span></td>
                                    <td>{{ $log->summary }}</td>
                                    <td><code>{{ $log->ip_address ?? '-' }}</code></td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" class="ory-empty">No audit logs recorded yet.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    </main>

    {{ module_vite('build-ui', 'resources/assets/js/components/seasonal-animations.js') }}
    {{ module_vite('build-ui', 'resources/assets/js/orytingo-control.js') }}
</body>
</html>
