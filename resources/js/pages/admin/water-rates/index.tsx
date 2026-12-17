import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { ResponsiveTable } from '@/components/responsive-table';

type Rate = { id: number; classification_id: number; effective_date: string; minimum_charge: string; minimum_cubic_meters: number; excess_rate: string; is_active: boolean };

export default function WaterRatesIndex({ rates, classifications }: { rates: Rate[]; classifications: { id: number; name: string }[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Water Rates" />
            <PageHeader title="Water Rates" description="Configure minimum charges and excess cubic-meter rates." />
            <Card className="p-5">
                <Form action="/admin/water-rates" method="post" className="grid gap-3 md:grid-cols-3">
                    {({ errors, processing }) => <>
                        <div><Label>Classification</Label><select name="classification_id" className="h-9 w-full rounded border px-3">{classifications.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                        <div><Label>Effective date</Label><Input type="date" name="effective_date" required /></div>
                        <div><Label>Minimum charge</Label><Input name="minimum_charge" type="number" step="0.01" min="0" required /></div>
                        <div><Label>Minimum cubic meters</Label><Input name="minimum_cubic_meters" type="number" min="0" required /></div>
                        <div><Label>Excess rate</Label><Input name="excess_rate" type="number" step="0.01" min="0" required /></div>
                        <div><Label>Active</Label><select name="is_active" className="h-9 w-full rounded border px-3"><option value="1">Yes</option><option value="0">No</option></select></div>
                        <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Save rate</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
            </Card>
            <ResponsiveTable rows={rates} searchableKeys={['effective_date']} searchPlaceholder="Search effective date" columns={[{ key: 'classification_id', label: 'Classification', render: (row) => classifications.find((item) => item.id === row.classification_id)?.name ?? '-' }, { key: 'effective_date', label: 'Effective', sortable: true }, { key: 'minimum_charge', label: 'Minimum', sortable: true }, { key: 'excess_rate', label: 'Excess/m³', sortable: true }, { key: 'is_active', label: 'Status', render: (row) => row.is_active ? 'Active' : 'Inactive' }]} />
        </div>
    );
}
