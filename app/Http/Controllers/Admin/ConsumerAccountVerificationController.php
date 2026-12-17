<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewWaterAccountVerificationRequest;
use App\Http\Requests\UnlinkWaterAccountRequest;
use App\Models\Consumer;
use App\Models\ConsumerAccountVerification;
use App\Services\WaterAccountVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerAccountVerificationController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', ConsumerAccountVerification::class);

        $accountFilter = $request->string('account_status')->toString();
        $requestedVerificationFilter = $request->string('verification_status')->toString();
        $verificationFilter = in_array(
            $requestedVerificationFilter,
            ['needs_review', 'verified', 'approved', 'rejected', 'unlinked', 'superseded'],
            true,
        ) ? $requestedVerificationFilter : '';

        return Inertia::render('admin/water-account-verifications/index', [
            'accounts' => Consumer::query()
                ->with([
                    'classification:id,name',
                    'user:id,name,email',
                    'households:id,consumer_id,address',
                    'latestAccountVerification:id,consumer_id,status,requested_at,decided_at',
                ])
                ->when($accountFilter === 'verified', fn ($query) => $query->whereNotNull('account_verified_at'))
                ->when($accountFilter === 'unverified', fn ($query) => $query->whereNull('account_verified_at'))
                ->orderBy('account_number')
                ->paginate(20, ['*'], 'accounts_page')
                ->withQueryString(),
            'verifications' => ConsumerAccountVerification::query()
                ->with([
                    'consumer:id,account_number',
                    'requester:id,name,email',
                    'reviewer:id,name',
                ])
                ->when($verificationFilter !== '', fn ($query) => $query->where('status', $verificationFilter))
                ->latest('requested_at')
                ->paginate(20, ['*'], 'history_page')
                ->withQueryString(),
            'filters' => [
                'account_status' => in_array($accountFilter, ['verified', 'unverified'], true) ? $accountFilter : '',
                'verification_status' => $verificationFilter,
            ],
        ]);
    }

    public function review(
        ReviewWaterAccountVerificationRequest $request,
        ConsumerAccountVerification $verification,
        WaterAccountVerificationService $verificationService,
    ): RedirectResponse {
        Gate::authorize('review', $verification);

        $data = $request->validated();
        $verificationService->review(
            $verification,
            $request->user(),
            $data['decision'],
            $data['decision_reason'],
        );
        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'The water account verification request was reviewed.',
        ]);

        return back()->with('success', 'The water account verification request was reviewed.');
    }

    public function unlink(
        UnlinkWaterAccountRequest $request,
        Consumer $consumer,
        WaterAccountVerificationService $verificationService,
    ): RedirectResponse {
        Gate::authorize('manageAccountVerification', $consumer);

        $verificationService->unlink(
            $consumer,
            $request->user(),
            $request->validated('reason'),
        );
        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'The water account was unlinked.',
        ]);

        return back()->with('success', 'The water account was unlinked and its verification history was retained.');
    }
}
