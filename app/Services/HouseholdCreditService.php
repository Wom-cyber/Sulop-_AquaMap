<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\BillPaymentAllocation;
use App\Models\Household;
use App\Models\HouseholdCreditTransaction;
use Illuminate\Support\Facades\DB;

class HouseholdCreditService
{
    public function balance(Household $household): float
    {
        return $this->balanceForHouseholds([$household->id]);
    }

    public function balanceForHouseholds(array $householdIds): float
    {
        if ($householdIds === []) {
            return 0.0;
        }

        $credits = HouseholdCreditTransaction::query()
            ->whereIn('household_id', $householdIds)
            ->where('type', 'credit')
            ->sum('amount');
        $applications = HouseholdCreditTransaction::query()
            ->whereIn('household_id', $householdIds)
            ->where('type', 'application')
            ->sum('amount');

        return max(0, round((float) $credits - (float) $applications, 2));
    }

    public function applyToBill(Bill $bill): float
    {
        return DB::transaction(function () use ($bill): float {
            $household = Household::query()
                ->lockForUpdate()
                ->findOrFail($bill->household_id);
            $lockedBill = Bill::query()->lockForUpdate()->findOrFail($bill->id);
            $balanceCents = $this->toCents($this->balance($household));
            $billBalanceCents = $this->toCents($lockedBill->outstandingBalance());
            $appliedCents = min($balanceCents, $billBalanceCents);

            if ($appliedCents <= 0) {
                return 0.0;
            }

            $amount = $appliedCents / 100;
            $transaction = HouseholdCreditTransaction::create([
                'household_id' => $household->id,
                'bill_id' => $lockedBill->id,
                'type' => 'application',
                'amount' => $amount,
                'description' => 'Account credit applied to the next outstanding bill.',
            ]);

            BillPaymentAllocation::create([
                'bill_id' => $lockedBill->id,
                'household_credit_transaction_id' => $transaction->id,
                'source_type' => 'credit',
                'amount' => $amount,
            ]);

            $remainingCents = $billBalanceCents - $appliedCents;
            $lockedBill->update([
                'status' => $remainingCents === 0 ? 'paid' : 'partially_paid',
                'paid_at' => $remainingCents === 0 ? now() : null,
            ]);

            return $amount;
        });
    }

    private function toCents(float $amount): int
    {
        return (int) round($amount * 100);
    }
}
