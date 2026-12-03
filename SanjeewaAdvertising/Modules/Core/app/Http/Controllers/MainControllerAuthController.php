<?php

namespace Modules\Core\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Modules\Core\Models\PlatformController;
use Modules\Core\Models\SystemControlLog;

class MainControllerAuthController extends BaseApiController
{
    /**
     * Display the dedicated Orytingo Main Controller login page.
     */
    public function showLogin(): View|RedirectResponse
    {
        if (Auth::guard('controller')->check()) {
            return redirect()->route('orytingo.control');
        }

        return view('ui::layouts.orytingo.login');
    }

    /**
     * Authenticate an Orytingo platform controller account.
     */
    public function login(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'username' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'max:120'],
        ]);

        $identifier = strtolower(trim((string) $validated['username']));

        /** @var PlatformController|null $controller */
        $controller = PlatformController::query()
            ->where('username', $identifier)
            ->orWhere('email', $identifier)
            ->first();

        if (! $controller || ! Hash::check((string) $validated['password'], $controller->password)) {
            return back()
                ->withInput($request->only('username'))
                ->withErrors(['username' => 'Invalid Orytingo controller credentials.']);
        }

        if (! $controller->is_active) {
            return back()
                ->withInput($request->only('username'))
                ->withErrors(['username' => 'This controller account is currently disabled.']);
        }

        Auth::guard('controller')->login($controller);
        $request->session()->regenerate();

        $controller->forceFill(['last_login_at' => now()])->save();

        SystemControlLog::query()->create([
            'platform_controller_id' => $controller->id,
            'action' => 'controller_login',
            'summary' => "Controller '{$controller->username}' signed in.",
            'payload' => ['username' => $controller->username],
            'ip_address' => $request->ip(),
            'created_at' => now(),
        ]);

        return redirect()->route('orytingo.control');
    }

    /**
     * Log out only the Orytingo controller guard without touching client sessions.
     */
    public function logout(Request $request): RedirectResponse
    {
        /** @var PlatformController|null $controller */
        $controller = Auth::guard('controller')->user();

        if ($controller) {
            SystemControlLog::query()->create([
                'platform_controller_id' => $controller->id,
                'action' => 'controller_logout',
                'summary' => "Controller '{$controller->username}' signed out.",
                'payload' => ['username' => $controller->username],
                'ip_address' => $request->ip(),
                'created_at' => now(),
            ]);
        }

        Auth::guard('controller')->logout();
        $request->session()->regenerateToken();

        return redirect()->route('orytingo.login')
            ->with('status', 'Signed out of Orytingo Main Controller.');
    }
}
