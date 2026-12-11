<?php

namespace App\Policies;

use App\Models\User;

class BillPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff', 'consumer']);
    }

    public function view(User $user, mixed $model): bool
    {
        if ($user->hasAnyRole(['super_admin', 'staff'])) {
            return true;
        }

        return $model->household?->consumer?->user_id === $user->id;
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
        return $user->hasRole('super_admin');
    }
}
