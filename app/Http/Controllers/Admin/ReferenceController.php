<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReferenceRequest;
use App\Models\Barangay;
use App\Models\Purok;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ReferenceController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Barangay::class);

        return Inertia::render('admin/reference/index', [
            'barangays' => Barangay::query()->with('puroks')->latest()->get(),
        ]);
    }

    public function store(ReferenceRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if ($data['type'] === 'barangay') {
            Gate::authorize('create', Barangay::class);
            $barangay = Barangay::create([
                'name' => $data['name'],
                'code' => strtoupper($data['code']),
                'is_active' => $data['is_active'],
            ]);
            activity()->causedBy($request->user())->performedOn($barangay)->event('created')->log('Super Admin created barangay');
        } else {
            Gate::authorize('create', Purok::class);
            $purok = Purok::create([
                'barangay_id' => $data['barangay_id'],
                'name' => $data['name'],
                'is_active' => $data['is_active'],
            ]);
            activity()->causedBy($request->user())->performedOn($purok)->event('created')->log('Super Admin created purok');
        }

        return back()->with('success', 'Reference data saved successfully.');
    }

    public function update(ReferenceRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if ($data['type'] === 'barangay') {
            $barangay = Barangay::findOrFail($request->integer('id'));
            Gate::authorize('update', $barangay);
            $barangay->update([
                'name' => $data['name'],
                'code' => strtoupper($data['code']),
                'is_active' => $data['is_active'],
            ]);
        } else {
            $purok = Purok::findOrFail($request->integer('id'));
            Gate::authorize('update', $purok);
            $purok->update([
                'barangay_id' => $data['barangay_id'],
                'name' => $data['name'],
                'is_active' => $data['is_active'],
            ]);
        }

        return back()->with('success', 'Reference data updated successfully.');
    }

    public function destroy(string $type, int $id): RedirectResponse
    {
        if ($type === 'barangay') {
            $barangay = Barangay::findOrFail($id);
            Gate::authorize('delete', $barangay);
            $barangay->delete();
        } else {
            $purok = Purok::findOrFail($id);
            Gate::authorize('delete', $purok);
            $purok->delete();
        }

        return back()->with('success', 'Reference data deleted successfully.');
    }
}
