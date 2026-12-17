<?php

namespace App\Http\Controllers;

use App\Models\Bill;
use App\Models\ElectronicConfirmation;
use App\Models\MeterReading;
use App\Services\HouseholdCreditService;
use App\Services\QrCodeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerPortalController extends Controller
{
    private const GCASH_WEBSITE_URL = 'https://gcash.com/';

    private function householdIds(Request $request): array
    {
        return $request->user()->consumer?->households()->pluck('households.id')->all() ?? [];
    }

    public function dashboard(Request $request, HouseholdCreditService $creditService): Response
    {
        $consumer = $request->user()->consumer()
            ->with([
                'classification:id,name',
                'households:id,consumer_id,address,reference_number',
            ])
            ->firstOrFail();
        $householdIds = $consumer->households->pluck('id')->all();
        $bills = Bill::query()->whereIn('household_id', $householdIds);
        $outstandingBills = Bill::query()
            ->whereIn('household_id', $householdIds)
            ->whereIn('status', ['unpaid', 'partially_paid', 'pending_verification'])
            ->withSum('paymentAllocations as paid_amount', 'amount')
            ->get();
        $unpaidAmount = $outstandingBills->sum(
            static fn (Bill $bill): float => $bill->outstandingBalance(),
        );
        $latestReading = MeterReading::query()
            ->whereIn('household_id', $householdIds)
            ->with('billingPeriod:id,name,period_start')
            ->orderByDesc('billing_period_id')
            ->orderByDesc('id')
            ->first(['id', 'household_id', 'billing_period_id', 'consumption']);
        $recentTransactions = ElectronicConfirmation::query()
            ->whereHas('bill', fn ($query) => $query->whereIn('household_id', $householdIds))
            ->with([
                'bill.household:id,reference_number',
                'bill.billingPeriod:id,name',
                'gcashPayment:id,payment_date',
            ])
            ->latest('confirmed_at')
            ->limit(5)
            ->get(['id', 'bill_id', 'gcash_payment_id', 'confirmation_number', 'amount', 'confirmed_at'])
            ->map(static fn (ElectronicConfirmation $confirmation) => [
                'id' => $confirmation->id,
                'confirmationNumber' => $confirmation->confirmation_number,
                'amount' => $confirmation->amount,
                'confirmedAt' => $confirmation->confirmed_at?->toIso8601String(),
                'paymentDate' => $confirmation->gcashPayment?->payment_date?->toIso8601String(),
                'period' => $confirmation->bill?->billingPeriod?->name,
                'referenceNumber' => $confirmation->bill?->household?->reference_number,
            ])
            ->values();

        return Inertia::render('consumer/dashboard', [
            'account' => [
                'name' => collect([$consumer->first_name, $consumer->middle_name, $consumer->last_name])
                    ->filter(fn ($name) => filled($name))
                    ->implode(' '),
                'accountNumber' => $consumer->account_number,
                'classification' => $consumer->classification?->name,
                'serviceAddresses' => $consumer->households
                    ->pluck('address')
                    ->filter(fn ($address) => filled($address))
                    ->unique()
                    ->values(),
                'verifiedAt' => $consumer->account_verified_at?->toIso8601String(),
            ],
            'summary' => [
                'unpaidAmount' => round($unpaidAmount, 2),
                'creditBalance' => $creditService->balanceForHouseholds($householdIds),
                'pendingCount' => (clone $bills)->where('status', 'pending_verification')->count(),
                'paidCount' => (clone $bills)->where('status', 'paid')->count(),
                'latestConsumption' => $latestReading?->consumption,
                'latestConsumptionPeriod' => $latestReading?->billingPeriod?->name,
            ],
            'recentBills' => (clone $bills)
                ->with(['household', 'billingPeriod', 'meterReading'])
                ->withSum('paymentAllocations as paid_amount', 'amount')
                ->latest('id')
                ->limit(5)
                ->get(),
            'recentTransactions' => $recentTransactions,
        ]);
    }

    public function bills(Request $request, HouseholdCreditService $creditService): Response
    {
        $householdIds = $this->householdIds($request);

        return Inertia::render('consumer/bills/index', [
            'bills' => Bill::query()
                ->whereIn('household_id', $householdIds)
                ->with(['household', 'billingPeriod', 'paymentProofs'])
                ->withSum('paymentAllocations as paid_amount', 'amount')
                ->latest('id')
                ->paginate(20)
                ->withQueryString(),
            'creditBalance' => $creditService->balanceForHouseholds($householdIds),
        ]);
    }

    public function showBill(
        Request $request,
        Bill $bill,
        HouseholdCreditService $creditService,
        QrCodeService $qrCodeService,
    ): Response
    {
        Gate::authorize('view', $bill);
        $bill->load([
            'household',
            'billingPeriod:id,name,period_start,period_end',
            'meterReading:id,previous_reading,current_reading,consumption',
            'paymentProofs:id,bill_id,screenshot_uploaded_at',
            'electronicConfirmations.gcashPayment',
            'paymentAllocations.gcashPayment.confirmation',
            'paymentAllocations.electronicConfirmation',
            'paymentAllocations.householdCreditTransaction',
            'gcashPayments',
        ]);
        $confirmations = $bill->electronicConfirmations->sortByDesc('confirmed_at')->values();
        $confirmation = $confirmations->first();
        $payment = $confirmation?->gcashPayment
            ?? $bill->paymentAllocations
                ->map(static fn ($allocation) => $allocation->gcashPayment)
                ->filter()
                ->sortByDesc('gcash_imported_at')
                ->first()
            ?? $bill->gcashPayments->sortByDesc('gcash_imported_at')->first();
        $proof = $bill->paymentProofs->sortByDesc('screenshot_uploaded_at')->first();
        $paymentHistory = $bill->paymentAllocations
            ->sortByDesc('created_at')
            ->map(static function ($allocation) use ($bill): array {
                $confirmation = $allocation->gcashPayment?->confirmation
                    ?? $allocation->electronicConfirmation;

                return [
                    'confirmationNumber' => $confirmation?->confirmation_number
                        ?? ($allocation->source_type === 'credit' ? 'Household credit applied' : 'Verified bill payment'),
                    'amount' => $confirmation?->amount ?? $allocation->amount,
                    'appliedAmount' => $allocation->amount,
                    'creditAmount' => $confirmation && $confirmation->bill_id === $bill->id
                        ? $confirmation->credit_amount
                        : 0,
                    'confirmedAt' => $confirmation?->confirmed_at?->toIso8601String()
                        ?? $allocation->created_at?->toIso8601String(),
                    'source' => $allocation->source_type === 'credit' ? 'credit' : 'payment',
                ];
            })
            ->values()
            ->all();

        $paymentTimeline = [
            [
                'key' => 'bill-issued',
                'title' => 'Bill created',
                'state' => 'complete',
                'date' => $bill->created_at?->toIso8601String(),
                'detail' => $bill->billingPeriod?->name,
            ],
            [
                'key' => 'proof-submitted',
                'title' => 'Payment receipt uploaded',
                'state' => $proof
                    ? 'complete'
                    : ($bill->status === 'unpaid' ? 'current' : 'upcoming'),
                'date' => $proof?->screenshot_uploaded_at?->toIso8601String(),
                'detail' => $proof
                    ? 'Your receipt is private and available to authorized staff.'
                    : 'Upload your GCash receipt after paying.',
            ],
            [
                'key' => 'payment-imported',
                'title' => 'GCash record imported by staff',
                'state' => $payment?->gcash_imported_at
                    ? 'complete'
                    : ($proof ? 'current' : 'upcoming'),
                'date' => $payment?->gcash_imported_at?->toIso8601String(),
                'detail' => $payment?->gcash_imported_at
                    ? 'Staff imported the Municipality’s GCash record. This is not yet a payment confirmation.'
                    : 'Staff will check the Municipality’s payment record.',
            ],
            [
                'key' => 'payment-confirmed',
                'title' => 'Payment confirmation issued',
                'state' => $confirmation ? 'complete' : 'upcoming',
                'date' => $confirmation?->confirmed_at?->toIso8601String(),
                'detail' => $confirmation
                    ? $confirmation->confirmation_number
                    : 'A confirmation appears here after staff verifies your payment.',
            ],
        ];

        return Inertia::render('consumer/bills/show', [
            'bill' => [
                'id' => $bill->id,
                'amount' => $bill->amount,
                'paid_amount' => $bill->paidAmount(),
                'balance_due' => $bill->outstandingBalance(),
                'due_date' => $bill->due_date?->toDateString(),
                'status' => $bill->status,
                'consumption' => $bill->consumption,
                'created_at' => $bill->created_at?->toIso8601String(),
                'billing_period' => $bill->billingPeriod ? [
                    'name' => $bill->billingPeriod->name,
                    'period_start' => $bill->billingPeriod->period_start?->toDateString(),
                    'period_end' => $bill->billingPeriod->period_end?->toDateString(),
                ] : null,
                'meter_reading' => $bill->meterReading ? [
                    'previous_reading' => $bill->meterReading->previous_reading,
                    'current_reading' => $bill->meterReading->current_reading,
                ] : null,
                'rate_breakdown' => $bill->rate_breakdown,
            ],
            'referenceNumber' => $bill->household->reference_number,
            'gcashUrl' => self::GCASH_WEBSITE_URL,
            'gcashQrCodeDataUri' => 'data:image/svg+xml;base64,'.base64_encode(
                $qrCodeService->svg(self::GCASH_WEBSITE_URL),
            ),
            'creditBalance' => $creditService->balance($bill->household),
            'paymentHistory' => $paymentHistory,
            'paymentTimeline' => $paymentTimeline,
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
