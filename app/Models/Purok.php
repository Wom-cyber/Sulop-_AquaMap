<?php

namespace App\Models;

use Database\Factories\PurokFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Purok extends Model
{
    /** @use HasFactory<PurokFactory> */
    use HasFactory;

    protected $fillable = ['barangay_id', 'name', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function barangay(): BelongsTo
    {
        return $this->belongsTo(Barangay::class);
    }

    public function households(): HasMany
    {
        return $this->hasMany(Household::class);
    }
}
