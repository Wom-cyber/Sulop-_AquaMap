import { Form, Head } from '@inertiajs/react';
import { Input } from '@/components/ui/input';

type Log = { id: number; log_name: string; description: string; event: string | null; causer?: { name: string } | null; created_at: string };

export default function AuditIndex({ logs, event }: { logs: { data: Log[] }; event: string }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Audit Logs" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Audit Logs</h1>
            <Form action="/admin/audit-logs" method="get" className="flex gap-3"><Input name="event" defaultValue={event} placeholder="Filter by event" /><button className="rounded-md bg-sulop-red-500 px-4 text-white">Filter</button></Form>
            <section className="overflow-x-auto rounded-lg bg-white dark:bg-gray-900">
                <table className="w-full text-sm"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Date</th><th>Event</th><th>Causer</th><th>Description</th></tr></thead><tbody>{logs.data.map((log) => <tr key={log.id} className="border-t"><td className="p-3">{log.created_at}</td><td>{log.event ?? '-'}</td><td>{log.causer?.name ?? 'System'}</td><td>{log.description}</td></tr>)}</tbody></table>
            </section>
        </div>
    );
}
