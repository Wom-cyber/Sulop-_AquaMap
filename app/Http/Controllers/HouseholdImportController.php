<?php

namespace App\Http\Controllers;

use App\Http\Requests\HouseholdImportRequest;
use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\User;
use App\Services\HouseholdReferenceService;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HouseholdImportController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Consumer::class);

        return Inertia::render('imports/households', [
            'preview' => session('household_import_preview'),
        ]);
    }

    public function preview(HouseholdImportRequest $request): Response
    {
        Gate::authorize('viewAny', Consumer::class);

        $spreadsheet = IOFactory::load($request->file('file')->getRealPath());
        $rows = $spreadsheet->getActiveSheet()->toArray(null, true, true, true);
        array_shift($rows);

        $valid = [];
        $errors = [];

        foreach ($rows as $index => $row) {
            $line = $index + 2;
            $name = trim((string) ($row['A'] ?? ''));
            $email = strtolower(trim((string) ($row['B'] ?? '')));
            $barangayName = trim((string) ($row['C'] ?? ''));
            $purokName = trim((string) ($row['D'] ?? ''));
            $classificationName = trim((string) ($row['E'] ?? ''));
            $latitude = (float) ($row['F'] ?? 0);
            $longitude = (float) ($row['G'] ?? 0);

            $rowErrors = [];
            if ($name === '') {
                $rowErrors[] = 'Missing consumer name';
            }
            if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $rowErrors[] = 'Invalid or missing email';
            } elseif (User::where('email', $email)->exists()) {
                $rowErrors[] = 'Duplicate email';
            }
            $barangay = Barangay::where('name', $barangayName)->first();
            if (! $barangay) {
                $rowErrors[] = 'Missing or unknown barangay';
            }
            $purok = $barangay?->puroks()->where('name', $purokName)->first();
            if (! $purok) {
                $rowErrors[] = 'Missing or unknown purok';
            }
            $classification = ConsumerClassification::where('name', $classificationName)->first();
            if (! $classification) {
                $rowErrors[] = 'Invalid classification';
            }
            if ($latitude < -90 || $latitude > 90 || $longitude < -180 || $longitude > 180) {
                $rowErrors[] = 'Invalid map coordinates';
            }

            if ($rowErrors === []) {
                $valid[] = compact('name', 'email', 'barangay', 'purok', 'classification', 'latitude', 'longitude');
            } else {
                $errors[] = ['row' => $line, 'errors' => $rowErrors];
            }
        }

        $preview = ['validCount' => count($valid), 'errorCount' => count($errors), 'errors' => $errors];
        session(['household_import_preview' => $preview, 'household_import_valid_rows' => $valid]);

        return Inertia::render('imports/households', ['preview' => $preview]);
    }

    public function import(HouseholdReferenceService $referenceService)
    {
        Gate::authorize('create', Consumer::class);
        $validRows = session('household_import_valid_rows', []);
        $imported = 0;

        foreach ($validRows as $row) {
            $temporaryPassword = Str::random(16).'A1!';
            $parts = preg_split('/\s+/', trim($row['name']), 2);
            $firstName = $parts[0] ?? 'Consumer';
            $lastName = $parts[1] ?? 'Imported';

            $user = User::create([
                'name' => $row['name'],
                'email' => $row['email'],
                'password' => Hash::make($temporaryPassword),
                'role' => 'consumer',
                'account_status' => 'active',
                'force_password_change' => true,
                'temporary_password_expires_at' => now()->addHours(24),
            ]);
            $user->assignRole('consumer');

            $consumer = Consumer::create([
                'user_id' => $user->id,
                'account_number' => sprintf('ACC-%04d', Consumer::count()),
                'first_name' => $firstName,
                'middle_name' => null,
                'last_name' => $lastName,
                'classification_id' => $row['classification']->id,
                'account_status' => 'active',
                'activated_at' => now(),
            ]);

            Household::create([
                'consumer_id' => $consumer->id,
                'barangay_id' => $row['barangay']->id,
                'purok_id' => $row['purok']->id,
                'reference_number' => $referenceService->generate($row['barangay']),
                'qr_token' => (string) Str::uuid(),
                'latitude' => $row['latitude'],
                'longitude' => $row['longitude'],
                'status' => 'unpaid',
                'status_computed_at' => now(),
            ]);

            $imported++;
        }

        session()->forget(['household_import_preview', 'household_import_valid_rows']);

        return back()->with('success', "{$imported} valid records imported.");
    }

    public function template(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $handle = fopen('php://output', 'wb');
            fputcsv($handle, ['name', 'email', 'barangay', 'purok', 'classification', 'latitude', 'longitude']);
            fputcsv($handle, ['Juan Dela Cruz', 'juan@example.com', 'Poblacion', 'Purok 1', 'Residential', '6.5981408', '125.3448375']);
            fclose($handle);
        }, 'sulop_household_import_template.csv', ['Content-Type' => 'text/csv']);
    }

    public function errorReport(): StreamedResponse
    {
        $preview = session('household_import_preview', ['errors' => []]);

        return response()->streamDownload(function () use ($preview) {
            $handle = fopen('php://output', 'wb');
            fputcsv($handle, ['row', 'errors']);
            foreach ($preview['errors'] as $error) {
                fputcsv($handle, [$error['row'], implode('; ', $error['errors'])]);
            }
            fclose($handle);
        }, 'sulop_household_import_errors.csv', ['Content-Type' => 'text/csv']);
    }
}
