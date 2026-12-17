<?php

namespace App\Http\Controllers;

use App\Services\QrCodeService;
use Inertia\Inertia;
use Inertia\Response;

class PublicLoginQrController extends Controller
{
    public function __invoke(QrCodeService $qrCodeService): Response
    {
        $loginUrl = $qrCodeService->urlForRoute('login');
        $host = parse_url($loginUrl, PHP_URL_HOST);
        $isPrivateIp = is_string($host)
            && filter_var($host, FILTER_VALIDATE_IP) !== false
            && filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false;

        $isLocalUrl = ! is_string($host)
            || in_array(strtolower($host), ['localhost', '::1'], true)
            || str_ends_with(strtolower($host), '.local')
            || str_ends_with(strtolower($host), '.test')
            || $isPrivateIp;

        return Inertia::render('public/login-qr', [
            'loginUrl' => $loginUrl,
            'qrCodeDataUri' => 'data:image/svg+xml;base64,'.base64_encode($qrCodeService->svg($loginUrl)),
            'isLocalUrl' => $isLocalUrl,
        ]);
    }
}
