<?php

namespace App\Console\Commands;

use App\Models\Household;
use App\Services\HouseholdStatusService;
use App\Services\NoticeService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('aquamap:recompute-statuses')]
#[Description('Recompute household map statuses and create overdue notices')]
class RecomputeHouseholdStatuses extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(HouseholdStatusService $statusService, NoticeService $noticeService): int
    {
        $processed = 0;

        Household::query()->with(['consumer.user'])->chunkById(200, function ($households) use ($statusService, $noticeService, &$processed) {
            foreach ($households as $household) {
                $result = $statusService->recompute($household);

                if (in_array($result['status'], ['warning', 'disconnection_notice'], true)) {
                    $existing = $household->notices()
                        ->where('type', $result['status'] === 'warning' ? 'warning' : 'disconnection_notice')
                        ->whereDate('generated_at', now()->toDateString())
                        ->exists();

                    if (! $existing) {
                        $noticeService->create(
                            $household,
                            $result['status'] === 'warning' ? 'warning' : 'disconnection_notice',
                            $result['overdue_months'],
                        );
                    }
                }

                $processed++;
            }
        });

        $this->info("Recomputed {$processed} household statuses.");

        return self::SUCCESS;
    }
}
