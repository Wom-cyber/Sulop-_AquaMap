import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Rate = { id: number; classification_id: number; effective_date: string; minimum_charge: string; minimum_cubic_meters: number; excess_rate: string; is_active: boolean };

export default function WaterRatesIndex({ rates, classifications }: { rates: Rate[]; classifications: { id: number; name: string }[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Water Rates" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Water Rates</h1>
            <section className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                <Form action="/admin/water-rates" method="post" className="grid gap-3 md:grid-cols-3">
                    {({ errors, processing }) => <>
                        <div><Label>Classification</Label><select name="classification_id" className="h-9 w-full rounded border px-3">{classifications.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                        <div><Label>Effective date</Label><Input type="date" name="effective_date" required /></div>
                        <div><Label>Minimum charge</Label><Input name="minimum_charge" type="number" step="0.01" min="0" required /></div>
                        <div><Label>Minimum cubic meters</Label><Input name="minimum_cubic_meters" type="number" min="0" required /></div>
                        <div><Label>Excess rate</Label><Input name="excess_rate" type="number" step="0.01" min="0" required /></div>
                        <div><Label>Active</Label><select name="is_active" className="h-9 w-full rounded border px-3"><option value="1">Yes</option><option value="0">No</option></select></div>
                        <div><Label>Fresh TOTP code</Label><Input name="totp_code" inputMode="numeric" required /></div>
                        <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Save rate</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
            </section>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Classification</th><th>Effective</th><th>Minimum</th><th>Excess/m³</th><th>Status</th></tr></thead><tbody>{rates.map((rate) => <tr key={rate.id} className="border-t"><td className="p-3">{classifications.find((item) => item.id === rate.classification_id)?.name}</td><td>{rate.effective_date}</td><td>{rate.minimum_charge}</td><td>{rate.excess_rate}</td><td>{rate.is_active ? 'Active' : 'Inactive'}</td></tr>)}</tbody></table>
        </div>
    );
}
