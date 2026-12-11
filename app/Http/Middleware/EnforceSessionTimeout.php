<?php

namespace App\Http\Middleware;

use App\Models\SystemSetting;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnforceSessionTimeout
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()) {
            return $next($request);
        }

        $minutes = (int) (SystemSetting::where('key', 'session_timeout_minutes')->value('value') ?? 120);
        $lastActivity = (int) $request->session()->get('aquamap_last_activity', time());

        if (time() - $lastActivity > $minutes * 60) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors(['email' => 'Your session expired due to inactivity.']);
        }

        $request->session()->put('aquamap_last_activity', time());

        return $next($request);
    }
}
