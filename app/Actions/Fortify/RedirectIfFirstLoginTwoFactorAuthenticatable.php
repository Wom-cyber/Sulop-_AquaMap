<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Laravel\Fortify\Actions\RedirectIfTwoFactorAuthenticatable;
use Laravel\Fortify\Fortify;

class RedirectIfFirstLoginTwoFactorAuthenticatable extends RedirectIfTwoFactorAuthenticatable
{
    public function handle($request, $next)
    {
        $user = User::query()
            ->where('email', $request->input(Fortify::username()))
            ->first();

        if ($user?->two_factor_login_verified_at !== null) {
            return $next($request);
        }

        return parent::handle($request, $next);
    }
}
