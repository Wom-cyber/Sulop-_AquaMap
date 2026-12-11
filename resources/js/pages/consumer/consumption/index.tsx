import { Head } from '@inertiajs/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type Reading = { billing_period_id: number; consumption: string | number; current_reading: string | number; billing_period?: { name: string } };

export default function ConsumerConsumption({ readings }: { readings: Reading[] }) {
    const data = readings.map((reading) => ({ period: reading.billing_period?.name ?? `Period ${reading.billing_period_id}`, consumption: Number(reading.consumption) }));

    return (
        <div className="space-y-6 p-4">
            <Head title="Consumption History" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Consumption History</h1>
            <section className="h-96 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                {data.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="period" /><YAxis /><Tooltip /><Line type="monotone" dataKey="consumption" stroke="#1E7B3A" strokeWidth={3} /></LineChart></ResponsiveContainer> : <p className="text-sm text-gray-500">No consumption readings are available yet.</p>}
            </section>
        </div>
    );
}
