import { Form, Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import meterReadingRoutes from '@/routes/meter-readings';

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
    const [selectedBarangayId, setSelectedBarangayId] = useState(filters.barangay_id ? String(filters.barangay_id) : '');
    const [selectedPurokId, setSelectedPurokId] = useState(filters.purok_id ? String(filters.purok_id) : '');
    const [currentReadings, setCurrentReadings] = useState<Record<number, string>>({});
    const selectedBarangay = barangays.find((barangay) => String(barangay.id) === selectedBarangayId);

    useEffect(() => {
        setSelectedBarangayId(filters.barangay_id ? String(filters.barangay_id) : '');
        setSelectedPurokId(filters.purok_id ? String(filters.purok_id) : '');
    }, [filters.barangay_id, filters.purok_id]);

    useEffect(() => {
        setCurrentReadings(Object.fromEntries(
            households.map((household) => [
                household.id,
                household.current_reading === null ? '' : String(household.current_reading),
            ]),
        ));
    }, [households]);

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Meter Readings" />
            <PageHeader title="Batch Meter Readings" description="Choose a barangay and purok, then enter all current readings." />
            <Form {...meterReadingRoutes.index.form()} className="grid gap-3">
                <Card className="grid gap-3 p-5 md:grid-cols-4">
                <div><Label>Billing period</Label><select name="billing_period_id" defaultValue={filters.billing_period_id || ''} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"><option value="">Select period</option>{periods.map((period) => <option key={period.id} value={period.id}>{period.name}</option>)}</select></div>
                <div><Label>Barangay</Label><select name="barangay_id" value={selectedBarangayId} onChange={(event) => {
                    setSelectedBarangayId(event.target.value);
                    setSelectedPurokId('');
                }} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"><option value="">Select barangay</option>{barangays.map((barangay) => <option key={barangay.id} value={barangay.id}>{barangay.name}</option>)}</select></div>
                <div><Label>Purok</Label><select name="purok_id" value={selectedPurokId} onChange={(event) => setSelectedPurokId(event.target.value)} disabled={!selectedBarangay} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"><option value="">Select purok</option>{selectedBarangay?.puroks.map((purok) => <option key={purok.id} value={purok.id}>{purok.name}</option>)}</select></div>
                <Button className="mt-5">Load households</Button>
                </Card>
            </Form>
            {households.length > 0 && (
                <Form {...meterReadingRoutes.store.form()} className="space-y-3">
                    {({ errors, processing }) => <>
                        <input type="hidden" name="billing_period_id" value={filters.billing_period_id} />
                        <input type="hidden" name="barangay_id" value={filters.barangay_id} />
                        <input type="hidden" name="purok_id" value={filters.purok_id} />
                        <div className="overflow-x-auto rounded-xl border border-border bg-card text-card-foreground shadow-sm dark:border-white/10">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-sulop-gold-50 text-sulop-ink dark:bg-[#193328] dark:text-sulop-gold-200"><tr><th className="p-3 text-left">Household</th><th>Previous</th><th>Current reading</th><th>Consumption</th></tr></thead>
                            <tbody>{households.map((household, index) => {
                                const currentValue = currentReadings[household.id] ?? '';
                                const currentValueNumber = currentValue === '' ? null : Number(currentValue);
                                const consumption = currentValueNumber === null || !Number.isFinite(currentValueNumber)
                                    ? null
                                    : currentValueNumber - household.previous_reading;

                                return (
                                    <tr key={household.id} className="border-t border-border odd:bg-muted/30 dark:border-white/5">
                                        <td className="p-3 font-semibold">{household.reference_number}<input type="hidden" name={`readings.${index}.household_id`} value={household.id} /></td>
                                        <td>{household.previous_reading.toFixed(2)}</td>
                                        <td><Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            name={`readings.${index}.current_reading`}
                                            value={currentValue}
                                            onChange={(event) => setCurrentReadings((readings) => ({
                                                ...readings,
                                                [household.id]: event.target.value,
                                            }))}
                                            required
                                        /></td>
                                        <td className={consumption !== null && consumption < 0 ? 'text-sulop-red-700 dark:text-sulop-red-300' : undefined}>
                                            {consumption === null ? '-' : consumption < 0 ? 'Below previous' : consumption.toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}</tbody>
                        </table>
                        </div>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-sulop-red-600 dark:text-sulop-red-300">{error}</p>)}
                        <Button loading={processing} disabled={processing} variant="secondary">Save all readings</Button>
                    </>}
                </Form>
            )}
            {households.length === 0 && filters.billing_period_id > 0 && filters.barangay_id > 0 && filters.purok_id > 0 && (
                <Card className="p-5 text-sm text-muted-foreground">
                    No active households were found for the selected barangay and purok.
                </Card>
            )}
            {households.length === 0 && !(filters.billing_period_id > 0 && filters.barangay_id > 0 && filters.purok_id > 0) && (
                <Card className="p-5 text-sm text-muted-foreground">
                    Select a billing period, barangay, and purok, then choose Load households to begin.
                </Card>
            )}
        </div>
    );
}
