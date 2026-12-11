<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreConsumerRequest;
use App\Http\Requests\UpdateConsumerRequest;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Consumer::class);

        $filters = request()->only(['search', 'classification', 'account_status']);

        $consumers = Consumer::query()
            ->with(['classification:id,name', 'households.barangay:id,name', 'households.purok:id,name'])
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where(fn ($query) => $query
                ->where('account_number', 'like', "%{$search}%")
                ->orWhere('first_name', 'like', "%{$search}%")
                ->orWhere('last_name', 'like', "%{$search}%")))
            ->when($filters['classification'] ?? null, fn ($query, $classification) => $query->where('classification_id', $classification))
            ->when($filters['account_status'] ?? null, fn ($query, $status) => $query->where('account_status', $status))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('consumers/index', [
            'consumers' => $consumers,
            'filters' => $filters,
            'classifications' => ConsumerClassification::query()->where('is_active', true)->get(['id', 'name']),
        ]);
    }

    public function store(StoreConsumerRequest $request): RedirectResponse
    {
        Gate::authorize('create', Consumer::class);
        $data = $request->validated();
        $temporaryPassword = Str::random(16).'A1!';

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($temporaryPassword),
            'role' => 'consumer',
            'account_status' => $data['account_status'],
            'force_password_change' => true,
            'temporary_password_expires_at' => now()->addHours(24),
        ]);
        $user->assignRole('consumer');

        $maximum = (int) Consumer::query()->max('id');
        $consumer = Consumer::create([
            'user_id' => $user->id,
            'account_number' => sprintf('ACC-%04d', $maximum + 1),
            'first_name' => $data['first_name'],
            'middle_name' => $data['middle_name'] ?? null,
            'last_name' => $data['last_name'],
            'phone' => $data['phone'] ?? null,
            'classification_id' => $data['classification_id'],
            'account_status' => $data['account_status'],
            'activated_at' => now(),
        ]);

        activity()->causedBy($request->user())->performedOn($consumer)->event('created')->log('Staff created consumer');

        return back()->with([
            'success' => 'Consumer created successfully.',
            'temporaryPassword' => $temporaryPassword,
        ]);
    }

    public function update(UpdateConsumerRequest $request, Consumer $consumer): RedirectResponse
    {
        Gate::authorize('update', $consumer);
        $data = $request->validated();

        if (isset($data['name'], $data['email']) && $consumer->user) {
            $consumer->user->update([
                'name' => $data['name'],
                'email' => $data['email'],
                'account_status' => $data['account_status'] ?? $consumer->account_status,
            ]);
        }

        $consumer->update(array_filter([
            'first_name' => $data['first_name'] ?? null,
            'middle_name' => $data['middle_name'] ?? null,
            'last_name' => $data['last_name'] ?? null,
            'phone' => $data['phone'] ?? null,
            'classification_id' => $data['classification_id'] ?? null,
            'account_status' => $data['account_status'] ?? null,
        ], fn ($value) => $value !== null));

        activity()->causedBy($request->user())->performedOn($consumer)->event('updated')->log('Staff updated consumer');

        return back()->with('success', 'Consumer updated successfully.');
    }

    public function destroy(Consumer $consumer): RedirectResponse
    {
        Gate::authorize('delete', $consumer);
        $consumer->delete();

        return back()->with('success', 'Consumer deleted successfully.');
    }
}
