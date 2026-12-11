<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreHouseholdRequest;
use App\Http\Requests\UpdateHouseholdRequest;
use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\Household;
use App\Services\HouseholdQrService;
use App\Services\HouseholdReferenceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class HouseholdController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Household::class);

        $filters = request()->only(['barangay', 'classification', 'status']);
        $households = Household::query()
            ->with(['consumer.classification:id,name', 'consumer.user:id,name', 'barangay:id,name', 'purok:id,name'])
            ->when($filters['barangay'] ?? null, fn ($query, $id) => $query->where('barangay_id', $id))
            ->when($filters['classification'] ?? null, fn ($query, $id) => $query->whereHas('consumer', fn ($query) => $query->where('classification_id', $id)))
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('households/index', [
            'households' => $households,
            'filters' => $filters,
            'consumers' => Consumer::query()->with('classification:id,name')->latest()->get(['id', 'account_number', 'first_name', 'last_name']),
            'barangays' => Barangay::query()->with('puroks:id,barangay_id,name')->get(['id', 'name', 'code']),
            'defaultCenter' => ['lat' => 6.3039, 'lng' => 125.3278],
        ]);
    }

    public function store(StoreHouseholdRequest $request, HouseholdReferenceService $referenceService): RedirectResponse
    {
        Gate::authorize('create', Household::class);
        $data = $request->validated();
        $barangay = Barangay::findOrFail($data['barangay_id']);

        $household = Household::create([
            ...$data,
            'reference_number' => $referenceService->generate($barangay),
            'qr_token' => (string) Str::uuid(),
            'status' => 'unpaid',
            'status_computed_at' => now(),
        ]);

        activity()->causedBy($request->user())->performedOn($household)->event('created')->log('Staff created household');

        return back()->with('success', 'Household and QR reference created successfully.');
    }

    public function update(UpdateHouseholdRequest $request, Household $household): RedirectResponse
    {
        Gate::authorize('update', $household);
        $household->update($request->validated());

        return back()->with('success', 'Household updated successfully.');
    }

    public function printByBarangay(Barangay $barangay, HouseholdQrService $qrService): HttpResponse
    {
        Gate::authorize('viewAny', Household::class);
        $households = Household::query()
            ->where('barangay_id', $barangay->id)
            ->with('consumer')
            ->orderBy('reference_number')
            ->get();

        return response()->view('household-qr-sheet', [
            'barangay' => $barangay,
            'households' => $households,
            'qrService' => $qrService,
        ]);
    }

    public function destroy(Household $household): RedirectResponse
    {
        Gate::authorize('delete', $household);
        $household->delete();

        return back()->with('success', 'Household deleted successfully.');
    }
}
