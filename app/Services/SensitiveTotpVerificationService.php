<?php

namespace App\Services;

use App\Exceptions\SensitiveTotpException;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use PragmaRX\Google2FA\Google2FA;

class SensitiveTotpVerificationService
{
    private const MAX_ATTEMPTS = 5;

    private const DECAY_SECONDS = 300;

    private const VERIFICATION_WINDOW = 1;

    public function __construct(
        private readonly Google2FA $google2fa,
    ) {}

    public function verifyAndConsume(User $user, string $code, ?string $ipAddress): void
    {
        DB::transaction(function () use ($user, $code, $ipAddress): void {
            $lockedUser = User::query()
                ->lockForUpdate()
                ->findOrFail($user->getKey());
            $limiterKey = 'sensitive-totp:'.hash('sha256', $lockedUser->getKey().'|'.($ipAddress ?? ''));

            if (RateLimiter::tooManyAttempts($limiterKey, self::MAX_ATTEMPTS)) {
                throw new SensitiveTotpException(
                    'Too many authenticator attempts. Please wait five minutes before trying again.',
                );
            }

            if (! $lockedUser->two_factor_secret) {
                RateLimiter::hit($limiterKey, self::DECAY_SECONDS);

                throw new SensitiveTotpException('A current authenticator code is required.');
            }

            $verifiedWindow = $this->google2fa->verifyKeyNewer(
                decrypt($lockedUser->two_factor_secret),
                $code,
                $lockedUser->sensitive_totp_last_used_window,
                self::VERIFICATION_WINDOW,
            );

            if ($verifiedWindow === false) {
                RateLimiter::hit($limiterKey, self::DECAY_SECONDS);

                throw new SensitiveTotpException(
                    'Enter a current authenticator code. Each code can only be used once.',
                );
            }

            if ($verifiedWindow === true) {
                $verifiedWindow = $this->google2fa->getTimestamp();
            }

            $lockedUser->forceFill([
                'sensitive_totp_last_used_window' => $verifiedWindow,
            ])->save();

            RateLimiter::clear($limiterKey);
        });
    }
}
