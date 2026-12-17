<?php

namespace App\Services;

use App\Models\Household;

class HouseholdQrService
{
    public function __construct(private readonly QrCodeService $qrCodeService) {}

    public function svg(Household $household): string
    {
        $url = $this->qrCodeService->urlForRoute('household.public', [
            'token' => $household->qr_token,
        ]);

        return $this->qrCodeService->svg($url);
    }
}
