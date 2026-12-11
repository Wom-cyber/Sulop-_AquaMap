<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportGcashRequest;
use App\Models\GcashPayment;
use App\Services\GcashEmailParser;
use App\Services\PaymentMatcher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;

class GcashImportController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', GcashPayment::class);

        $payments = GcashPayment::query()
            ->with(['bill.household'])
            ->latest('gcash_imported_at')
            ->get();

        return Inertia::render('gcash/index', [
            'matched' => $payments->where('match_status', 'matched')->values(),
            'amountMismatch' => $payments->where('match_status', 'amount_mismatch')->values(),
            'unknownReference' => $payments->where('match_status', 'unknown_reference')->values(),
        ]);
    }

    public function import(
        ImportGcashRequest $request,
        GcashEmailParser $parser,
        PaymentMatcher $matcher,
    ): RedirectResponse {
        Gate::authorize('viewAny', GcashPayment::class);

        $source = $request->validated()['source'];
        $rows = [];

        if ($source === 'paste') {
            $rows = $parser->parse($request->string('email_text')->toString());
        } elseif ($source === 'eml') {
            $path = $request->file('email_file')->store('gcash-imports', 'local');
            $rows = $parser->parseEmailFile(Storage::disk('local')->path($path));
        } else {
            $spreadsheet = IOFactory::load($request->file('payment_file')->getRealPath());
            foreach ($spreadsheet->getActiveSheet()->toArray(null, true, true, true) as $index => $row) {
                if ($index === 1) {
                    continue;
                }
                $rows[] = [
                    'reference_number' => trim((string) ($row['A'] ?? '')),
                    'amount' => (float) str_replace([',', 'PHP', '₱'], '', (string) ($row['B'] ?? 0)),
                    'payment_date' => now(),
                    'source_data' => ['source' => 'spreadsheet', 'row' => $index],
                ];
            }
        }

        foreach ($rows as $row) {
            $payment = GcashPayment::create([
                ...$row,
                'match_status' => 'unknown_reference',
                'gcash_imported_at' => now(),
            ]);
            $matcher->match($payment);
        }

        activity()
            ->causedBy($request->user())
            ->event('gcash_import')
            ->withProperties(['count' => count($rows), 'source' => $source])
            ->log('Staff imported GCash payments');

        return back()->with('success', count($rows).' GCash payment lines imported.');
    }
}
