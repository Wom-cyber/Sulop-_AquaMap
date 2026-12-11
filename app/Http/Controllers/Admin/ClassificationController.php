<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ClassificationRequest;
use App\Models\ConsumerClassification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ClassificationController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', ConsumerClassification::class);

        return Inertia::render('admin/classifications/index', [
            'classifications' => ConsumerClassification::query()->latest()->get(),
        ]);
    }

    public function store(ClassificationRequest $request): RedirectResponse
    {
        Gate::authorize('create', ConsumerClassification::class);
        $classification = ConsumerClassification::create($request->safe()->only(['name', 'slug', 'is_active']));
        activity()->causedBy($request->user())->performedOn($classification)->event('created')->log('Super Admin created classification');

        return back()->with('success', 'Classification created successfully.');
    }

    public function update(ClassificationRequest $request, ConsumerClassification $classification): RedirectResponse
    {
        Gate::authorize('update', $classification);
        $classification->update($request->safe()->only(['name', 'slug', 'is_active']));

        return back()->with('success', 'Classification updated successfully.');
    }

    public function destroy(ConsumerClassification $classification): RedirectResponse
    {
        Gate::authorize('delete', $classification);
        $classification->delete();

        return back()->with('success', 'Classification deleted successfully.');
    }
}
