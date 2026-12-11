<?php

namespace App\Services;

use App\Models\ElectronicConfirmation;
use App\Models\GcashPayment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ElectronicPaymentConfirmationService
{
    public function confirm(GcashPayment $payment, User $staff): ElectronicConfirmation
    {
        if ($payment->match_status !== 'matched' || ! $payment->bill) {
            throw new \DomainException('Only an exactly matched GCash payment can be confirmed.');
        }

        if ($payment->bill->status === 'paid') {
            throw new \DomainException('This bill has already been paid.');
        }

        return DB::transaction(function () use ($payment, $staff) {
            $payment = GcashPayment::query()->lockForUpdate()->findOrFail($payment->id);
            $bill = $payment->bill()->lockForUpdate()->firstOrFail();

            $confirmation = ElectronicConfirmation::create([
                'bill_id' => $bill->id,
                'gcash_payment_id' => $payment->id,
                'confirmation_number' => 'EPC-'.now()->format('Ymd').'-'.Str::upper(Str::random(8)),
                'amount' => $bill->amount,
                'confirmed_at' => now(),
                'confirmed_by' => $staff->id,
            ]);

            $bill->update([
                'status' => 'paid',
                'paid_at' => now(),
            ]);
            $payment->update([
                'gcash_imported_at' => $payment->gcash_imported_at ?? now(),
                'staff_confirmed_at' => now(),
            ]);

            activity()
                ->causedBy($staff)
                ->performedOn($bill)
                ->event('payment_confirmed')
                ->withProperties(['confirmation_number' => $confirmation->confirmation_number])
                ->log('Staff confirmed GCash payment');

            return $confirmation;
        });
    }
}
