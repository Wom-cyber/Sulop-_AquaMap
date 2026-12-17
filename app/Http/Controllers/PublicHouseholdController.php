<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Services\HouseholdQrService;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class PublicHouseholdController extends Controller
{
    public function show(string $token): Response
    {
        $household = Household::query()
            ->where('qr_token', $token)
            ->with(['bills' => fn ($query) => $query
                ->whereIn('status', ['unpaid', 'partially_paid', 'pending_verification'])
                ->withSum('paymentAllocations as paid_amount', 'amount')
                ->orderBy('due_date')
                ->orderBy('id')
                ->limit(1)])
            ->firstOrFail();

        $bill = $household->bills->first();

        return Inertia::render('households/public', [
            'referenceNumber' => $household->reference_number,
            'currentBillAmount' => $bill?->outstandingBalance(),
            'dueDate' => $bill?->due_date?->toDateString(),
        ]);
    }

    public function qr(Household $household, HouseholdQrService $qrService): HttpResponse
    {
        abort_unless(request()->user()?->hasAnyRole(['super_admin', 'staff']), 403);

        return response($qrService->svg($household), 200, [
            'Content-Type' => 'image/svg+xml',
            'Content-Disposition' => 'inline; filename="'.$household->reference_number.'.svg"',
        ]);
    }
}
