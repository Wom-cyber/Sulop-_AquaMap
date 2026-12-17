<?php

namespace App\Policies;

use App\Models\Consumer;
use App\Models\User;

class ConsumerPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Consumer $consumer): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']) || $consumer->user_id === $user->id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Consumer $consumer): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Consumer $consumer): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Consumer $consumer): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Consumer $consumer): bool
    {
        return $user->hasRole('super_admin');
    }

    public function manageAccountVerification(User $user, Consumer $consumer): bool
    {
        return $user->hasRole('super_admin');
    }
}
