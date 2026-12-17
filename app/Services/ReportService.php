<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\Consumer;
use App\Models\GcashPayment;
use App\Models\MeterReading;
use App\Models\PaymentProof;
use Illuminate\Support\Collection;

class ReportService
{
    public function data(string $type, array $filters): array
    {
        return match ($type) {
            'consumers' => $this->consumers($filters),
            'consumption' => $this->consumption($filters),
            'billing' => $this->billing($filters),
            'payments' => $this->payments($filters),
            'verification_time' => $this->verificationTime($filters),
            default => throw new \InvalidArgumentException('Unknown report type.'),
        };
    }

    public function headings(string $type): array
    {
        return match ($type) {
            'consumers' => ['Account', 'Name', 'Classification', 'Barangay', 'Purok', 'Status'],
            'consumption' => ['Reference', 'Barangay', 'Purok', 'Billing Month', 'Previous', 'Current', 'Consumption', 'High Flag'],
            'billing' => ['Reference', 'Barangay', 'Billing Period', 'Consumption', 'Bill Amount', 'Paid Amount', 'Balance Due', 'Due Date', 'Status'],
            'payments' => ['Reference', 'Imported Amount', 'Amount Recorded', 'Applied to Bills', 'Household Credit', 'Service Fee Excluded', 'Payment Date', 'Match Status', 'Bill Status', 'Imported At', 'Confirmed At'],
            'verification_time' => ['Month', 'Confirmed Payments', 'Average Hours', 'Average Days'],
        };
    }

    private function applyDateFilters($query, string $column, array $filters): void
    {
        if (! empty($filters['date_from'])) {
            $query->whereDate($column, '>=', $filters['date_from']);
        }
        if (! empty($filters['date_to'])) {
            $query->whereDate($column, '<=', $filters['date_to']);
        }
    }

    private function consumers(array $filters): array
    {
        $query = Consumer::query()
            ->with(['classification:id,name', 'households.barangay:id,name', 'households.purok:id,name'])
            ->orderBy('account_number');

        if (! empty($filters['classification_id'])) {
            $query->where('classification_id', $filters['classification_id']);
        }
        if (! empty($filters['barangay_id'])) {
            $query->whereHas('households', fn ($q) => $q->where('barangay_id', $filters['barangay_id']));
        }

        return $query->get()->map(function (Consumer $consumer) {
            $household = $consumer->households->first();

            return [
                $consumer->account_number,
                trim("{$consumer->first_name} {$consumer->middle_name} {$consumer->last_name}"),
                $consumer->classification?->name,
                $household?->barangay?->name,
                $household?->purok?->name,
                $consumer->account_status,
            ];
        })->all();
    }

    private function consumption(array $filters): array
    {
        $query = MeterReading::query()
            ->with([
                'household' => fn ($query) => $query->withTrashed()->with(['barangay', 'purok']),
                'billingPeriod',
            ])
            ->orderBy('billing_period_id');

        $this->applyDateFilters($query, 'created_at', $filters);

        return $query->get()->map(fn (MeterReading $reading) => [
            $reading->household?->reference_number,
            $reading->household?->barangay?->name,
            $reading->household?->purok?->name,
            $reading->billingPeriod?->name,
            (float) $reading->previous_reading,
            (float) $reading->current_reading,
            (float) $reading->consumption,
            $reading->high_consumption_flag ? 'Yes' : 'No',
        ])->all();
    }

    private function billing(array $filters): array
    {
        $query = Bill::query()
            ->with([
                'household' => fn ($query) => $query->withTrashed()->with('barangay'),
                'billingPeriod',
            ])
            ->withSum('paymentAllocations as paid_amount', 'amount')
            ->orderBy('due_date');

        $this->applyDateFilters($query, 'due_date', $filters);

        return $query->get()->map(fn (Bill $bill) => [
            $bill->household?->reference_number,
            $bill->household?->barangay?->name,
            $bill->billingPeriod?->name,
            (float) $bill->consumption,
            (float) $bill->amount,
            $bill->paidAmount(),
            $bill->outstandingBalance(),
            $bill->due_date->toDateString(),
            $bill->status,
        ])->all();
    }

    private function payments(array $filters): array
    {
        $query = GcashPayment::query()
            ->with([
                'bill.household' => fn ($query) => $query->withTrashed(),
                'confirmation',
            ])
            ->orderBy('payment_date');

        $this->applyDateFilters($query, 'payment_date', $filters);

        return $query->get()->map(function (GcashPayment $payment) {
            $confirmation = $payment->confirmation;

            return [
                $payment->reference_number,
                (float) $payment->amount,
                $confirmation ? (float) $confirmation->amount : null,
                $confirmation ? (float) $confirmation->applied_amount : null,
                $confirmation ? (float) $confirmation->credit_amount : null,
                $confirmation ? (float) $confirmation->service_fee_amount : null,
                $payment->payment_date->toDateTimeString(),
                $payment->match_status,
                $payment->bill?->status,
                $payment->gcash_imported_at?->toDateTimeString(),
                $payment->staff_confirmed_at?->toDateTimeString(),
            ];
        })->all();
    }

    private function verificationTime(array $filters): array
    {
        $query = PaymentProof::query()
            ->with(['bill.gcashPayments'])
            ->whereNotNull('screenshot_uploaded_at');

        $this->applyDateFilters($query, 'screenshot_uploaded_at', $filters);

        $monthly = $query->get()
            ->flatMap(function (PaymentProof $proof) {
                return $proof->bill?->gcashPayments
                    ->whereNotNull('staff_confirmed_at')
                    ->map(function (GcashPayment $payment) use ($proof) {
                        $hours = $proof->screenshot_uploaded_at->diffInSeconds($payment->staff_confirmed_at) / 3600;

                        return [
                            'month' => $payment->staff_confirmed_at->format('Y-m'),
                            'hours' => max(0, $hours),
                        ];
                    }) ?? collect();
            })
            ->groupBy('month')
            ->map(function (Collection $items, string $month) {
                $averageHours = $items->avg('hours');

                return [
                    $month,
                    $items->count(),
                    round($averageHours, 2),
                    round($averageHours / 24, 2),
                ];
            })
            ->sortKeys()
            ->values()
            ->all();

        return $monthly;
    }
}
