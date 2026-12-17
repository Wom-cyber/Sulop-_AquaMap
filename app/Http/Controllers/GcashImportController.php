<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportGcashRequest;
use App\Models\GcashPayment;
use App\Services\GcashEmailParser;
use App\Services\GcashDuplicateDetector;
use App\Services\PaymentMatcher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class GcashImportController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', GcashPayment::class);

        $payments = GcashPayment::query()
            ->with([
                'bill.household',
                'bill.paymentProofs',
                'bill.paymentAllocations',
                'duplicateOf.bill.paymentProofs',
            ])
            ->latest('gcash_imported_at')
            ->get()
            ->each(static function (GcashPayment $payment): void {
                if ($payment->bill) {
                    $bill = $payment->bill;
                    $bill->setAttribute('outstanding_balance', $bill->outstandingBalance());
                    $bill->unsetRelation('paymentAllocations');
                }
            });

        return Inertia::render('gcash/index', [
            'matched' => $payments->where('match_status', 'matched')->values(),
            'partialPayments' => $payments->where('match_status', 'partial_payment')->values(),
            'overpayments' => $payments->where('match_status', 'overpayment')->values(),
            'amountMismatch' => $payments->where('match_status', 'amount_mismatch')->values(),
            'unknownReference' => $payments->where('match_status', 'unknown_reference')->values(),
            'possibleDuplicates' => $payments->where('match_status', 'possible_duplicate')->values(),
        ]);
    }

    public function import(
        ImportGcashRequest $request,
        GcashEmailParser $parser,
        GcashDuplicateDetector $duplicateDetector,
        PaymentMatcher $matcher,
    ): RedirectResponse {
        Gate::authorize('viewAny', GcashPayment::class);

        $path = $request->file('email_file')->store('gcash-imports', 'local');
        $rows = $parser->parseEmailFile(Storage::disk('local')->path($path));
        $source = 'eml';

        $duplicateCount = 0;
        foreach ($rows as $row) {
            $fingerprint = $duplicateDetector->fingerprint($row);

            DB::transaction(function () use ($row, $fingerprint, $duplicateDetector, $matcher, &$duplicateCount): void {
                $payment = GcashPayment::create([
                    ...$row,
                    'match_status' => 'unknown_reference',
                    'gcash_imported_at' => now(),
                ]);
                $duplicateOf = $duplicateDetector->register($payment, $fingerprint);

                if ($duplicateOf !== null) {
                    $payment->update([
                        'match_status' => 'possible_duplicate',
                        'duplicate_of_id' => $duplicateOf->id,
                    ]);
                    $duplicateCount++;

                    return;
                }

                $matcher->match($payment);
            });
        }

        activity()
            ->causedBy($request->user())
            ->event('gcash_import')
            ->withProperties([
                'count' => count($rows),
                'possible_duplicates' => $duplicateCount,
                'source' => $source,
            ])
            ->log('Staff imported GCash payments');

        $message = count($rows).' GCash payment lines imported.';
        if ($duplicateCount > 0) {
            $message .= " {$duplicateCount} possible duplicate(s) were flagged for review.";
        }

        return back()->with('success', $message);
    }

    public function markSeparate(
        Request $request,
        GcashPayment $payment,
        PaymentMatcher $matcher,
    ): RedirectResponse {
        Gate::authorize('viewAny', GcashPayment::class);

        $wasMarkedSeparate = DB::transaction(function () use ($request, $payment, $matcher): bool {
            $payment = GcashPayment::query()->lockForUpdate()->findOrFail($payment->id);

            if ($payment->match_status !== 'possible_duplicate') {
                return false;
            }

            $originalId = $payment->duplicate_of_id;
            $payment->update([
                'match_status' => 'unknown_reference',
                'duplicate_of_id' => null,
                'bill_id' => null,
            ]);
            $matcher->match($payment);

            activity()
                ->causedBy($request->user())
                ->performedOn($payment)
                ->event('gcash_duplicate_reviewed')
                ->withProperties(['original_payment_id' => $originalId])
                ->log('Staff reviewed possible duplicate as a separate payment');

            return true;
        });

        if (! $wasMarkedSeparate) {
            return back()->withErrors([
                'gcash_payment_id' => 'This payment is no longer marked as a possible duplicate.',
            ]);
        }

        return back()->with('success', 'Payment was re-matched as a separate transaction. Confirm only after verifying the receipt.');
    }
}
