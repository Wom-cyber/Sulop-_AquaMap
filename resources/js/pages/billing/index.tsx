import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { ResponsiveTable } from '@/components/responsive-table';
import { StatusBadge } from '@/components/ui/status-badge';
import billingRoutes from '@/routes/billing';

type Period = { id: number; name: string; due_date: string; status: string };
type Bill = { id: number; consumption: string; amount: string; due_date: string; status: string; household?: { reference_number: string; barangay?: { name: string } } };

export default function BillingIndex({ periods, bills, billing_period_id, householdsWithReadings }: {
    periods: Period[];
    bills: { data: Bill[] };
    billing_period_id: number;
    householdsWithReadings: number;
}) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Billing" />
            <PageHeader title="Meter Billing" description="Choose a billing period and generate bills from saved readings." />
            <Card className="grid gap-4 p-5 md:grid-cols-2">
                <Form {...billingRoutes.index.form()}>
                    {() => <div className="grid gap-2"><label className="text-sm font-medium">Billing period</label><select name="billing_period_id" defaultValue={billing_period_id || ''} className="h-11 rounded-lg border border-input bg-background px-3 text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">{periods.map((period) => <option key={period.id} value={period.id}>{period.name}</option>)}</select><Button>View bills</Button></div>}
                </Form>
                <Form {...billingRoutes.generate.form()} className="grid gap-2">
                    {({ processing }) => <>
                        <input type="hidden" name="billing_period_id" value={billing_period_id} />
                        <p className="text-sm text-muted-foreground">{householdsWithReadings} households have readings for this period.</p>
                        <Button disabled={processing || !billing_period_id || householdsWithReadings === 0} className="bg-sulop-green-500 text-white">Generate bills</Button>
                    </>}
                </Form>
            </Card>
            <ResponsiveTable
                rows={bills.data}
                searchableKeys={['household']}
                searchPlaceholder="Search reference"
                columns={[
                    { key: 'reference', label: 'Reference', render: (row) => row.household?.reference_number ?? '-' },
                    { key: 'barangay', label: 'Barangay', render: (row) => row.household?.barangay?.name ?? '-' },
                    { key: 'consumption', label: 'Consumption', sortable: true },
                    { key: 'amount', label: 'Amount', sortable: true, render: (row) => `PHP ${Number(row.amount).toFixed(2)}` },
                    { key: 'due_date', label: 'Due date', sortable: true },
                    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
                ]}
            />
        </div>
    );
}
