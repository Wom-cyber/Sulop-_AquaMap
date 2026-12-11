<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BillingPeriodRequest;
use App\Models\BillingPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BillingPeriodController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', BillingPeriod::class);

        return Inertia::render('admin/billing-periods/index', [
            'periods' => BillingPeriod::query()->latest('period_start')->paginate(20),
        ]);
    }

    public function store(BillingPeriodRequest $request): RedirectResponse
    {
        Gate::authorize('create', BillingPeriod::class);
        $period = BillingPeriod::create($request->validated());
        activity()->causedBy($request->user())->performedOn($period)->event('created')->log('Super Admin created billing period');

        return back()->with('success', 'Billing period created successfully.');
    }

    public function update(BillingPeriodRequest $request, BillingPeriod $billingPeriod): RedirectResponse
    {
        Gate::authorize('update', $billingPeriod);
        $billingPeriod->update($request->validated());

        return back()->with('success', 'Billing period updated successfully.');
    }

    public function destroy(BillingPeriod $billingPeriod): RedirectResponse
    {
        Gate::authorize('delete', $billingPeriod);
        $billingPeriod->delete();

        return back()->with('success', 'Billing period deleted successfully.');
    }
}
