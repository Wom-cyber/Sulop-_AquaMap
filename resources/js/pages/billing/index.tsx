import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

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
            <h1 className="text-2xl font-bold text-sulop-red-500">Meter Billing</h1>
            <section className="grid gap-4 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-2 dark:bg-gray-900">
                <Form action="/billing" method="get">
                    {() => <div className="grid gap-2"><label className="text-sm font-medium">Billing period</label><select name="billing_period_id" defaultValue={billing_period_id || ''} className="h-9 rounded border px-3">{periods.map((period) => <option key={period.id} value={period.id}>{period.name}</option>)}</select><Button className="bg-sulop-red-500 text-white">View bills</Button></div>}
                </Form>
                <Form action="/billing/generate" method="post" className="grid gap-2">
                    {({ processing }) => <>
                        <input type="hidden" name="billing_period_id" value={billing_period_id} />
                        <p className="text-sm text-gray-600">{householdsWithReadings} households have readings for this period.</p>
                        <Button disabled={processing || !billing_period_id || householdsWithReadings === 0} className="bg-sulop-green-500 text-white">Generate bills</Button>
                    </>}
                </Form>
            </section>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Reference</th><th>Barangay</th><th>Consumption</th><th>Amount</th><th>Due date</th><th>Status</th></tr></thead><tbody>{bills.data.map((bill) => <tr key={bill.id} className="border-t odd:bg-sulop-gold-50/30"><td className="p-3">{bill.household?.reference_number}</td><td>{bill.household?.barangay?.name}</td><td>{bill.consumption}</td><td>{Number(bill.amount).toFixed(2)}</td><td>{bill.due_date}</td><td>{bill.status}</td></tr>)}</tbody></table>
        </div>
    );
}
