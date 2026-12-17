import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { Bell } from 'lucide-react';

type NotificationRow = { id: string; data: { title?: string; body?: string; message?: string }; read_at: string | null };

export default function NotificationsIndex({ notifications }: { notifications: { data: NotificationRow[] } }) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Notifications" />
            <PageHeader title="Notifications" description="Payment, bill, and notice updates appear here." />
            {notifications.data.length ? <div className="space-y-3">{notifications.data.map((item) => <article key={item.id} className={`rounded-xl border p-4 ${item.read_at ? 'border-border bg-card dark:border-white/10' : 'border-[#D4A72C]/40 bg-sulop-gold-50 dark:bg-[#D4A72C]/10'}`}><strong>{item.data.title ?? 'Sulop AquaMap Notice'}</strong><p className="text-sm text-muted-foreground">{item.data.body ?? item.data.message}</p>{!item.read_at && <Form action={`/consumer/notifications/${item.id}/read`} method="post" className="mt-2"><Button size="sm" variant="secondary">Mark read</Button></Form>}</article>)}</div> : <EmptyState icon={Bell} title="No notifications" description="New bill, payment, and notice updates will appear here." />}
        </div>
    );
}
