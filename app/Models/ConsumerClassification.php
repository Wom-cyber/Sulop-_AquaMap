<?php

namespace App\Models;

use Database\Factories\ConsumerClassificationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ConsumerClassification extends Model
{
    /** @use HasFactory<ConsumerClassificationFactory> */
    use HasFactory;

    protected $fillable = ['name', 'slug', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function consumers(): HasMany
    {
        return $this->hasMany(Consumer::class, 'classification_id');
    }

    public function waterRates(): HasMany
    {
        return $this->hasMany(WaterRate::class, 'classification_id');
    }
}
