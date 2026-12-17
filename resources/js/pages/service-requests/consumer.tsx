import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { Wrench } from 'lucide-react';

type RequestRow = { id: number; subject: string; category: string; status: string; staff_response?: string };

export default function ConsumerServiceRequests({ requests }: { requests: { data: RequestRow[] } }) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Service Requests" />
            <PageHeader title="Service Requests" description="Tell the water office about a leak, meter issue, bill concern, or connection problem." />
            <Form action="/consumer/service-requests" method="post" className="grid gap-3 rounded-xl border border-white/10 border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15 md:grid-cols-2">
                {({ errors, processing }) => <>
                    <div><Label>Category</Label><select name="category" className="h-9 w-full rounded border px-3"><option value="leak">Leak</option><option value="meter">Meter</option><option value="billing">Billing</option><option value="connection">Connection</option><option value="other">Other</option></select></div>
                    <div><Label>Subject</Label><Input name="subject" required /></div>
                    <div className="md:col-span-2"><Label>Description</Label><textarea name="description" rows={5} required className="w-full rounded border px-3 py-2" /></div>
                    <Button disabled={processing} className="bg-sulop-green-500 text-white">Submit request</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </>}
            </Form>
            {requests.data.length ? <div className="grid gap-4">{requests.data.map((item) => <article key={item.id} className="rounded-xl border border-border border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15 dark:border-white/10"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{item.subject}</h2><span className="rounded-full border border-[#D4A72C]/30 bg-sulop-gold-50 px-3 py-1 text-sm text-sulop-gold-800 dark:bg-[#D4A72C]/15 dark:text-[#E5BD50]">{item.status}</span></div><p className="mt-2 text-sm text-muted-foreground">{item.category}</p>{item.staff_response && <p className="mt-3 rounded-lg border border-[#16834A]/30 bg-sulop-green-50 p-3 text-sm text-sulop-green-800 dark:bg-[#16834A]/15 dark:text-[#B9E6C6]">{item.staff_response}</p>}</article>)}</div> : <EmptyState icon={Wrench} title="No requests yet" description="Submit your first request using the form above." />}
        </div>
    );
}
