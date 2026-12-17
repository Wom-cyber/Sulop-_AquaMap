<?php

namespace App\Models;

use Database\Factories\GcashPaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class GcashPayment extends Model
{
    /** @use HasFactory<GcashPaymentFactory> */
    use HasFactory;

    protected $fillable = [
        'reference_number', 'amount', 'payment_date', 'match_status',
        'bill_id', 'source_data', 'gcash_imported_at', 'staff_confirmed_at',
        'duplicate_of_id',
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

    public function duplicateOf(): BelongsTo
    {
        return $this->belongsTo(self::class, 'duplicate_of_id');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(BillPaymentAllocation::class);
    }

    public function confirmation(): HasOne
    {
        return $this->hasOne(ElectronicConfirmation::class);
    }
}
