<?php

namespace App\Listeners;

use Laravel\Fortify\Events\TwoFactorAuthenticationEvent;

class MarkFirstTwoFactorVerificationComplete
{
    public function handle(TwoFactorAuthenticationEvent $event): void
    {
        if ($event->user->two_factor_login_verified_at === null) {
            $event->user->forceFill([
                'two_factor_login_verified_at' => now(),
            ])->save();
        }
    }
}
