<?php

namespace App\Models;

use Database\Factories\BillFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

class Bill extends Model
{
    /** @use HasFactory<BillFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logOnlyDirty()->logFillable();
    }

    protected $fillable = [
        'household_id', 'billing_period_id', 'meter_reading_id', 'consumption',
        'amount', 'rate_breakdown', 'due_date', 'status', 'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'consumption' => 'decimal:2',
            'amount' => 'decimal:2',
            'due_date' => 'date',
            'paid_at' => 'datetime',
            'rate_breakdown' => 'array',
        ];
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function billingPeriod(): BelongsTo
    {
        return $this->belongsTo(BillingPeriod::class);
    }

    public function meterReading(): BelongsTo
    {
        return $this->belongsTo(MeterReading::class);
    }

    public function paymentProofs(): HasMany
    {
        return $this->hasMany(PaymentProof::class);
    }

    public function electronicConfirmations(): HasMany
    {
        return $this->hasMany(ElectronicConfirmation::class);
    }

    public function gcashPayments(): HasMany
    {
        return $this->hasMany(GcashPayment::class);
    }

    public function paymentAllocations(): HasMany
    {
        return $this->hasMany(BillPaymentAllocation::class);
    }

    public function paidAmount(): float
    {
        if ($this->relationLoaded('paymentAllocations')) {
            return round((float) $this->paymentAllocations->sum('amount'), 2);
        }

        if (array_key_exists('paid_amount', $this->getAttributes())) {
            return round((float) $this->getAttribute('paid_amount'), 2);
        }

        return round((float) $this->paymentAllocations()->sum('amount'), 2);
    }

    public function outstandingBalance(): float
    {
        return max(0, round((float) $this->amount - $this->paidAmount(), 2));
    }
}
