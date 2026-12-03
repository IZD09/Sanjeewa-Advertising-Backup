<?php

namespace Modules\Core\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\Core\Models\PlatformController;
use Symfony\Component\HttpFoundation\Response;

class EnsurePlatformControllerAuthenticated
{
    /**
     * Ensure the request is authenticated via the dedicated platform controller guard.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::guard('controller')->check()) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Controller authentication required.',
                ], 401);
            }

            return redirect()->route('orytingo.login');
        }

        /** @var PlatformController|null $controller */
        $controller = Auth::guard('controller')->user();

        if (! $controller || ! $controller->is_active) {
            Auth::guard('controller')->logout();

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Controller account is inactive.',
                ], 403);
            }

            return redirect()->route('orytingo.login')
                ->withErrors(['username' => 'This controller account is inactive.']);
        }

        return $next($request);
    }
}
