<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\SystemSetting;

class PaymentMatcher
{
    public function match(GcashPayment $payment): GcashPayment
    {
        $household = Household::query()
            ->where('reference_number', $payment->reference_number)
            ->first();

        if (! $household) {
            $payment->update(['match_status' => 'unknown_reference', 'bill_id' => null]);

            return $payment;
        }

        $bill = Bill::query()
            ->where('household_id', $household->id)
            ->whereIn('status', ['unpaid', 'partially_paid', 'pending_verification'])
            ->whereNull('paid_at')
            ->withSum('paymentAllocations as paid_amount', 'amount')
            ->orderBy('due_date')
            ->orderBy('id')
            ->first();

        if (! $bill) {
            $payment->update([
                'match_status' => 'unknown_reference',
                'bill_id' => null,
            ]);

            return $payment;
        }

        $serviceFee = max(
            0,
            (float) (SystemSetting::where('key', 'gcash_service_fee')->value('value') ?? 0),
        );
        $feeTolerance = (float) (SystemSetting::where('key', 'tolerance_gcash_amount')->value('value') ?? 0);
        $outstanding = $bill->outstandingBalance();
        $waterPaymentAmount = max(0, round((float) $payment->amount - $serviceFee, 2));
        $difference = round($waterPaymentAmount - $outstanding, 2);
        $status = $waterPaymentAmount <= 0
            ? 'amount_mismatch'
            : ($difference < -$feeTolerance
                ? 'partial_payment'
                : ($difference > $feeTolerance ? 'overpayment' : 'matched'));

        $payment->update([
            'match_status' => $status,
            'bill_id' => $bill->id,
        ]);

        return $payment;
    }
}
