<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ConfirmUserActionRequest;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);

        $validated = $request->validate([
            'view' => ['nullable', Rule::in(['active', 'trash'])],
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in(['super_admin', 'staff', 'consumer'])],
            'status' => ['nullable', Rule::in(['active', 'inactive', 'suspended', 'pending'])],
            'sort' => ['nullable', Rule::in(['name', 'email', 'role', 'account_status', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);
        $view = $validated['view'] ?? 'active';
        $search = trim($validated['search'] ?? '');
        $sort = $validated['sort'] ?? 'created_at';
        $direction = $validated['direction'] ?? 'desc';
        $filters = [
            'search' => $search,
            'role' => $validated['role'] ?? '',
            'status' => $validated['status'] ?? '',
            'view' => $view,
            'sort' => $sort,
            'direction' => $direction,
        ];
        $pendingConsumerUsers = static function ($query): void {
            $query->where('role', 'consumer')
                ->where(fn ($query) => $query
                    ->whereDoesntHave('consumer')
                    ->orWhereHas('consumer', fn ($consumerQuery) => $consumerQuery->whereNull('account_verified_at')));
        };

        $users = User::query()
            ->with('consumer:id,user_id,account_verified_at')
            ->when($view === 'trash', fn ($query) => $query->onlyTrashed())
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->when($filters['role'] !== '', fn ($query) => $query->where('role', $filters['role']))
            ->when($filters['status'] === 'pending', fn ($query) => $query->where($pendingConsumerUsers))
            ->when(in_array($filters['status'], ['active', 'inactive', 'suspended'], true),
                fn ($query) => $query->where('account_status', $filters['status']))
            ->orderBy($sort, $direction)
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'view' => $view,
            'counts' => [
                'total' => User::query()->count(),
                'active' => User::query()->where('account_status', 'active')->count(),
                'inactive' => User::query()->whereIn('account_status', ['inactive', 'suspended'])->count(),
                'pending' => User::query()->where($pendingConsumerUsers)->count(),
                'trash' => User::onlyTrashed()->count(),
            ],
            'filters' => $filters,
            'currentUserId' => $request->user()->id,
            'roles' => ['super_admin', 'staff', 'consumer'],
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $data = $request->validated();
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'account_status' => 'active',
            'force_password_change' => true,
            'temporary_password_expires_at' => now()->addHour(),
        ]);
        if (in_array($data['role'], ['super_admin', 'staff'], true)) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }
        $user->assignRole($data['role']);

        activity()->causedBy($request->user())->performedOn($user)->event('created')->log('Super Admin created user');

        return back()->with('success', 'User created successfully.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $data = $request->safe()->only(['name', 'email', 'role', 'account_status']);
        if ($user->id === $request->user()->id
            && (($data['account_status'] ?? $user->account_status) !== 'active'
                || ($data['role'] ?? $user->role) !== 'super_admin')) {
            return back()->withErrors([
                'account_status' => 'You cannot deactivate your own account or remove your Super Admin access.',
            ]);
        }

        $user->update($data);

        if (isset($data['role'])) {
            $user->syncRoles([$data['role']]);
        }

        activity()->causedBy($request->user())->performedOn($user)->event('updated')->log('Super Admin updated user');

        return back()->with('success', 'User updated successfully.');
    }

    public function destroy(ConfirmUserActionRequest $request, User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);
        abort_if($user->id === $request->user()->id, 422, 'You cannot move your own account to Trash.');

        DB::transaction(function () use ($request, $user) {
            $user->delete();

            activity()
                ->causedBy($request->user())
                ->performedOn($user)
                ->event('deleted')
                ->log('Super Admin moved user to Trash');
        });

        return back()->with('success', 'User moved to Trash. You can restore the account later.');
    }

    public function restore(ConfirmUserActionRequest $request, User $user): RedirectResponse
    {
        abort_unless($user->trashed(), 404);
        Gate::authorize('restore', $user);

        DB::transaction(function () use ($request, $user) {
            $user->restore();
            $user->forceFill(['account_status' => 'inactive'])->save();

            activity()
                ->causedBy($request->user())
                ->performedOn($user)
                ->event('restored')
                ->log('Super Admin restored user from Trash; account remains inactive');
        });

        return back()->with('success', 'User restored. Activate the account separately when appropriate.');
    }
}
