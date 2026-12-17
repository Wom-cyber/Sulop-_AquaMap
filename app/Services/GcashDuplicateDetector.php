<?php

namespace App\Services;

use App\Models\GcashPayment;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use LogicException;

class GcashDuplicateDetector
{
    /**
     * Create a stable identity only when the imported data contains enough
     * detail to distinguish one payment from another.
     */
    public function fingerprint(array $row): ?string
    {
        $sourceData = $row['source_data'] ?? [];
        $reference = Str::upper(trim((string) ($row['reference_number'] ?? '')));
        $amount = $row['amount'] ?? null;

        if ($reference === '' || ! is_numeric($amount)) {
            return null;
        }

        if (($sourceData['payment_date_provided'] ?? false) && ! empty($row['payment_date'])) {
            $identity = implode('|', [
                $reference,
                number_format((float) $amount, 2, '.', ''),
                Carbon::parse($row['payment_date'])->format('Y-m-d H:i:s'),
            ]);

            return hash('sha256', $identity);
        }

        $rawLine = trim((string) ($sourceData['raw_line'] ?? ''));
        if (($sourceData['source'] ?? null) === 'email' && $rawLine !== '') {
            $normalizedLine = preg_replace('/\s+/', ' ', Str::lower($rawLine));

            return hash('sha256', (string) $normalizedLine);
        }

        return null;
    }

    /**
     * Register the first copy of an imported payment, or return its original.
     * The unique fingerprint record makes simultaneous imports race-safe.
     */
    public function register(GcashPayment $payment, ?string $fingerprint): ?GcashPayment
    {
        if ($fingerprint === null) {
            return null;
        }

        $inserted = DB::table('gcash_payment_fingerprints')->insertOrIgnore([
            'fingerprint' => $fingerprint,
            'gcash_payment_id' => $payment->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        if ($inserted === 1) {
            return null;
        }

        $originalId = DB::table('gcash_payment_fingerprints')
            ->where('fingerprint', $fingerprint)
            ->value('gcash_payment_id');

        if ($originalId === null) {
            throw new LogicException('A duplicate GCash fingerprint has no original payment.');
        }

        return GcashPayment::query()->findOrFail($originalId);
    }
}
