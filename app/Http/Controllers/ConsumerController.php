<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreConsumerRequest;
use App\Http\Requests\UpdateConsumerRequest;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Barangay;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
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

        $filters = request()->only(['search', 'classification', 'barangay', 'purok', 'account_status']);
        $view = request('view') === 'trash' ? 'trash' : 'active';
        $filters['view'] = $view;

        $consumers = Consumer::query()
            ->with(['classification:id,name'])
            ->withCount([
                'households as households_count' => fn ($query) => $query->withTrashed(),
                'serviceRequests',
            ])
            ->when($view === 'trash', fn ($query) => $query->onlyTrashed())
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where(fn ($query) => $query
                ->where('account_number', 'like', "%{$search}%")
                ->orWhere('first_name', 'like', "%{$search}%")
                ->orWhere('last_name', 'like', "%{$search}%")))
            ->when($filters['classification'] ?? null, fn ($query, $classification) => $query->where('classification_id', $classification))
            ->when($filters['barangay'] ?? null, fn ($query, $barangay) => $query->whereHas(
                'households',
                fn ($query) => $query
                    ->when($view === 'trash', fn ($query) => $query->withTrashed())
                    ->where('barangay_id', $barangay),
            ))
            ->when($filters['purok'] ?? null, fn ($query, $purok) => $query->whereHas(
                'households',
                fn ($query) => $query
                    ->when($view === 'trash', fn ($query) => $query->withTrashed())
                    ->where('purok_id', $purok),
            ))
            ->when($filters['account_status'] ?? null, fn ($query, $status) => $query->where('account_status', $status))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('consumers/index', [
            'consumers' => $consumers,
            'filters' => $filters,
            'view' => $view,
            'canPermanentlyDelete' => request()->user()->hasRole('super_admin'),
            'classifications' => ConsumerClassification::query()->where('is_active', true)->get(['id', 'name']),
            'barangays' => Barangay::query()->with('puroks:id,barangay_id,name')->get(['id', 'name']),
            'barangaySummaries' => Barangay::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code'])
                ->map(function (Barangay $barangay): array {
                    $householdCount = $barangay->households()
                        ->whereNull('deleted_at')
                        ->count();
                    $consumerCount = Consumer::query()
                        ->whereHas('households', function ($query) use ($barangay) {
                            $query->whereNull('deleted_at')
                                ->where('barangay_id', $barangay->id);
                        })
                        ->count();

                    return [
                        'id' => $barangay->id,
                        'name' => $barangay->name,
                        'code' => $barangay->code,
                        'consumer_count' => $consumerCount,
                        'household_count' => $householdCount,
                    ];
                })
                ->values(),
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

        $maximum = (int) Consumer::withTrashed()->max('id');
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

        $consumerChanges = array_filter([
            'first_name' => $data['first_name'] ?? null,
            'middle_name' => $data['middle_name'] ?? null,
            'last_name' => $data['last_name'] ?? null,
            'phone' => $data['phone'] ?? null,
            'classification_id' => $data['classification_id'] ?? null,
            'account_status' => $data['account_status'] ?? null,
        ], fn ($value) => $value !== null);

        if (($data['account_status'] ?? null) === 'active' && $consumer->account_status !== 'active') {
            $consumerChanges['activated_at'] = now();
        }

        DB::transaction(function () use ($consumer, $consumerChanges, $data) {
            $consumer->update($consumerChanges);

            if ($consumer->user) {
                $consumer->user->update(array_filter([
                    'name' => $data['name'] ?? null,
                    'email' => $data['email'] ?? null,
                    'account_status' => $data['account_status'] ?? null,
                ], fn ($value) => $value !== null));
            }
        });

        activity()->causedBy($request->user())->performedOn($consumer)->event('updated')->log('Staff updated consumer');

        return back()->with('success', 'Consumer updated successfully.');
    }

    public function destroy(Consumer $consumer): RedirectResponse
    {
        Gate::authorize('delete', $consumer);

        DB::transaction(function () use ($consumer) {
            $now = now();

            $consumer->households()->get()->each(function ($household) use ($now) {
                $household->forceFill(['trashed_with_consumer_at' => $now])->save();
                $household->delete();
            });

            $consumer->user?->update(['account_status' => 'inactive']);
            $consumer->delete();

            activity()
                ->causedBy(request()->user())
                ->performedOn($consumer)
                ->event('deleted')
                ->log('Consumer and linked households moved to Trash');
        });

        return back()->with('success', 'Consumer and linked households moved to Trash.');
    }

    public function restore(Consumer $consumer): RedirectResponse
    {
        abort_unless($consumer->trashed(), 404);
        Gate::authorize('restore', $consumer);

        DB::transaction(function () use ($consumer) {
            $consumer->restore();

            $consumer->households()
                ->withTrashed()
                ->whereNotNull('trashed_with_consumer_at')
                ->get()
                ->each(function ($household) {
                    $household->restore();
                    $household->forceFill(['trashed_with_consumer_at' => null])->save();
                });

            $consumer->user?->update(['account_status' => $consumer->account_status]);

            activity()
                ->causedBy(request()->user())
                ->performedOn($consumer)
                ->event('restored')
                ->log('Consumer and linked households restored from Trash');
        });

        return back()->with('success', 'Consumer and linked households restored.');
    }

    public function forceDelete(Consumer $consumer): RedirectResponse
    {
        abort_unless($consumer->trashed(), 404);
        Gate::authorize('forceDelete', $consumer);

        $deleted = DB::transaction(function () use ($consumer) {
            $consumer = Consumer::onlyTrashed()
                ->whereKey($consumer->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($consumer->households()->withTrashed()->exists() || $consumer->serviceRequests()->exists()) {
                return false;
            }

            $user = $consumer->user;

            activity()
                ->causedBy(request()->user())
                ->performedOn($consumer)
                ->event('force_deleted')
                ->withProperties(['account_number' => $consumer->account_number])
                ->log('Consumer permanently deleted');

            $user?->notifications()->delete();
            $consumer->forceDelete();
            $user?->forceDelete();

            return true;
        });

        if (!$deleted) {
            return back()->withErrors([
                'consumer' => 'This consumer has linked household or service history and cannot be permanently deleted.',
            ]);
        }

        return back()->with('success', 'Consumer permanently deleted.');
    }
}
