import { Head } from '@inertiajs/react';

type Announcement = { id: number; title: string; body: string; published_at: string };

export default function ConsumerAnnouncements({ announcements }: { announcements: { data: Announcement[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Announcements" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Announcements</h1>
            <div className="space-y-4">{announcements.data.map((item) => <article key={item.id} className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm whitespace-pre-wrap">{item.body}</p><small className="text-gray-500">{item.published_at}</small></article>)}</div>
        </div>
    );
}
