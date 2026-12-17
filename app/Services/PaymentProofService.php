<?php

namespace App\Services;

use App\Models\Bill;
use App\Models\PaymentProof;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PaymentProofService
{
    public function __construct(
        private readonly HouseholdStatusService $householdStatusService,
    ) {}

    public function upload(Bill $bill, User $user, UploadedFile $file): PaymentProof
    {
        if (! in_array($bill->status, ['unpaid', 'partially_paid', 'pending_verification'], true)) {
            throw new \DomainException('A payment proof can only be uploaded for an outstanding or pending bill.');
        }

        return DB::transaction(function () use ($bill, $user, $file) {
            $path = $file->store('payment-proofs', 'local');

            $proof = PaymentProof::create([
                'bill_id' => $bill->id,
                'uploaded_by' => $user->id,
                'file_path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType(),
                'file_size' => $file->getSize(),
                'screenshot_uploaded_at' => now(),
            ]);

            $bill->update(['status' => 'pending_verification']);
            $this->householdStatusService->recompute($bill->household()->firstOrFail());

            activity()
                ->causedBy($user)
                ->performedOn($bill)
                ->event('payment_proof_uploaded')
                ->withProperties(['proof_id' => $proof->id])
                ->log('Consumer uploaded GCash payment proof');

            return $proof;
        });
    }

    public function deleteFilesForProof(PaymentProof $proof): void
    {
        Storage::disk('local')->delete($proof->file_path);
    }
}
