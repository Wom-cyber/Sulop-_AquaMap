<?php

namespace App\Models;

use Database\Factories\RiskPredictionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiskPrediction extends Model
{
    /** @use HasFactory<RiskPredictionFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id', 'risk_score', 'model_name', 'prediction_month', 'feature_snapshot',
    ];

    protected function casts(): array
    {
        return [
            'risk_score' => 'decimal:6',
            'prediction_month' => 'date',
            'feature_snapshot' => 'array',
        ];
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }
}
