<?php

namespace App\Services;

use App\Models\Household;
use App\Models\WaterRate;
use Illuminate\Support\Carbon;
use InvalidArgumentException;

class RateCalculator
{
    public function calculate(Household $household, float $consumption, \DateTimeInterface|string|null $effectiveAt = null): float
    {
        if ($consumption < 0) {
            throw new InvalidArgumentException('Consumption cannot be negative.');
        }

        $classificationId = $household->consumer?->classification_id;
        if (! $classificationId) {
            throw new InvalidArgumentException('The household has no valid consumer classification.');
        }

        $effectiveAt = $effectiveAt === null ? now() : ($effectiveAt instanceof \DateTimeInterface ? $effectiveAt : Carbon::parse($effectiveAt));
        $rate = WaterRate::query()
            ->where('classification_id', $classificationId)
            ->where('is_active', true)
            ->whereDate('effective_date', '<=', $effectiveAt)
            ->with('tiers')
            ->orderByDesc('effective_date')
            ->first();

        if (! $rate) {
            throw new InvalidArgumentException('No active water rate exists for this classification.');
        }

        if ($consumption <= (float) $rate->minimum_cubic_meters) {
            return round((float) $rate->minimum_charge, 2);
        }

        $amount = (float) $rate->minimum_charge;
        $excessConsumption = $consumption - (float) $rate->minimum_cubic_meters;

        $tierApplied = false;
        foreach ($rate->tiers->sortBy('from_cubic_meters') as $tier) {
            $from = (float) $tier->from_cubic_meters;
            $to = $tier->to_cubic_meters === null ? null : (float) $tier->to_cubic_meters;

            if ($consumption < $from) {
                continue;
            }

            $tierStart = max($from, (float) $rate->minimum_cubic_meters + 1);
            $tierEnd = $to === null ? $consumption : min($consumption, $to);
            $cubicMeters = max(0, $tierEnd - $tierStart + 1);

            if ($cubicMeters > 0) {
                $amount += $cubicMeters * (float) $tier->rate_per_cubic_meter;
                $tierApplied = true;
            }
        }

        if (! $tierApplied) {
            $amount += $excessConsumption * (float) $rate->excess_rate;
        }

        return round($amount, 2);
    }
}
