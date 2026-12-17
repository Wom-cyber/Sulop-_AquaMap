import { Head } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

type Announcement = { id: number; title: string; body: string; published_at: string };

export default function ConsumerAnnouncements({ announcements }: { announcements: { data: Announcement[] } }) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Announcements" />
            <PageHeader title="Announcements" description="Read updates from the Municipal Water System." />
            {announcements.data.length ? <div className="space-y-4">{announcements.data.map((item) => <article key={item.id} className="rounded-xl border border-white/10 border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm whitespace-pre-wrap">{item.body}</p><small className="text-muted-foreground">{item.published_at}</small></article>)}</div> : <EmptyState icon={Megaphone} title="No announcements" description="New utility announcements will appear here." />}
        </div>
    );
}
