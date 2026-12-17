<?php

namespace App\Models;

use Database\Factories\ElectronicConfirmationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ElectronicConfirmation extends Model
{
    /** @use HasFactory<ElectronicConfirmationFactory> */
    use HasFactory;

    protected $fillable = [
        'bill_id', 'gcash_payment_id', 'confirmation_number',
        'amount', 'imported_amount', 'applied_amount', 'credit_amount', 'service_fee_amount',
        'remaining_balance', 'confirmed_at', 'confirmed_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'imported_amount' => 'decimal:2',
            'applied_amount' => 'decimal:2',
            'credit_amount' => 'decimal:2',
            'service_fee_amount' => 'decimal:2',
            'remaining_balance' => 'decimal:2',
            'confirmed_at' => 'datetime',
        ];
    }

    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }

    public function gcashPayment(): BelongsTo
    {
        return $this->belongsTo(GcashPayment::class);
    }

    public function confirmedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }
}
