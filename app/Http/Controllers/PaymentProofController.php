<?php

namespace App\Http\Controllers;

use App\Http\Requests\UploadPaymentProofRequest;
use App\Models\Bill;
use App\Models\PaymentProof;
use App\Services\PaymentProofService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PaymentProofController extends Controller
{
    public function store(UploadPaymentProofRequest $request, Bill $bill, PaymentProofService $service): RedirectResponse
    {
        Gate::authorize('view', $bill);
        Gate::authorize('create', PaymentProof::class);

        try {
            $service->upload($bill, $request->user(), $request->file('proof'));
        } catch (\DomainException $exception) {
            return back()->withErrors(['proof' => $exception->getMessage()]);
        }

        return back()->with('success', 'Payment screenshot uploaded. The bill is now awaiting staff verification.');
    }

    public function file(PaymentProof $paymentProof): BinaryFileResponse
    {
        Gate::authorize('view', $paymentProof);

        $disk = Storage::disk('local');
        abort_unless($disk->exists($paymentProof->file_path), 404);

        return response()->file($disk->path($paymentProof->file_path), [
            'Content-Type' => $paymentProof->mime_type,
            'X-Content-Type-Options' => 'nosniff',
            'Content-Disposition' => 'inline',
        ]);
    }
}
