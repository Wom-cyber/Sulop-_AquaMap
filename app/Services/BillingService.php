<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Household;
use App\Models\MeterReading;
use App\Models\SystemSetting;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class BillingService
{
    public function __construct(
        private readonly RateCalculator $rateCalculator,
        private readonly HouseholdCreditService $creditService,
        private readonly HouseholdStatusService $householdStatusService,
    ) {}

    public function generate(BillingPeriod $period, ?array $householdIds = null): int
    {
        return DB::transaction(function () use ($period, $householdIds) {
            $query = Household::query()
                ->with(['consumer', 'meterReadings']);

            if ($householdIds !== null) {
                $query->whereKey($householdIds);
            }

            $generated = 0;
            $query->orderBy('id')->chunkById(200, function ($households) use ($period, &$generated) {
                foreach ($households as $household) {
                    $reading = MeterReading::query()
                        ->where('household_id', $household->id)
                        ->where('billing_period_id', $period->id)
                        ->first();

                    if (! $reading || Bill::where('household_id', $household->id)
                        ->where('billing_period_id', $period->id)
                        ->exists()) {
                        continue;
                    }

                    $rateBreakdown = $this->rateCalculator->calculateWithBreakdown(
                        $household,
                        (float) $reading->consumption,
                        $period->period_start,
                    );

                    $bill = Bill::create([
                        'household_id' => $household->id,
                        'billing_period_id' => $period->id,
                        'meter_reading_id' => $reading->id,
                        'consumption' => $reading->consumption,
                        'amount' => $rateBreakdown['amount'],
                        'rate_breakdown' => $rateBreakdown,
                        'due_date' => $period->due_date,
                        'status' => 'unpaid',
                    ]);

                    if ($this->creditService->applyToBill($bill) > 0) {
                        $this->householdStatusService->recompute($household);
                    }

                    $generated++;
                }
            });

            return $generated;
        });
    }

    public function highConsumptionThreshold(): float
    {
        $value = SystemSetting::where('key', 'high_consumption_cubic_meters')->value('value');
        if ($value === null) {
            throw new InvalidArgumentException('high_consumption_cubic_meters setting is not configured.');
        }

        return (float) $value;
    }
}
