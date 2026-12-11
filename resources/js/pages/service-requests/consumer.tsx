import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type RequestRow = { id: number; subject: string; category: string; status: string; staff_response?: string };

export default function ConsumerServiceRequests({ requests }: { requests: { data: RequestRow[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Service Requests" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Service Requests</h1>
            <Form action="/consumer/service-requests" method="post" className="grid gap-3 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-2 dark:bg-gray-900">
                {({ errors, processing }) => <>
                    <div><Label>Category</Label><select name="category" className="h-9 w-full rounded border px-3"><option value="leak">Leak</option><option value="meter">Meter</option><option value="billing">Billing</option><option value="connection">Connection</option><option value="other">Other</option></select></div>
                    <div><Label>Subject</Label><Input name="subject" required /></div>
                    <div className="md:col-span-2"><Label>Description</Label><textarea name="description" rows={5} required className="w-full rounded border px-3 py-2" /></div>
                    <Button disabled={processing} className="bg-sulop-green-500 text-white">Submit request</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </>}
            </Form>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Subject</th><th>Category</th><th>Status</th><th>Response</th></tr></thead><tbody>{requests.data.map((item) => <tr key={item.id} className="border-t"><td className="p-3">{item.subject}</td><td>{item.category}</td><td>{item.status}</td><td>{item.staff_response ?? '-'}</td></tr>)}</tbody></table>
        </div>
    );
}
