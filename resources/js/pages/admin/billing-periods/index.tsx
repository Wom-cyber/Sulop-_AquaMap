import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { ResponsiveTable } from '@/components/responsive-table';

type Period = { id: number; name: string; period_start: string; period_end: string; due_date: string; status: string };

export default function BillingPeriodsIndex({ periods }: { periods: { data: Period[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Billing Periods" />
            <PageHeader title="Billing Periods and Due Dates" description="Create billing periods and set the due date for each cycle." />
            <Card className="p-5">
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
            </Card>
            <ResponsiveTable rows={periods.data} searchableKeys={['name', 'status']} searchPlaceholder="Search periods" columns={[{ key: 'name', label: 'Name', sortable: true }, { key: 'period', label: 'Period', render: (row) => `${row.period_start} to ${row.period_end}` }, { key: 'due_date', label: 'Due', sortable: true }, { key: 'status', label: 'Status', sortable: true }]} />
        </div>
    );
}
