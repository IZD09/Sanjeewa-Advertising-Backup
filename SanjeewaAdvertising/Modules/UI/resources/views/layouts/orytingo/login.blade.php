<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Orytingo Main Controller — Sign In</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    {{ module_vite('build-ui', 'resources/assets/css/orytingo-control.css') }}
</head>
<body class="ory-body ory-login-body">
    <main class="ory-login-card">
        <div class="ory-login-brand">
            <img src="{{ asset('uploads/branding/orytingo_logo.jpg') }}" alt="Orytingo">
            <div>
                <span class="ory-chip"><i class="fa-solid fa-shield-halved"></i> Main Controller</span>
                <h1>Orytingo Control Center</h1>
                <p>Software Owner Portal &middot; License &amp; Seasonal Controls</p>
            </div>
        </div>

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

        <form method="POST" action="{{ route('orytingo.login.submit') }}" class="ory-form" data-turbo="false">
            @csrf

            <div class="ory-field">
                <label for="oryUsername">Controller Username or Email</label>
                <div class="ory-input-wrap">
                    <i class="fa-solid fa-user-shield"></i>
                    <input
                        id="oryUsername"
                        name="username"
                        type="text"
                        value="{{ old('username') }}"
                        placeholder="orytingo"
                        autocomplete="username"
                        required
                        autofocus
                    >
                </div>
            </div>

            <div class="ory-field">
                <label for="oryPassword">Master Password</label>
                <div class="ory-input-wrap">
                    <i class="fa-solid fa-key"></i>
                    <input
                        id="oryPassword"
                        name="password"
                        type="password"
                        placeholder="Enter controller password"
                        autocomplete="current-password"
                        required
                    >
                    <button type="button" class="ory-eye-btn" data-toggle-password="#oryPassword" aria-label="Toggle password visibility">
                        <i class="fa-regular fa-eye"></i>
                    </button>
                </div>
            </div>

            <button type="submit" class="ory-btn ory-btn-primary ory-btn-full">
                <i class="fa-solid fa-arrow-right-to-bracket"></i>
                <span>Access Control Center</span>
            </button>
        </form>

        <div class="ory-login-footer">
            <span>Isolated Owner Guard &middot; Bypasses Application Lock</span>
            <span>&copy; {{ date('Y') }} Orytingo</span>
        </div>
    </main>

    {{ module_vite('build-ui', 'resources/assets/js/orytingo-control.js') }}
</body>
</html>
