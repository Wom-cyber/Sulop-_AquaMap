import { Head } from '@inertiajs/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { BarChart3 } from 'lucide-react';

type Reading = { billing_period_id: number; consumption: string | number; current_reading: string | number; billing_period?: { name: string } };

export default function ConsumerConsumption({ readings }: { readings: Reading[] }) {
    const data = readings.map((reading) => ({ period: reading.billing_period?.name ?? `Period ${reading.billing_period_id}`, consumption: Number(reading.consumption) }));

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Consumption History" />
            <PageHeader title="Consumption History" description="See how much water your household used each billing month." />
            <section className="h-96 rounded-xl border border-white/10 border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15">
                {data.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="period" /><YAxis /><Tooltip /><Line type="monotone" dataKey="consumption" stroke="#1E7B3A" strokeWidth={3} /></LineChart></ResponsiveContainer> : <EmptyState icon={BarChart3} title="No consumption yet" description="Your water usage chart will appear after a meter reading is recorded." />}
            </section>
        </div>
    );
}
