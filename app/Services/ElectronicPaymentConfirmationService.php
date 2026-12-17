<?php

namespace App\Services;

use App\Exceptions\SensitiveTotpException;
use App\Models\Bill;
use App\Models\BillPaymentAllocation;
use App\Models\ElectronicConfirmation;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\HouseholdCreditTransaction;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ElectronicPaymentConfirmationService
{
    public function __construct(
        private readonly HouseholdStatusService $householdStatusService,
        private readonly SensitiveTotpVerificationService $totpVerificationService,
    ) {}

    public function confirm(
        GcashPayment $payment,
        User $staff,
        string $totpCode,
        ?string $ipAddress,
    ): ElectronicConfirmation {
        return DB::transaction(function () use ($payment, $staff, $totpCode, $ipAddress) {
            $payment = GcashPayment::query()->lockForUpdate()->findOrFail($payment->id);

            if (! in_array($payment->match_status, ['matched', 'partial_payment', 'overpayment'], true) || ! $payment->bill_id) {
                throw new \DomainException('Only a payment matched to an outstanding household balance can be confirmed.');
            }

            if (ElectronicConfirmation::where('gcash_payment_id', $payment->id)->exists()) {
                throw new \DomainException('This GCash payment has already been confirmed.');
            }

            $targetBill = $payment->bill()->firstOrFail();
            $household = Household::query()->lockForUpdate()->findOrFail($targetBill->household_id);
            $bills = Bill::query()
                ->where('household_id', $household->id)
                ->whereIn('status', ['unpaid', 'partially_paid', 'pending_verification'])
                ->whereNull('paid_at')
                ->orderBy('due_date')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();
            $targetBill = $bills->firstWhere('id', $targetBill->id);
            $firstOutstandingBill = $bills->first(fn (Bill $bill) => $bill->outstandingBalance() > 0);

            if (! $targetBill || ! $firstOutstandingBill || $firstOutstandingBill->id !== $targetBill->id) {
                throw new \DomainException('The outstanding balance changed. Re-match this payment before confirming it.');
            }

            $this->totpVerificationService->verifyAndConsume($staff, $totpCode, $ipAddress);

            $targetBalanceCents = $this->toCents($targetBill->outstandingBalance());
            $paymentAmountCents = $this->toCents((float) $payment->amount);
            $serviceFeeCents = min(
                $paymentAmountCents,
                $this->toCents(max(
                    0,
                    (float) (SystemSetting::where('key', 'gcash_service_fee')->value('value') ?? 0),
                )),
            );
            $availableCents = $paymentAmountCents - $serviceFeeCents;
            $appliedCents = 0;
            $targetRemainingCents = $targetBalanceCents;

            foreach ($bills as $bill) {
                $billBalanceCents = $this->toCents($bill->outstandingBalance());
                if ($billBalanceCents <= 0 || $availableCents <= 0) {
                    continue;
                }

                $allocationCents = min($billBalanceCents, $availableCents);
                $allocationAmount = $allocationCents / 100;
                BillPaymentAllocation::create([
                    'bill_id' => $bill->id,
                    'gcash_payment_id' => $payment->id,
                    'source_type' => 'gcash',
                    'amount' => $allocationAmount,
                ]);

                $availableCents -= $allocationCents;
                $appliedCents += $allocationCents;
                $billRemainingCents = $billBalanceCents - $allocationCents;
                if ($bill->id === $targetBill->id) {
                    $targetRemainingCents = $billRemainingCents;
                }

                $bill->update([
                    'status' => $billRemainingCents === 0 ? 'paid' : 'partially_paid',
                    'paid_at' => $billRemainingCents === 0 ? now() : null,
                ]);
            }

            if ($appliedCents === 0) {
                throw new \DomainException('This payment does not cover any outstanding balance.');
            }

            $creditAmountCents = $availableCents;
            if ($creditAmountCents > 0) {
                HouseholdCreditTransaction::create([
                    'household_id' => $household->id,
                    'gcash_payment_id' => $payment->id,
                    'created_by' => $staff->id,
                    'type' => 'credit',
                    'amount' => $creditAmountCents / 100,
                    'description' => 'Verified GCash overpayment retained as household credit.',
                ]);
            }

            $confirmation = ElectronicConfirmation::create([
                'bill_id' => $targetBill->id,
                'gcash_payment_id' => $payment->id,
                'confirmation_number' => 'EPC-'.now()->format('Ymd').'-'.Str::upper(Str::random(8)),
                'amount' => ($appliedCents + $creditAmountCents) / 100,
                'imported_amount' => $payment->amount,
                'applied_amount' => $appliedCents / 100,
                'credit_amount' => $creditAmountCents / 100,
                'service_fee_amount' => $serviceFeeCents / 100,
                'remaining_balance' => $targetRemainingCents / 100,
                'confirmed_at' => now(),
                'confirmed_by' => $staff->id,
            ]);

            $payment->update([
                'gcash_imported_at' => $payment->gcash_imported_at ?? now(),
                'staff_confirmed_at' => now(),
            ]);
            $this->householdStatusService->recompute($household);

            activity()
                ->causedBy($staff)
                ->performedOn($targetBill)
                ->event('payment_confirmed')
                ->withProperties([
                    'confirmation_number' => $confirmation->confirmation_number,
                    'applied_amount' => $confirmation->applied_amount,
                    'credit_amount' => $confirmation->credit_amount,
                    'service_fee_amount' => $confirmation->service_fee_amount,
                ])
                ->log('Staff confirmed and allocated GCash payment');

            return $confirmation;
        });
    }

    private function toCents(float $amount): int
    {
        return (int) round($amount * 100);
    }
}
