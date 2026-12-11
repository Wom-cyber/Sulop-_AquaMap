<?php

namespace App\Http\Controllers;

use App\Http\Requests\BatchMeterReadingRequest;
use App\Models\Barangay;
use App\Models\BillingPeriod;
use App\Models\Household;
use App\Models\MeterReading;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MeterReadingController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', MeterReading::class);

        $billingPeriodId = request()->integer('billing_period_id');
        $barangayId = request()->integer('barangay_id');
        $purokId = request()->integer('purok_id');

        $households = collect();
        if ($billingPeriodId && $barangayId && $purokId) {
            $households = Household::query()
                ->where('barangay_id', $barangayId)
                ->where('purok_id', $purokId)
                ->with(['consumer', 'meterReadings' => fn ($query) => $query
                    ->where('billing_period_id', '!=', $billingPeriodId)
                    ->latest('id')])
                ->orderBy('reference_number')
                ->get()
                ->map(function (Household $household) use ($billingPeriodId) {
                    $previous = $household->meterReadings->first();
                    $current = MeterReading::query()
                        ->where('household_id', $household->id)
                        ->where('billing_period_id', $billingPeriodId)
                        ->first();

                    return [
                        'id' => $household->id,
                        'reference_number' => $household->reference_number,
                        'previous_reading' => $previous ? (float) $previous->current_reading : 0,
                        'current_reading' => $current ? (float) $current->current_reading : null,
                    ];
                });
        }

        return Inertia::render('meter-readings/index', [
            'periods' => BillingPeriod::query()->orderByDesc('period_start')->get(['id', 'name']),
            'barangays' => Barangay::query()->with('puroks:id,barangay_id,name')->get(['id', 'name']),
            'households' => $households,
            'filters' => [
                'billing_period_id' => $billingPeriodId,
                'barangay_id' => $barangayId,
                'purok_id' => $purokId,
            ],
        ]);
    }

    public function store(BatchMeterReadingRequest $request, BillingService $billingService): RedirectResponse
    {
        Gate::authorize('create', MeterReading::class);
        $data = $request->validated();
        $threshold = $billingService->highConsumptionThreshold();

        DB::transaction(function () use ($data, $request, $threshold) {
            foreach ($data['readings'] as $readingData) {
                $household = Household::findOrFail($readingData['household_id']);
                $previous = MeterReading::query()
                    ->where('household_id', $household->id)
                    ->where('billing_period_id', '!=', $data['billing_period_id'])
                    ->latest('id')
                    ->first();
                $previousValue = $previous ? (float) $previous->current_reading : 0;
                $currentValue = (float) $readingData['current_reading'];

                if ($currentValue < $previousValue) {
                    throw ValidationException::withMessages([
                        'readings' => "Negative consumption rejected for household {$household->reference_number}.",
                    ]);
                }

                $consumption = $currentValue - $previousValue;

                MeterReading::updateOrCreate(
                    [
                        'household_id' => $household->id,
                        'billing_period_id' => $data['billing_period_id'],
                    ],
                    [
                        'previous_reading' => $previousValue,
                        'current_reading' => $currentValue,
                        'consumption' => $consumption,
                        'high_consumption_flag' => $consumption >= $threshold,
                        'encoded_by' => $request->user()->id,
                    ],
                );
            }
        });

        return back()->with('success', 'Meter readings saved successfully.');
    }
}
