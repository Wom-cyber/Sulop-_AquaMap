<?php

namespace App\Http\Controllers;

use App\Models\Barangay;
use App\Models\BillingPeriod;
use App\Models\ConsumerClassification;
use App\Models\Household;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PaymentMapController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Household::class);

        $query = Household::query()
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->with(['barangay:id,name', 'purok:id,name', 'consumer.classification:id,name', 'consumer.user:id,name']);

        if ($request->filled('barangay')) {
            $query->where('barangay_id', $request->integer('barangay'));
        }
        if ($request->filled('classification')) {
            $query->whereHas('consumer', fn ($q) => $q->where('classification_id', $request->integer('classification')));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }
        if ($request->filled('billing_month') && preg_match('/^\d{4}-\d{2}$/', $request->string('billing_month')->toString())) {
            $month = Carbon::createFromFormat('Y-m', $request->string('billing_month')->toString())->startOfMonth();
            $query->whereHas('bills', fn ($q) => $q->whereHas(
                'billingPeriod',
                fn ($q) => $q
                    ->whereYear('period_start', $month->year)
                    ->whereMonth('period_start', $month->month),
            ));
        }

        $households = $query
            ->select([
                'id', 'consumer_id', 'barangay_id', 'purok_id', 'reference_number',
                'address', 'latitude', 'longitude', 'status',
            ])
            ->with([
                'bills' => fn ($billQuery) => $billQuery
                    ->whereIn('status', ['unpaid', 'partially_paid', 'pending_verification'])
                    ->withSum('paymentAllocations as paid_amount', 'amount'),
            ])
            ->orderBy('id')
            ->get();

        $counts = $households->groupBy('status')->map->count();
        $mapHouseholds = $households
            ->map(static function (Household $household): array {
                $consumer = $household->consumer;
                $consumerName = $consumer?->user?->name
                    ?? collect([$consumer?->first_name, $consumer?->middle_name, $consumer?->last_name])
                        ->filter(fn ($name) => filled($name))
                        ->implode(' ');
                $unpaidBills = $household->bills->whereIn('status', ['unpaid', 'partially_paid']);
                $pendingBills = $household->bills->where('status', 'pending_verification');
                $outstandingBills = $household->bills;
                $outstandingBalance = $outstandingBills->sum(
                    static fn ($bill): float => $bill->outstandingBalance(),
                );
                $earliestDueDate = $outstandingBills->sortBy('due_date')->first()?->due_date;

                return [
                    'id' => $household->id,
                    'reference_number' => $household->reference_number,
                    'address' => $household->address,
                    'latitude' => (float) $household->latitude,
                    'longitude' => (float) $household->longitude,
                    'status' => $household->status,
                    'unpaidBalance' => round($unpaidBills->sum(
                        static fn ($bill): float => $bill->outstandingBalance(),
                    ), 2),
                    'pendingVerificationBalance' => round($pendingBills->sum(
                        static fn ($bill): float => $bill->outstandingBalance(),
                    ), 2),
                    'outstandingBalance' => round($outstandingBalance, 2),
                    'nextDueDate' => $earliestDueDate
                        ? Carbon::parse($earliestDueDate)->toDateString()
                        : null,
                    'barangay' => $household->barangay
                        ? ['name' => $household->barangay->name]
                        : null,
                    'purok' => $household->purok
                        ? ['name' => $household->purok->name]
                        : null,
                    'consumer' => $consumer ? [
                        'account_number' => $consumer->account_number,
                        'name' => $consumerName,
                        'classification' => $consumer->classification
                            ? ['name' => $consumer->classification->name]
                            : null,
                    ] : null,
                ];
            })
            ->values();
        $mapSettings = config('aquamap.map');
        $mapBounds = collect($mapSettings['barangay_centers'])
            ->map(fn (array $center) => [$center['lat'], $center['lng']])
            ->values();
        $barangays = Barangay::query()
            ->withCount([
                'households as mapped_households_count' => fn ($query) => $query
                    ->whereNotNull('latitude')
                    ->whereNotNull('longitude'),
            ])
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('map/index', [
            'households' => $mapHouseholds,
            'counts' => $counts,
            'mapCenter' => $mapSettings['center'],
            'mapBounds' => $mapBounds,
            'barangays' => $barangays,
            'classifications' => ConsumerClassification::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'billingPeriods' => BillingPeriod::query()->orderByDesc('period_start')->get(['id', 'name', 'period_start']),
            'filters' => $request->only(['barangay', 'classification', 'status', 'billing_month']),
        ]);
    }
}
