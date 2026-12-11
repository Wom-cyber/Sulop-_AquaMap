<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $request->user()->hasRole('super_admin') || abort(403);

        $query = Activity::query()->with(['causer', 'subject'])->latest();

        if ($request->filled('event')) {
            $query->where('event', $request->string('event')->toString());
        }

        return Inertia::render('admin/audit/index', [
            'logs' => $query->paginate(25)->withQueryString(),
            'event' => $request->string('event')->toString(),
        ]);
    }
}
