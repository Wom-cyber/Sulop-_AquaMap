<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BillPaymentAllocation extends Model
{
    protected $fillable = [
        'bill_id',
        'gcash_payment_id',
        'electronic_confirmation_id',
        'household_credit_transaction_id',
        'source_type',
        'amount',
    ];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }

    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }

    public function gcashPayment(): BelongsTo
    {
        return $this->belongsTo(GcashPayment::class);
    }

    public function electronicConfirmation(): BelongsTo
    {
        return $this->belongsTo(ElectronicConfirmation::class);
    }

    public function householdCreditTransaction(): BelongsTo
    {
        return $this->belongsTo(HouseholdCreditTransaction::class);
    }
}
