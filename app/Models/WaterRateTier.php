<?php

namespace App\Models;

use Database\Factories\WaterRateTierFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WaterRateTier extends Model
{
    /** @use HasFactory<WaterRateTierFactory> */
    use HasFactory;

    protected $fillable = ['water_rate_id', 'from_cubic_meters', 'to_cubic_meters', 'rate_per_cubic_meter'];

    protected function casts(): array
    {
        return ['rate_per_cubic_meter' => 'decimal:2'];
    }

    public function waterRate(): BelongsTo
    {
        return $this->belongsTo(WaterRate::class);
    }
}
