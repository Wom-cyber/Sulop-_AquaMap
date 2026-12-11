<?php

namespace App\Services;

use App\Models\Household;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

class HouseholdQrService
{
    public function svg(Household $household): string
    {
        $url = route('household.public', ['token' => $household->qr_token]);
        $renderer = new ImageRenderer(
            new RendererStyle(300),
            new SvgImageBackEnd,
        );

        return (new Writer($renderer))->writeString($url);
    }
}
