<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\User;
use App\Services\SensitiveTotpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', User::class);

        return Inertia::render('admin/users/index', [
            'users' => User::query()->with('roles:id,name')->latest()->paginate(20),
            'roles' => ['super_admin', 'staff', 'consumer'],
        ]);
    }

    public function store(StoreUserRequest $request, SensitiveTotpService $totp): RedirectResponse
    {
        Gate::authorize('create', User::class);

        if (! $totp->verify($request->user(), $request->string('totp_code')->toString(), 'create-user')) {
            return back()->withErrors(['totp_code' => 'The authentication code is invalid or has already been used.']);
        }

        $data = $request->validated();
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'account_status' => 'active',
        ]);
        $user->assignRole($data['role']);

        activity()->causedBy($request->user())->performedOn($user)->event('created')->log('Super Admin created user');

        return back()->with('success', 'User created successfully.');
    }

    public function update(UpdateUserRequest $request, User $user, SensitiveTotpService $totp): RedirectResponse
    {
        Gate::authorize('update', $user);

        if (! $totp->verify($request->user(), $request->string('totp_code')->toString(), 'update-user-role')) {
            return back()->withErrors(['totp_code' => 'The authentication code is invalid or has already been used.']);
        }

        $data = $request->safe()->only(['name', 'email', 'role', 'account_status']);
        $user->update($data);

        if (isset($data['role'])) {
            $user->syncRoles([$data['role']]);
        }

        activity()->causedBy($request->user())->performedOn($user)->event('updated')->log('Super Admin updated user');

        return back()->with('success', 'User updated successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);
        abort_if($user->id === request()->user()->id, 422, 'You cannot delete your own account.');
        $user->delete();

        return back()->with('success', 'User deleted successfully.');
    }
}
