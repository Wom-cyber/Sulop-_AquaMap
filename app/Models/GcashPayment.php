<?php

namespace App\Models;

use Database\Factories\GcashPaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GcashPayment extends Model
{
    /** @use HasFactory<GcashPaymentFactory> */
    use HasFactory;

    protected $fillable = [
        'reference_number', 'amount', 'payment_date', 'match_status',
        'bill_id', 'source_data', 'gcash_imported_at', 'staff_confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_date' => 'datetime',
            'source_data' => 'array',
            'gcash_imported_at' => 'datetime',
            'staff_confirmed_at' => 'datetime',
        ];
    }

    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }
}
