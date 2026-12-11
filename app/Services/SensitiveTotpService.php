<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use PragmaRX\Google2FA\Google2FA;

class SensitiveTotpService
{
    public function verify(User $user, string $code, string $action): bool
    {
        $limitKey = 'totp-sensitive:'.$user->id;

        if (RateLimiter::tooManyAttempts($limitKey, 5)) {
            return false;
        }

        $secret = decrypt($user->two_factor_secret);
        $valid = app(Google2FA::class)->verifyKey($secret, $code);

        if (! $valid) {
            RateLimiter::hit($limitKey, 300);

            return false;
        }

        $usedKey = 'totp-used:'.$user->id.':'.hash('sha256', $code);
        if (Cache::has($usedKey)) {
            return false;
        }

        Cache::put($usedKey, $action, 90);
        RateLimiter::clear($limitKey);

        return true;
    }
}
