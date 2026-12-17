<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

class ConsumerAccountVerification extends Model
{
    protected $fillable = [
        'consumer_id',
        'requested_by',
        'reviewed_by',
        'account_number',
        'consumer_name',
        'service_address',
        'classification_name',
        'status',
        'mismatch_fields',
        'decision_reason',
        'requested_at',
        'decided_at',
    ];

    protected function casts(): array
    {
        return [
            'mismatch_fields' => 'array',
            'requested_at' => 'datetime',
            'decided_at' => 'datetime',
        ];
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
