<?php

namespace App\Models;

use Database\Factories\ConsumerFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

class Consumer extends Model
{
    /** @use HasFactory<ConsumerFactory> */
    use HasFactory;

    use LogsActivity;
    use SoftDeletes;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logOnlyDirty()->logFillable();
    }

    protected $fillable = [
        'user_id', 'account_number', 'first_name', 'middle_name', 'last_name',
        'phone', 'classification_id', 'account_status', 'activated_at', 'account_verified_at',
    ];

    protected function casts(): array
    {
        return [
            'activated_at' => 'datetime',
            'account_verified_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<ConsumerClassification, $this> */
    public function classification(): BelongsTo
    {
        return $this->belongsTo(ConsumerClassification::class, 'classification_id');
    }

    public function households(): HasMany
    {
        return $this->hasMany(Household::class);
    }

    public function serviceRequests(): HasMany
    {
        return $this->hasMany(ServiceRequest::class);
    }

    public function accountVerifications(): HasMany
    {
        return $this->hasMany(ConsumerAccountVerification::class);
    }

    public function latestAccountVerification(): HasOne
    {
        return $this->hasOne(ConsumerAccountVerification::class)->latestOfMany();
    }
}
