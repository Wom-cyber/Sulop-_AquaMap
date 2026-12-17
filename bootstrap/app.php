<?php

use App\Http\Middleware\EnforceSessionTimeout;
use App\Http\Middleware\EnsureAccountActive;
use App\Http\Middleware\EnsureRoleEmailIsVerified;
use App\Http\Middleware\EnsureWaterAccountVerified;
use App\Http\Middleware\EnsurePasswordChanged;
use App\Http\Middleware\EnsureTwoFactorEnabled;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Spatie\Permission\Middleware\RoleMiddleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            EnsureAccountActive::class,
            EnforceSessionTimeout::class,
        ]);

        $middleware->alias([
            'email.verified' => EnsureRoleEmailIsVerified::class,
            'password.changed' => EnsurePasswordChanged::class,
            'two-factor.enabled' => EnsureTwoFactorEnabled::class,
            'water-account.verified' => EnsureWaterAccountVerified::class,
            'role' => RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
