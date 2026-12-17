<?php

namespace App\Http\Controllers;

use App\Models\Consumer;
use App\Models\ElectronicConfirmation;
use App\Models\Household;
use App\Models\MeterReading;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        if ($request->user()->role === 'consumer') {
            return $request->user()->consumer?->account_verified_at !== null
                ? to_route('consumer.dashboard')
                : to_route('consumer.account-verification.show');
        }

        Gate::authorize('viewAny', Household::class);

        $statusCounts = Household::query()
            ->select('status')
            ->selectRaw('COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(static fn ($total) => (int) $total);

        $mapLocations = Household::query()
            ->whereNotNull('latitude')
            ->whereNotNull('longitude');
        $mapLocationCount = (clone $mapLocations)->count();
        $mapHouseholds = (clone $mapLocations)
            ->orderBy('id')
            ->limit(250)
            ->get(['id', 'latitude', 'longitude', 'status'])
            ->map(static fn (Household $household) => [
                'id' => $household->id,
                'latitude' => (float) $household->latitude,
                'longitude' => (float) $household->longitude,
                'status' => $household->status,
            ])
            ->values();

        $now = now();
        $collectionsThisMonth = (float) ElectronicConfirmation::query()
            ->whereBetween('confirmed_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])
            ->sum('amount');

        $recentPayments = ElectronicConfirmation::query()
            ->with(['bill.household' => fn ($query) => $query->withTrashed()])
            ->latest('confirmed_at')
            ->limit(4)
            ->get(['id', 'bill_id', 'amount', 'confirmed_at'])
            ->map(static function (ElectronicConfirmation $confirmation) {
                $occurredAt = $confirmation->confirmed_at;
                $reference = $confirmation->bill?->household?->reference_number ?? 'Household';

                return [
                    'id' => 'payment-'.$confirmation->id,
                    'type' => 'payment',
                    'title' => 'Payment confirmed',
                    'description' => $reference.' · PHP '.number_format((float) $confirmation->amount, 2),
                    'occurredAt' => $occurredAt->toIso8601String(),
                    'time' => $occurredAt->diffForHumans(),
                ];
            });

        $recentReadings = MeterReading::query()
            ->with(['household' => fn ($query) => $query->withTrashed()])
            ->latest()
            ->limit(4)
            ->get(['id', 'household_id', 'consumption', 'created_at'])
            ->map(static function (MeterReading $reading) {
                $occurredAt = $reading->created_at;
                $reference = $reading->household?->reference_number ?? 'Household';

                return [
                    'id' => 'reading-'.$reading->id,
                    'type' => 'reading',
                    'title' => 'Meter reading recorded',
                    'description' => $reference.' · '.number_format((float) $reading->consumption, 2).' m³',
                    'occurredAt' => $occurredAt->toIso8601String(),
                    'time' => $occurredAt->diffForHumans(),
                ];
            });

        $recentConsumers = Consumer::query()
            ->latest('created_at')
            ->limit(3)
            ->get(['id', 'account_number', 'created_at'])
            ->map(static function (Consumer $consumer) {
                $occurredAt = $consumer->created_at;

                return [
                    'id' => 'consumer-'.$consumer->id,
                    'type' => 'consumer',
                    'title' => 'Consumer account created',
                    'description' => $consumer->account_number,
                    'occurredAt' => $occurredAt->toIso8601String(),
                    'time' => $occurredAt->diffForHumans(),
                ];
            });

        $recentActivity = $recentPayments
            ->concat($recentReadings)
            ->concat($recentConsumers)
            ->sortByDesc('occurredAt')
            ->take(6)
            ->values();

        return Inertia::render('dashboard', [
            'metrics' => [
                'totalHouseholds' => $statusCounts->sum(),
                'paid' => $statusCounts->get('paid', 0),
                'pendingVerification' => $statusCounts->get('pending_verification', 0),
                'unpaid' => $statusCounts->get('unpaid', 0),
                'warning' => $statusCounts->get('warning', 0),
                'disconnection' => $statusCounts->get('disconnection_notice', 0),
                'collectionsThisMonth' => $collectionsThisMonth,
            ],
            'mapPreview' => [
                'households' => $mapHouseholds,
                'locationCount' => $mapLocationCount,
                'center' => config('aquamap.map.center'),
                'counts' => [
                    'paid' => $statusCounts->get('paid', 0),
                    'pending_verification' => $statusCounts->get('pending_verification', 0),
                    'unpaid' => $statusCounts->get('unpaid', 0),
                    'warning' => $statusCounts->get('warning', 0),
                    'disconnection_notice' => $statusCounts->get('disconnection_notice', 0),
                ],
            ],
            'recentActivity' => $recentActivity,
        ]);
    }
}
