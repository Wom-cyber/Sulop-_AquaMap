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
        return $this->calculateWithBreakdown($household, $consumption, $effectiveAt)['amount'];
    }

    /**
     * @return array{
     *     effectiveDate: string,
     *     minimumCharge: float,
     *     minimumCubicMeters: int,
     *     consumption: float,
     *     tierCharges: array<int, array{
     *         fromCubicMeters: float,
     *         toCubicMeters: float|null,
     *         cubicMeters: float,
     *         ratePerCubicMeter: float,
     *         amount: float
     *     }>,
     *     excessCharge: array{cubicMeters: float, ratePerCubicMeter: float, amount: float}|null,
     *     amount: float
     * }
     */
    public function calculateWithBreakdown(
        Household $household,
        float $consumption,
        \DateTimeInterface|string|null $effectiveAt = null,
    ): array {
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

        $minimumCharge = (float) $rate->minimum_charge;
        $minimumCubicMeters = (int) $rate->minimum_cubic_meters;
        $breakdown = [
            'effectiveDate' => Carbon::parse($rate->effective_date)->toDateString(),
            'minimumCharge' => $minimumCharge,
            'minimumCubicMeters' => $minimumCubicMeters,
            'consumption' => $consumption,
            'tierCharges' => [],
            'excessCharge' => null,
            'amount' => 0.0,
        ];

        if ($consumption <= (float) $rate->minimum_cubic_meters) {
            $breakdown['amount'] = round($minimumCharge, 2);

            return $breakdown;
        }

        $amount = $minimumCharge;
        $excessConsumption = $consumption - $minimumCubicMeters;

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
                $ratePerCubicMeter = (float) $tier->rate_per_cubic_meter;
                $tierAmount = $cubicMeters * $ratePerCubicMeter;
                $amount += $tierAmount;
                $breakdown['tierCharges'][] = [
                    'fromCubicMeters' => $tierStart,
                    'toCubicMeters' => $tierEnd,
                    'cubicMeters' => $cubicMeters,
                    'ratePerCubicMeter' => $ratePerCubicMeter,
                    'amount' => round($tierAmount, 2),
                ];
                $tierApplied = true;
            }
        }

        if (! $tierApplied) {
            $excessRate = (float) $rate->excess_rate;
            $excessAmount = $excessConsumption * $excessRate;
            $amount += $excessAmount;
            $breakdown['excessCharge'] = [
                'cubicMeters' => $excessConsumption,
                'ratePerCubicMeter' => $excessRate,
                'amount' => round($excessAmount, 2),
            ];
        }

        $breakdown['amount'] = round($amount, 2);

        return $breakdown;
    }
}
