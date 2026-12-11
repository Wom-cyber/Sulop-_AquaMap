<?php

namespace App\Http\Controllers;

use App\Http\Requests\GenerateBillsRequest;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Household;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Bill::class);

        $periodId = request()->integer('billing_period_id');

        return Inertia::render('billing/index', [
            'periods' => BillingPeriod::query()->orderByDesc('period_start')->get(),
            'bills' => $periodId
                ? Bill::query()->with(['household.consumer', 'household.barangay', 'meterReading'])->where('billing_period_id', $periodId)->latest('id')->paginate(20)
                : Bill::query()->with(['household.consumer', 'household.barangay', 'meterReading'])->latest('id')->paginate(20),
            'billing_period_id' => $periodId,
            'householdsWithReadings' => $periodId
                ? Household::query()->whereHas('meterReadings', fn ($query) => $query->where('billing_period_id', $periodId))->count()
                : 0,
        ]);
    }

    public function generate(GenerateBillsRequest $request, BillingService $billingService): RedirectResponse
    {
        Gate::authorize('create', Bill::class);
        $data = $request->validated();
        $period = BillingPeriod::findOrFail($data['billing_period_id']);

        $generated = $billingService->generate(
            $period,
            $data['household_ids'] ?? null,
        );

        activity()
            ->causedBy($request->user())
            ->performedOn($period)
            ->event('bill_generation')
            ->withProperties(['generated_count' => $generated])
            ->log('Staff generated bills');

        return back()->with('success', "{$generated} bills generated.");
    }
}
