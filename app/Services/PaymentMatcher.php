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

        $feeTolerance = (float) (SystemSetting::where('key', 'tolerance_gcash_amount')->value('value') ?? 0);
        $bill = Bill::query()
            ->where('household_id', $household->id)
            ->whereIn('status', ['unpaid', 'pending_verification'])
            ->whereNull('paid_at')
            ->orderBy('due_date')
            ->get()
            ->first(function (Bill $candidate) use ($payment, $feeTolerance) {
                $difference = abs((float) $candidate->amount - (float) $payment->amount);

                return $difference <= 0.009 || $difference <= $feeTolerance;
            });

        if (! $bill) {
            $payment->update([
                'match_status' => 'unknown_reference',
                'bill_id' => null,
            ]);

            return $payment;
        }

        $difference = abs((float) $bill->amount - (float) $payment->amount);
        $status = $difference <= 0.009 || $difference <= $feeTolerance
            ? 'matched'
            : 'amount_mismatch';

        $payment->update([
            'match_status' => $status,
            'bill_id' => $status === 'matched' ? $bill->id : null,
        ]);

        return $payment;
    }
}
