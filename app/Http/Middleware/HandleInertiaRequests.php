<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $canViewTemporaryPasswords = in_array(
            $user?->role,
            ['super_admin', 'staff'],
            true,
        );
        $canViewAccountNotifications = $user?->role !== 'consumer'
            || $user->consumer?->account_verified_at !== null;

        return [
            ...parent::share($request),
            ...($canViewTemporaryPasswords ? [
                'temporaryPassword' => fn () => $request->session()->get('temporaryPassword'),
            ] : []),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'notificationsUnreadCount' => $canViewAccountNotifications
                ? ($user?->unreadNotifications()->count() ?? 0)
                : 0,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
