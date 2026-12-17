<?php

namespace App\Http\Controllers;

use App\Http\Requests\SubmitWaterAccountVerificationRequest;
use App\Models\ConsumerAccountVerification;
use App\Models\ConsumerClassification;
use App\Services\WaterAccountVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerAccountVerificationController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        Gate::authorize('create', ConsumerAccountVerification::class);

        if ($request->user()->consumer?->account_verified_at !== null) {
            return to_route('consumer.dashboard');
        }

        return Inertia::render('consumer/account-verification', [
            'classifications' => ConsumerClassification::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'reviewPending' => ConsumerAccountVerification::query()
                ->where('requested_by', $request->user()->id)
                ->where('status', 'needs_review')
                ->exists(),
            'status' => $request->session()->get('status'),
        ]);
    }

    public function store(
        SubmitWaterAccountVerificationRequest $request,
        WaterAccountVerificationService $verificationService,
    ): RedirectResponse {
        if ($request->user()->consumer?->account_verified_at !== null) {
            return to_route('consumer.dashboard');
        }

        $verification = $verificationService->submit($request->user(), $request->validated());

        if ($verification->status === 'verified') {
            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Your water account has been verified.',
            ]);

            return to_route('consumer.dashboard')->with('success', 'Your water account has been verified.');
        }

        Inertia::flash('toast', [
            'type' => 'error',
            'message' => 'We could not verify those details. Please check the form and try again.',
        ]);

        return back()->withErrors([
            'verification' => 'We could not verify these details against the official water account records. Check the information against your latest water bill and try again. If you still need help, contact the Municipal Water System Office. A review request has been recorded.',
        ])->with('verification_pending', true);
    }
}
