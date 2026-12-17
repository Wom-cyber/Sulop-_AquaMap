<?php

namespace App\Policies;

use App\Models\User;

class SuperAdminPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('super_admin');
    }

    public function view(User $user, mixed $model): bool
    {
        return $user->hasRole('super_admin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('super_admin');
    }

    public function update(User $user, mixed $model): bool
    {
        return $user->hasRole('super_admin');
    }

    public function delete(User $user, mixed $model): bool
    {
        return $user->hasRole('super_admin');
    }

    public function restore(User $user, mixed $model): bool
    {
        return $user->hasRole('super_admin');
    }
}
