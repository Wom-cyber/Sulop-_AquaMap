<?php

namespace App\Policies;

use App\Models\User;

class ReportPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['super_admin', 'staff']);
    }
}
