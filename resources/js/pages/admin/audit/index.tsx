import { Form, Head } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';

type Log = { id: number; log_name: string; description: string; event: string | null; causer?: { name: string } | null; created_at: string };

export default function AuditIndex({ logs, event }: { logs: { data: Log[] }; event: string }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Audit Logs" />
            <PageHeader title="Audit Logs" description="Review who changed system records and when." />
            <Form action="/admin/audit-logs" method="get" className="flex gap-3"><Input name="event" defaultValue={event} placeholder="Filter by event" /><button className="min-h-11 rounded-lg bg-[#16834A] px-4 font-semibold text-white transition-colors hover:bg-[#11683A]">Filter</button></Form>
            <Card className="overflow-x-auto p-0">
                <table className="w-full text-sm"><thead className="bg-[#1F352A] text-[#E5BD50]"><tr><th className="p-3 text-left">Date</th><th>Event</th><th>Causer</th><th>Description</th></tr></thead><tbody>{logs.data.map((log) => <tr key={log.id} className="border-t border-white/5 odd:bg-white/[0.025]"><td className="p-3">{log.created_at}</td><td>{log.event ?? '-'}</td><td>{log.causer?.name ?? 'System'}</td><td>{log.description}</td></tr>)}</tbody></table>
            </Card>
        </div>
    );
}
