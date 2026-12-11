<?php

namespace App\Services;

use App\Models\Household;
use App\Models\OverdueNotice;
use App\Models\User;
use App\Notifications\HouseholdOverdueNotice as OverdueNotification;

class NoticeService
{
    public function create(Household $household, string $type, int $overdueMonths): OverdueNotice
    {
        $message = $type === 'disconnection_notice'
            ? 'This household has reached the disconnection review threshold. The utility will perform any actual disconnection.'
            : 'This household has an overdue bill and may receive a warning notice.';

        $notice = OverdueNotice::create([
            'household_id' => $household->id,
            'type' => $type,
            'overdue_months' => $overdueMonths,
            'message' => $message,
            'generated_at' => now(),
        ]);

        $consumer = $household->consumer?->user;
        if ($consumer instanceof User) {
            $consumer->notify(new OverdueNotification($notice));
        }

        return $notice;
    }
}
