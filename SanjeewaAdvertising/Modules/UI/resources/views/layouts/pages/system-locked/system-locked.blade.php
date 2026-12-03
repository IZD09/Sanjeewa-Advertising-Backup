<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>System Temporarily Locked - Orytingo</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
            background: radial-gradient(circle at top right, #1e293b 0%, #090d16 58%, #04060b 100%);
            color: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
        }
        .lock-card {
            width: 100%;
            max-width: 600px;
            background: rgba(15, 23, 42, 0.92);
            border: 1px solid rgba(148, 163, 184, 0.22);
            border-radius: 22px;
            padding: 32px 30px;
            box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
        }
        .lock-brand {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            margin-bottom: 22px;
        }
        .lock-brand-left {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .lock-brand img {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            object-fit: cover;
            border: 1px solid rgba(255, 255, 255, 0.14);
        }
        .lock-brand strong {
            display: block;
            font-size: 17px;
            letter-spacing: 0.04em;
        }
        .lock-brand span {
            font-size: 11.5px;
            color: #94a3b8;
        }
        .lock-badge {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 6px 13px;
            border-radius: 999px;
            background: rgba(239, 68, 68, 0.16);
            border: 1px solid rgba(239, 68, 68, 0.4);
            color: #fca5a5;
            font-size: 12px;
            font-weight: 700;
        }
        h1 {
            margin: 0 0 10px;
            font-size: 24px;
            font-weight: 800;
            line-height: 1.25;
        }
        .lock-msg {
            margin: 0 0 10px;
            font-size: 13.5px;
            line-height: 1.65;
            color: #cbd5e1;
        }
        .lock-msg-si {
            margin: 0 0 20px;
            font-size: 13px;
            line-height: 1.7;
            color: #94a3b8;
        }
        .lock-meta {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-bottom: 20px;
        }
        .lock-meta-box {
            padding: 13px 15px;
            border-radius: 12px;
            background: rgba(30, 41, 59, 0.72);
            border: 1px solid rgba(148, 163, 184, 0.18);
        }
        .lock-meta-box small {
            display: block;
            font-size: 11px;
            color: #94a3b8;
            margin-bottom: 4px;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .lock-meta-box strong {
            font-size: 13.5px;
            color: #f8fafc;
        }
        .lock-safe-note {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 11px 14px;
            border-radius: 11px;
            background: rgba(16, 185, 129, 0.12);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #6ee7b7;
            font-size: 12.5px;
            margin-bottom: 20px;
        }
        .unlock-details {
            border-top: 1px solid rgba(148, 163, 184, 0.2);
            padding-top: 16px;
        }
        .unlock-details summary {
            cursor: pointer;
            font-size: 13px;
            font-weight: 700;
            color: #60a5fa;
            list-style: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .unlock-form {
            margin-top: 14px;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .unlock-form label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 5px;
        }
        .unlock-form input {
            width: 100%;
            height: 44px;
            padding: 0 13px;
            border-radius: 10px;
            border: 1px solid rgba(148, 163, 184, 0.3);
            background: rgba(15, 23, 42, 0.9);
            color: #f8fafc;
            font: inherit;
            font-size: 13.5px;
        }
        .unlock-form button {
            height: 44px;
            border: none;
            border-radius: 10px;
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: #ffffff;
            font: inherit;
            font-size: 13.5px;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        .unlock-error {
            padding: 10px 12px;
            border-radius: 9px;
            background: rgba(239, 68, 68, 0.16);
            border: 1px solid rgba(239, 68, 68, 0.4);
            color: #fecaca;
            font-size: 12.5px;
        }
        .lock-footer {
            margin-top: 20px;
            font-size: 11.5px;
            color: #64748b;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px;
        }
        @media (max-width: 600px) {
            .lock-meta { grid-template-columns: 1fr; }
            .lock-card { padding: 24px 20px; }
        }
    </style>
</head>
<body>
    <main class="lock-card">
        <div class="lock-brand">
            <div class="lock-brand-left">
                <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo Logo">
                <div>
                    <strong>ORYTINGO</strong>
                    <span>Code. Innovate. Elevate</span>
                </div>
            </div>
            <span class="lock-badge">
                <i class="fa-solid fa-lock" aria-hidden="true"></i>
                System Locked
            </span>
        </div>

        <h1>{{ $licenseState['lock_title'] ?: 'System Temporarily Locked' }}</h1>
        <p class="lock-msg">
            @if(!empty($licenseState['lock_message']))
                {{ $licenseState['lock_message'] }}
            @else
                The {{ $licenseState['grace_days'] ?? 14 }}-day grace period for your monthly software license payment (due <strong>{{ $licenseState['due_date'] ?? 'N/A' }}</strong>) has expired. Access will be restored immediately after all outstanding payments are settled.
            @endif
        </p>
        <p class="lock-msg-si">
            නියමිත ගෙවීම් දිනයේ සිට දින 14ක් ඇතුළත මාසික ගෙවීම සිදු නොකළ බැවින් පද්ධතිය තාවකාලිකව Lock කර ඇත. සියලුම හිඟ මුදල් ගෙවීමෙන් පසු පද්ධතිය වහාම නැවත සක්‍රිය කරනු ලැබේ.
        </p>

        <div class="lock-safe-note">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>All your business orders, inventory, and financial records remain 100% safe and untouched.</span>
        </div>

        <div class="lock-meta">
            <div class="lock-meta-box">
                <small>Orytingo Support Phone</small>
                <strong>{{ $licenseState['support_phone'] }}</strong>
            </div>
            <div class="lock-meta-box">
                <small>Billing Email</small>
                <strong>{{ $licenseState['support_email'] }}</strong>
            </div>
        </div>

        <details class="unlock-details" {{ $errors->any() ? 'open' : '' }}>
            <summary>
                <i class="fa-solid fa-key" aria-hidden="true"></i>
                <span>Orytingo Reactivation / Unlock</span>
            </summary>

            <form class="unlock-form" method="POST" action="{{ route('ui.system-locked.unlock') }}" data-turbo="false">
                @csrf

                @if($errors->any())
                    <div class="unlock-error" role="alert">{{ $errors->first() }}</div>
                @endif

                <div>
                    <label for="unlockKeyInput">Orytingo Unlock Code / Master Key</label>
                    <input
                        id="unlockKeyInput"
                        name="unlock_key"
                        type="password"
                        placeholder="Enter unlock code (e.g. ORY-XXXX-XXXX)"
                        autocomplete="off"
                        required
                    >
                </div>

                <div>
                    <label for="nextDueDateInput">Next Monthly Due Date</label>
                    <input
                        id="nextDueDateInput"
                        name="next_due_date"
                        type="date"
                        value="{{ old('next_due_date', $defaultNextDueDate) }}"
                        required
                    >
                </div>

                <button type="submit">
                    <i class="fa-solid fa-lock-open" aria-hidden="true"></i>
                    <span>Verify &amp; Reactivate System</span>
                </button>
            </form>
        </details>

        <div class="lock-footer">
            <span>&copy; {{ date('Y') }} <strong>Orytingo</strong> &middot; Software License Clause 06</span>
            <span>Automated Payment Gateway Coming Soon</span>
        </div>
    </main>
</body>
</html>
