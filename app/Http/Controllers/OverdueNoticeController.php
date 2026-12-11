<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\OverdueNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OverdueNoticeController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Household::class);

        $status = $request->string('status')->toString();
        $households = Household::query()
            ->whereIn('status', ['warning', 'disconnection_notice'])
            ->with(['consumer.user', 'barangay:id,name', 'purok:id,name'])
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'disconnection_notice' THEN 0 ELSE 1 END")
            ->get();

        return Inertia::render('overdue/index', [
            'households' => $households,
            'notices' => OverdueNotice::query()
                ->with('household.consumer.user')
                ->latest('generated_at')
                ->limit(100)
                ->get(),
            'filterStatus' => $status,
        ]);
    }
}
