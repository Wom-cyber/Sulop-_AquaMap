<?php

namespace App\Policies;

use App\Models\ConsumerAccountVerification;
use App\Models\User;

class ConsumerAccountVerificationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('super_admin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('consumer');
    }

    public function review(User $user, ConsumerAccountVerification $verification): bool
    {
        return $user->hasRole('super_admin');
    }
}
