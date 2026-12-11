<?php

namespace App\Services;

use App\Models\Barangay;
use App\Models\Household;

class HouseholdReferenceService
{
    public function generate(Barangay $barangay): string
    {
        $maximum = Household::query()
            ->where('barangay_id', $barangay->id)
            ->pluck('reference_number')
            ->map(fn (string $reference) => (int) substr($reference, -6))
            ->max() ?? 0;

        do {
            $maximum++;
            $reference = sprintf('SUL-%s-%06d', $barangay->code, $maximum);
        } while (Household::withTrashed()->where('reference_number', $reference)->exists());

        return $reference;
    }
}
