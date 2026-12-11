import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Period = { id: number; name: string; period_start: string; period_end: string; due_date: string; status: string };

export default function BillingPeriodsIndex({ periods }: { periods: { data: Period[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Billing Periods" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Billing Periods and Due Dates</h1>
            <section className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                <Form action="/admin/billing-periods" method="post" className="grid gap-3 md:grid-cols-3">
                    {({ errors, processing }) => <>
                        <div><Label>Name</Label><Input name="name" placeholder="January 2027" required /></div>
                        <div><Label>Period start</Label><Input type="date" name="period_start" required /></div>
                        <div><Label>Period end</Label><Input type="date" name="period_end" required /></div>
                        <div><Label>Due date</Label><Input type="date" name="due_date" required /></div>
                        <div><Label>Status</Label><select name="status" className="h-9 w-full rounded border px-3"><option value="draft">Draft</option><option value="open">Open</option><option value="closed">Closed</option></select></div>
                        <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Save period</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
            </section>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Name</th><th>Period</th><th>Due</th><th>Status</th></tr></thead><tbody>{periods.data.map((period) => <tr key={period.id} className="border-t"><td className="p-3">{period.name}</td><td>{period.period_start} to {period.period_end}</td><td>{period.due_date}</td><td>{period.status}</td></tr>)}</tbody></table>
        </div>
    );
}
