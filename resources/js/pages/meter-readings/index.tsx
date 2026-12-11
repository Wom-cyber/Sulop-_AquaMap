import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Period = { id: number; name: string };
type Purok = { id: number; name: string };
type Barangay = { id: number; name: string; puroks: Purok[] };
type HouseholdReading = { id: number; reference_number: string; previous_reading: number; current_reading: number | null };

export default function MeterReadingsIndex({ periods, barangays, households, filters }: {
    periods: Period[];
    barangays: Barangay[];
    households: HouseholdReading[];
    filters: { billing_period_id: number; barangay_id: number; purok_id: number };
}) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Meter Readings" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Batch Meter Readings</h1>
            <Form action="/meter-readings" method="get" className="grid gap-3 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-4 dark:bg-gray-900">
                <div><Label>Billing period</Label><select name="billing_period_id" defaultValue={filters.billing_period_id || ''} className="h-9 w-full rounded border px-3"><option value="">Select period</option>{periods.map((period) => <option key={period.id} value={period.id}>{period.name}</option>)}</select></div>
                <div><Label>Barangay</Label><select name="barangay_id" defaultValue={filters.barangay_id || ''} className="h-9 w-full rounded border px-3"><option value="">Select barangay</option>{barangays.map((barangay) => <option key={barangay.id} value={barangay.id}>{barangay.name}</option>)}</select></div>
                <div><Label>Purok</Label><select name="purok_id" defaultValue={filters.purok_id || ''} className="h-9 w-full rounded border px-3"><option value="">Select purok</option>{barangays.flatMap((barangay) => barangay.puroks).map((purok) => <option key={purok.id} value={purok.id}>{purok.name}</option>)}</select></div>
                <Button className="mt-5 bg-sulop-red-500 text-white">Load households</Button>
            </Form>
            {households.length > 0 && (
                <Form action="/meter-readings" method="post" className="space-y-3">
                    {({ errors, processing }) => <>
                        <input type="hidden" name="billing_period_id" value={filters.billing_period_id} />
                        <input type="hidden" name="barangay_id" value={filters.barangay_id} />
                        <input type="hidden" name="purok_id" value={filters.purok_id} />
                        <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900">
                            <thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Household</th><th>Previous</th><th>Current reading</th><th>Consumption</th></tr></thead>
                            <tbody>{households.map((household, index) => <tr key={household.id} className="border-t"><td className="p-3 font-semibold">{household.reference_number}<input type="hidden" name={`readings.${index}.household_id`} value={household.id} /></td><td>{household.previous_reading.toFixed(2)}</td><td><Input type="number" min="0" step="0.01" name={`readings.${index}.current_reading`} defaultValue={household.current_reading ?? ''} required /></td><td>{household.current_reading === null ? '-' : Math.max(0, household.current_reading - household.previous_reading).toFixed(2)}</td></tr>)}</tbody>
                        </table>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                        <Button disabled={processing} className="bg-sulop-green-500 text-white">Save all readings</Button>
                    </>}
                </Form>
            )}
        </div>
    );
}
