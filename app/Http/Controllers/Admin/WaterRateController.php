<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\WaterRateRequest;
use App\Models\ConsumerClassification;
use App\Models\WaterRate;
use App\Services\SensitiveTotpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WaterRateController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', WaterRate::class);

        return Inertia::render('admin/water-rates/index', [
            'rates' => WaterRate::query()->with(['classification:id,name'])->latest()->get(),
            'classifications' => ConsumerClassification::query()->where('is_active', true)->get(['id', 'name']),
        ]);
    }

    public function store(WaterRateRequest $request, SensitiveTotpService $totp): RedirectResponse
    {
        Gate::authorize('create', WaterRate::class);

        if (! $totp->verify($request->user(), $request->string('totp_code')->toString(), 'change-water-rate')) {
            return back()->withErrors(['totp_code' => 'The authentication code is invalid or has already been used.']);
        }

        $data = $request->safe()->except(['totp_code']);
        $rate = WaterRate::create($data);
        activity()->causedBy($request->user())->performedOn($rate)->event('created')->log('Super Admin changed water rate');

        return back()->with('success', 'Water rate created successfully.');
    }

    public function update(WaterRateRequest $request, WaterRate $waterRate, SensitiveTotpService $totp): RedirectResponse
    {
        Gate::authorize('update', $waterRate);

        if (! $totp->verify($request->user(), $request->string('totp_code')->toString(), 'change-water-rate')) {
            return back()->withErrors(['totp_code' => 'The authentication code is invalid or has already been used.']);
        }

        $waterRate->update($request->safe()->except(['totp_code']));

        return back()->with('success', 'Water rate updated successfully.');
    }

    public function destroy(WaterRate $waterRate): RedirectResponse
    {
        Gate::authorize('delete', $waterRate);
        $waterRate->delete();

        return back()->with('success', 'Water rate deleted successfully.');
    }
}
