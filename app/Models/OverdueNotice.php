<?php

namespace App\Models;

use Database\Factories\OverdueNoticeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OverdueNotice extends Model
{
    /** @use HasFactory<OverdueNoticeFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id', 'type', 'overdue_months', 'message', 'generated_at', 'read_at',
    ];

    protected function casts(): array
    {
        return ['generated_at' => 'datetime', 'read_at' => 'datetime'];
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }
}
