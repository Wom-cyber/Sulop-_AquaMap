<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConfirmConsumerPasswordResetRequest;
use App\Models\Consumer;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class ConsumerPasswordResetController extends Controller
{
    public function reset(ConfirmConsumerPasswordResetRequest $request, Consumer $consumer): RedirectResponse
    {
        $user = $consumer->user;
        abort_if(! $user, 404);

        return $this->issueTemporaryPassword($request, $user, $consumer);
    }

    public function resetUser(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);
        abort_unless($user->role === 'consumer', 404);

        return $this->issueTemporaryPassword($request, $user, $user->consumer);
    }

    private function issueTemporaryPassword(Request $request, User $user, ?Consumer $consumer): RedirectResponse
    {
        $temporaryPassword = Str::random(16).'A1!';

        $user->forceFill([
            'password' => Hash::make($temporaryPassword),
            'force_password_change' => true,
            'temporary_password_expires_at' => now()->addHour(),
        ])->save();

        activity()
            ->causedBy($request->user())
            ->performedOn($user)
            ->event('password_reset')
            ->withProperties(['consumer_id' => $consumer?->id])
            ->log('Consumer temporary password reset');

        return back()->with('temporaryPassword', $temporaryPassword);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $request->user()->forceFill([
            'password' => Hash::make($validated['password']),
            'force_password_change' => false,
            'temporary_password_expires_at' => null,
        ])->save();

        activity()
            ->causedBy($request->user())
            ->performedOn($request->user())
            ->event('password_changed')
            ->log('Forced password change completed');

        return redirect()->route('dashboard');
    }
}
