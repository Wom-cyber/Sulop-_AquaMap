import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';

type RequestRow = { id: number; subject: string; category: string; status: string; description: string; staff_response?: string };

export default function StaffServiceRequests({ requests }: { requests: { data: RequestRow[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Service Requests" />
            <PageHeader title="Service Requests" description="Review requests, update their status, and leave a clear response." />
            <div className="space-y-4">{requests.data.map((item) => <Card key={item.id} className="p-5"><h2 className="font-semibold">{item.subject}</h2><p className="text-sm text-muted-foreground">{item.category} · {item.status}</p><p className="mt-2 text-sm">{item.description}</p><Form action={`/service-requests/${item.id}`} method="patch" className="mt-4 grid gap-3 md:grid-cols-2">{({ processing }) => <><select name="status" defaultValue={item.status} className="h-11 rounded-lg border border-white/10 bg-[#202B25] px-3 text-[#F5F7F4]"><option value="submitted">Submitted</option><option value="reviewing">Reviewing</option><option value="scheduled">Scheduled</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select><textarea name="staff_response" defaultValue={item.staff_response ?? ''} rows={3} className="rounded-lg border border-white/10 bg-[#202B25] px-3 py-2 text-[#F5F7F4] placeholder:text-[#A5B0A8]" placeholder="Staff response" /><Button loading={processing} disabled={processing} variant="secondary">Update request</Button></>}</Form></Card>)}</div>
        </div>
    );
}
