<?php

namespace App\Http\Controllers;

use App\Models\Barangay;
use App\Models\ConsumerClassification;
use App\Models\Household;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PaymentMapController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Household::class);

        $query = Household::query()
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->with(['barangay:id,name', 'purok:id,name', 'consumer.classification:id,name']);

        if ($request->filled('barangay')) {
            $query->where('barangay_id', $request->integer('barangay'));
        }
        if ($request->filled('classification')) {
            $query->whereHas('consumer', fn ($q) => $q->where('classification_id', $request->integer('classification')));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }

        $households = $query->orderBy('id')->get([
            'id', 'consumer_id', 'barangay_id', 'purok_id', 'reference_number',
            'latitude', 'longitude', 'status',
        ]);

        $counts = $households->groupBy('status')->map->count();

        return Inertia::render('map/index', [
            'households' => $households,
            'counts' => $counts,
            'barangays' => Barangay::query()->orderBy('name')->get(['id', 'name']),
            'classifications' => ConsumerClassification::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'filters' => $request->only(['barangay', 'classification', 'status']),
        ]);
    }
}
