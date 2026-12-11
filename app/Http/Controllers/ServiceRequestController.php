<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServiceRequestRequest;
use App\Http\Requests\UpdateServiceRequestRequest;
use App\Models\ServiceRequest;
use App\Notifications\AquaMapNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceRequestController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', ServiceRequest::class);

        $user = request()->user();
        $query = ServiceRequest::query()->with(['consumer.user', 'household', 'assignedTo']);

        if ($user->hasRole('consumer')) {
            $query->whereHas('consumer', fn ($q) => $q->where('user_id', $user->id));
        }

        return Inertia::render($user->hasRole('consumer') ? 'service-requests/consumer' : 'service-requests/staff', [
            'requests' => $query->latest()->paginate(20)->withQueryString(),
        ]);
    }

    public function store(StoreServiceRequestRequest $request): RedirectResponse
    {
        Gate::authorize('create', ServiceRequest::class);
        $consumer = $request->user()->consumer;
        abort_if(! $consumer, 404);

        $serviceRequest = ServiceRequest::create([
            ...$request->validated(),
            'consumer_id' => $consumer->id,
            'status' => 'submitted',
        ]);

        activity()->causedBy($request->user())->performedOn($serviceRequest)->event('created')->log('Consumer submitted service request');

        return back()->with('success', 'Service request submitted.');
    }

    public function update(UpdateServiceRequestRequest $request, ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('update', $serviceRequest);
        $data = $request->validated();
        $data['resolved_at'] = in_array($data['status'], ['resolved', 'closed'], true) ? now() : null;
        $serviceRequest->update($data);

        $serviceRequest->consumer?->user?->notify(new AquaMapNotification(
            'Service Request Updated',
            "Your request '{$serviceRequest->subject}' is now {$serviceRequest->status}.",
        ));

        return back()->with('success', 'Service request updated.');
    }
}
