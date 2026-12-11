<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingsRequest;
use App\Models\SystemSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', SystemSetting::class);

        $keys = [
            'warning_overdue_months',
            'disconnection_overdue_months',
            'gcash_service_fee',
            'tolerance_gcash_amount',
            'max_login_attempts',
            'session_timeout_minutes',
            'high_consumption_cubic_meters',
            'email_notifications_enabled',
        ];

        $settings = SystemSetting::query()->whereIn('key', $keys)->pluck('value', 'key');

        return Inertia::render('admin/settings/index', [
            'settings' => $settings,
        ]);
    }

    public function update(SettingsRequest $request): RedirectResponse
    {
        Gate::authorize('viewAny', SystemSetting::class);

        foreach ($request->validated() as $key => $value) {
            $group = str_contains($key, 'login') || str_contains($key, 'timeout') ? 'security' : (str_contains($key, 'gcash') || str_contains($key, 'tolerance') ? 'payment' : 'status');
            $setting = SystemSetting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) $value, 'group' => $group],
            );
            activity()->causedBy($request->user())->performedOn($setting)->event('updated')->log('Super Admin updated system setting');
        }

        return back()->with('success', 'Settings updated successfully.');
    }
}
