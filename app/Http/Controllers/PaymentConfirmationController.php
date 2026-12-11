<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConfirmGcashPaymentRequest;
use App\Models\ElectronicConfirmation;
use App\Models\GcashPayment;
use App\Services\ElectronicPaymentConfirmationService;
use App\Services\SensitiveTotpService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;

class PaymentConfirmationController extends Controller
{
    public function confirm(
        ConfirmGcashPaymentRequest $request,
        SensitiveTotpService $totp,
        ElectronicPaymentConfirmationService $confirmationService,
    ): RedirectResponse {
        Gate::authorize('viewAny', GcashPayment::class);

        if (! $totp->verify($request->user(), $request->string('totp_code')->toString(), 'confirm-gcash-payment')) {
            return back()->withErrors(['totp_code' => 'The authentication code is invalid or has already been used.']);
        }

        $payment = GcashPayment::findOrFail($request->integer('gcash_payment_id'));

        try {
            $confirmationService->confirm($payment, $request->user());
        } catch (\DomainException $exception) {
            return back()->withErrors(['gcash_payment_id' => $exception->getMessage()]);
        }

        return back()->with('success', 'Payment confirmed and marked paid.');
    }

    public function download(ElectronicConfirmation $confirmation): HttpResponse
    {
        Gate::authorize('view', $confirmation->bill);
        $confirmation->load(['bill.household', 'gcashPayment']);

        $pdf = Pdf::loadView('payment-confirmation', [
            'confirmation' => $confirmation,
            'household' => $confirmation->bill->household,
        ]);

        return $pdf->download($confirmation->confirmation_number.'.pdf');
    }
}
