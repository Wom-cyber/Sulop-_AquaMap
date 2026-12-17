<?php

namespace App\Services;

use Illuminate\Support\Carbon;
use InvalidArgumentException;

class GcashEmailParser
{
    /**
     * Placeholder format until the real Municipality GCash email format is provided.
     * The imported amount is the total charged, including the configured GCash service fee.
     * Format: GCASH_PAYMENT|SUL-POB-000001|375.00|2026-12-11 10:30:00
     */
    public function parse(string $content): array
    {
        $payments = [];

        foreach (preg_split('/\R/', trim($content)) ?: [] as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, 'GCASH_PAYMENT')) {
                if (str_starts_with($line, 'GCASH_PAYMENT') && str_contains($line, '|')) {
                    $parts = array_map('trim', explode('|', $line));
                    if (count($parts) >= 4) {
                        $payments[] = [
                            'reference_number' => $parts[1],
                            'amount' => (float) str_replace([',', 'PHP', ' '], '', $parts[2]),
                            'payment_date' => Carbon::parse($parts[3]),
                            'source_data' => [
                                'source' => 'email',
                                'placeholder_format' => true,
                                'payment_date_provided' => true,
                                'raw_line' => $line,
                            ],
                        ];

                        continue;
                    }
                }
            }

            if (! preg_match('/SUL-[A-Z]{3}-\d{6}/', $line, $reference) ||
                ! preg_match('/(?:PHP|₱)?\s*([0-9][0-9,]*\.[0-9]{2})/iu', $line, $amount)) {
                continue;
            }

            $payments[] = [
                'reference_number' => $reference[0],
                'amount' => (float) str_replace(',', '', $amount[1]),
                'payment_date' => now(),
                'source_data' => [
                    'source' => 'email',
                    'placeholder_format' => true,
                    'payment_date_provided' => false,
                    'raw_line' => $line,
                ],
            ];
        }

        return $payments;
    }

    public function parseEmailFile(string $path): array
    {
        $content = file_get_contents($path);
        if ($content === false) {
            throw new InvalidArgumentException('The .eml file could not be read.');
        }

        $parts = preg_split('/\r?\n\r?\n/', $content, 2);

        return $this->parse($parts[1] ?? $content);
    }
}
