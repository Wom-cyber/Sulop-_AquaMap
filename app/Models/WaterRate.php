<?php

namespace App\Models;

use Database\Factories\WaterRateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

class WaterRate extends Model
{
    /** @use HasFactory<WaterRateFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logOnlyDirty()->logFillable();
    }

    protected $fillable = ['classification_id', 'effective_date', 'minimum_charge', 'minimum_cubic_meters', 'excess_rate', 'is_active'];

    protected function casts(): array
    {
        return ['effective_date' => 'date', 'minimum_charge' => 'decimal:2', 'excess_rate' => 'decimal:2', 'is_active' => 'boolean'];
    }

    public function classification(): BelongsTo
    {
        return $this->belongsTo(ConsumerClassification::class, 'classification_id');
    }

    /** @return HasMany<WaterRateTier, $this> */
    public function tiers(): HasMany
    {
        return $this->hasMany(WaterRateTier::class);
    }
}
