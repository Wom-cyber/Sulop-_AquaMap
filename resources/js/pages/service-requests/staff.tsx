import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type RequestRow = { id: number; subject: string; category: string; status: string; description: string; staff_response?: string };

export default function StaffServiceRequests({ requests }: { requests: { data: RequestRow[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Service Requests" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Service Requests</h1>
            <div className="space-y-4">{requests.data.map((item) => <article key={item.id} className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900"><h2 className="font-semibold">{item.subject}</h2><p className="text-sm text-gray-600">{item.category} · {item.status}</p><p className="mt-2 text-sm">{item.description}</p><Form action={`/service-requests/${item.id}`} method="patch" className="mt-4 grid gap-3 md:grid-cols-2">{({ processing }) => <><select name="status" defaultValue={item.status} className="h-9 rounded border px-3"><option value="submitted">Submitted</option><option value="reviewing">Reviewing</option><option value="scheduled">Scheduled</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select><textarea name="staff_response" defaultValue={item.staff_response ?? ''} rows={3} className="rounded border px-3 py-2" placeholder="Staff response" /><Button disabled={processing} className="bg-sulop-green-500 text-white">Update request</Button></>}</Form></article>)}</div>
        </div>
    );
}
