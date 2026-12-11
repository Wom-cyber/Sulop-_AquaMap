<?php

namespace App\Policies;

use App\Models\User;

class MeterReadingPolicy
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

    public function delete(User $user, mixed $model): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }
}
