<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAnnouncementRequest;
use App\Mail\AquaMapAnnouncement;
use App\Models\Announcement;
use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\AquaMapNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Announcement::class);

        $now = now();
        $query = Announcement::query()
            ->where(fn ($q) => $q->whereNull('published_at')->orWhere('published_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', $now))
            ->latest('published_at');

        return Inertia::render(
            request()->user()->hasAnyRole(['super_admin', 'staff']) ? 'announcements/staff' : 'announcements/consumer',
            [
                'announcements' => $query->paginate(20)->withQueryString(),
            ],
        );
    }

    public function store(StoreAnnouncementRequest $request): RedirectResponse
    {
        Gate::authorize('create', Announcement::class);
        $announcement = Announcement::create([
            ...$request->validated(),
            'created_by' => $request->user()->id,
            'published_at' => $request->validated()['published_at'] ?? now(),
        ]);

        $channels = User::query()->whereHas('roles', fn ($q) => $q->whereIn('name', ['consumer', 'staff', 'super_admin']))->get();
        foreach ($channels as $user) {
            $user->notify(new AquaMapNotification($announcement->title, $announcement->body));
        }

        $emailEnabled = (SystemSetting::where('key', 'email_notifications_enabled')->value('value') ?? '0') === '1';
        if ($emailEnabled) {
            foreach ($channels as $user) {
                Mail::to($user->email)->send((new AquaMapAnnouncement($announcement)));
            }
        }

        activity()->causedBy($request->user())->performedOn($announcement)->event('published')->log('Announcement published');

        return back()->with('success', 'Announcement published.');
    }
}
