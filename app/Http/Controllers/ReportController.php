<?php

namespace App\Http\Controllers;

use App\Exports\ReportExport;
use App\Http\Requests\ReportRequest;
use App\Models\Report;
use App\Services\ReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function index(ReportRequest $request, ReportService $service): \Inertia\Response
    {
        Gate::authorize('viewAny', Report::class);
        $filters = $request->validated();
        $type = $filters['type'] ?? 'consumers';
        $rows = $service->data($type, $filters);

        return Inertia::render('reports/index', [
            'type' => $type,
            'filters' => $filters,
            'headings' => $service->headings($type),
            'rows' => $rows,
        ]);
    }

    public function pdf(ReportRequest $request, ReportService $service): Response
    {
        Gate::authorize('create', Report::class);
        $filters = $request->validated();
        $type = $filters['type'];
        $rows = $service->data($type, $filters);

        $pdf = Pdf::loadView('reports.report', [
            'title' => ucfirst(str_replace('_', ' ', $type)).' Report',
            'headings' => $service->headings($type),
            'rows' => $rows,
            'filters' => $filters,
        ]);

        return $pdf->download("sulop-{$type}-report.pdf");
    }

    public function excel(ReportRequest $request, ReportService $service): BinaryFileResponse
    {
        Gate::authorize('create', Report::class);
        $filters = $request->validated();
        $type = $filters['type'];

        return Excel::download(
            new ReportExport(
                $service->headings($type),
                $service->data($type, $filters),
                ucfirst(str_replace('_', ' ', $type)),
            ),
            "sulop-{$type}-report.xlsx",
        );
    }
}
