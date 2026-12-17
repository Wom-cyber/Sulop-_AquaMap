<?php

namespace Tests\Feature;

use App\Services\QrCodeService;
use Tests\TestCase;

class PublicLoginQrTest extends TestCase
{
    public function test_public_print_page_provides_a_qr_code_for_the_configured_login_url(): void
    {
        config(['app.url' => 'https://aquamap.sulop.gov.ph']);
        $loginUrl = 'https://aquamap.sulop.gov.ph/login';
        $qrCodeDataUri = 'data:image/svg+xml;base64,'.base64_encode(app(QrCodeService::class)->svg($loginUrl));

        $this->get('/login-qr')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/login-qr')
                ->where('loginUrl', $loginUrl)
                ->where('qrCodeDataUri', $qrCodeDataUri)
                ->where('isLocalUrl', false));
    }

    public function test_print_page_warns_when_login_qr_uses_a_private_network_address(): void
    {
        config(['app.url' => 'http://10.0.8.231:8001']);

        $this->get('/login-qr')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/login-qr')
                ->where('loginUrl', 'http://10.0.8.231:8001/login')
                ->where('isLocalUrl', true));
    }
}
