<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\Household;
use App\Models\SystemSetting;
use Illuminate\Support\Carbon;

class HouseholdStatusService
{
    public function compute(Household $household, ?\DateTimeInterface $at = null): array
    {
        $at = $at === null ? now() : Carbon::instance($at);
        $disconnectionMonths = $this->settingInt('disconnection_overdue_months', 3);

        $unpaidBills = Bill::query()
            ->where('household_id', $household->id)
            ->whereIn('status', ['unpaid', 'partially_paid'])
            ->get();

        $overdueCount = $unpaidBills
            ->filter(fn (Bill $bill) => $bill->due_date->startOfDay()->lt($at->copy()->startOfDay()))
            ->count();

        if ($overdueCount >= $disconnectionMonths) {
            return ['status' => 'disconnection_notice', 'overdue_months' => $overdueCount];
        }

        $warningThreshold = $this->settingInt('warning_overdue_months', 1);
        if ($overdueCount >= $warningThreshold) {
            return ['status' => 'warning', 'overdue_months' => $overdueCount];
        }

        if (Bill::where('household_id', $household->id)
            ->where('status', 'pending_verification')
            ->exists()) {
            return ['status' => 'pending_verification', 'overdue_months' => 0];
        }

        $currentBill = Bill::query()
            ->where('household_id', $household->id)
            ->whereIn('status', ['unpaid', 'partially_paid'])
            ->latest('due_date')
            ->first();

        if ($currentBill) {
            return ['status' => 'unpaid', 'overdue_months' => 0];
        }

        return ['status' => 'paid', 'overdue_months' => 0];
    }

    public function recompute(Household $household, ?\DateTimeInterface $at = null): array
    {
        $result = $this->compute($household, $at);
        $household->update([
            'status' => $result['status'],
            'status_computed_at' => now(),
        ]);

        return $result;
    }

    private function settingInt(string $key, int $default): int
    {
        $value = SystemSetting::where('key', $key)->value('value');

        return $value === null ? $default : max(1, (int) $value);
    }
}
