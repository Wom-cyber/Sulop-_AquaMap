<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWaterAccountVerified
{
    /**
     * Require consumers to link an official water account before portal access.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user?->hasRole('consumer')
            && $user->consumer?->account_verified_at === null
        ) {
            return to_route('consumer.account-verification.show');
        }

        return $next($request);
    }
}
