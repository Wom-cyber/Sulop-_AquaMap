import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type NotificationRow = { id: string; data: { title?: string; body?: string; message?: string }; read_at: string | null };

export default function NotificationsIndex({ notifications }: { notifications: { data: NotificationRow[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Notifications" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Notifications</h1>
            <div className="space-y-3">{notifications.data.map((item) => <article key={item.id} className={`rounded-lg border p-4 ${item.read_at ? 'bg-white' : 'border-sulop-gold-400 bg-sulop-gold-50'}`}><strong>{item.data.title ?? 'Sulop AquaMap Notice'}</strong><p className="text-sm">{item.data.body ?? item.data.message}</p>{!item.read_at && <Form action={`/consumer/notifications/${item.id}/read`} method="post" className="mt-2"><Button size="sm" className="bg-sulop-green-500 text-white">Mark read</Button></Form>}</article>)}</div>
        </div>
    );
}
