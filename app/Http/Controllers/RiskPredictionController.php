<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\RiskPrediction;
use App\Notifications\AquaMapNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RiskPredictionController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Household::class);

        $latestMonth = RiskPrediction::query()->max('prediction_month');
        $predictions = RiskPrediction::query()
            ->when($latestMonth, fn ($query) => $query->where('prediction_month', $latestMonth))
            ->with(['household.consumer.user', 'household.barangay', 'household.purok'])
            ->orderByDesc('risk_score')
            ->get();

        return Inertia::render('risk/index', [
            'predictions' => $predictions,
            'predictionMonth' => $latestMonth ? Carbon::parse($latestMonth)->toDateString() : null,
        ]);
    }

    public function remind(RiskPrediction $prediction): RedirectResponse
    {
        Gate::authorize('viewAny', Household::class);
        $consumer = $prediction->household?->consumer?->user;
        abort_if(! $consumer, 404);

        $consumer->notify(new AquaMapNotification(
            'Household Payment Reminder',
            'Please review your water bill and make a payment before the due date.',
        ));

        activity()
            ->causedBy(request()->user())
            ->performedOn($prediction)
            ->event('reminder_sent')
            ->log('Staff sent household risk reminder');

        return back()->with('success', 'Reminder sent.');
    }
}
