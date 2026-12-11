<?php

namespace App\Policies;

use App\Models\User;

class GcashPaymentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    public function update(User $user, mixed $model): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }
}
