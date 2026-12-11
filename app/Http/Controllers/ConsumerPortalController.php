<?php

namespace App\Http\Controllers;

use App\Models\Bill;
use App\Models\ElectronicConfirmation;
use App\Models\MeterReading;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerPortalController extends Controller
{
    private function householdIds(Request $request): array
    {
        return $request->user()->consumer?->households()->pluck('households.id')->all() ?? [];
    }

    public function dashboard(Request $request): Response
    {
        $householdIds = $this->householdIds($request);
        $bills = Bill::query()->whereIn('household_id', $householdIds);

        return Inertia::render('consumer/dashboard', [
            'summary' => [
                'unpaidAmount' => (clone $bills)->where('status', 'unpaid')->sum('amount'),
                'pendingCount' => (clone $bills)->where('status', 'pending_verification')->count(),
                'paidCount' => (clone $bills)->where('status', 'paid')->count(),
            ],
            'recentBills' => (clone $bills)->with(['household', 'billingPeriod'])->latest('id')->limit(5)->get(),
        ]);
    }

    public function bills(Request $request): Response
    {
        $householdIds = $this->householdIds($request);

        return Inertia::render('consumer/bills/index', [
            'bills' => Bill::query()
                ->whereIn('household_id', $householdIds)
                ->with(['household', 'billingPeriod', 'paymentProofs'])
                ->latest('id')
                ->paginate(20)
                ->withQueryString(),
        ]);
    }

    public function showBill(Request $request, Bill $bill): Response
    {
        Gate::authorize('view', $bill);
        $bill->load(['household', 'billingPeriod', 'meterReading', 'paymentProofs']);

        return Inertia::render('consumer/bills/show', [
            'bill' => $bill,
            'referenceNumber' => $bill->household->reference_number,
            'qrUrl' => route('household.public', ['token' => $bill->household->qr_token]),
        ]);
    }

    public function consumption(Request $request): Response
    {
        $householdIds = $this->householdIds($request);

        return Inertia::render('consumer/consumption/index', [
            'readings' => MeterReading::query()
                ->whereIn('household_id', $householdIds)
                ->with(['billingPeriod:id,name,period_start', 'household:id,reference_number'])
                ->orderBy('billing_period_id')
                ->get(['household_id', 'billing_period_id', 'consumption', 'current_reading', 'high_consumption_flag']),
        ]);
    }

    public function confirmations(Request $request): Response
    {
        $householdIds = $this->householdIds($request);

        return Inertia::render('consumer/confirmations/index', [
            'confirmations' => ElectronicConfirmation::query()
                ->whereHas('bill', fn ($query) => $query->whereIn('household_id', $householdIds))
                ->with(['bill.household', 'bill.billingPeriod'])
                ->latest('confirmed_at')
                ->paginate(20),
        ]);
    }
}
