import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type Prediction = {
    id: number;
    risk_score: string;
    model_name: string;
    household?: {
        reference_number: string;
        barangay?: { name: string };
        purok?: { name: string };
        consumer?: { user?: { name: string } };
    };
};

export default function HouseholdsAtRisk({ predictions, predictionMonth }: { predictions: Prediction[]; predictionMonth: string | null }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Households at Risk" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Households at Risk</h1>
            <p className="rounded-lg border-l-4 border-sulop-gold-400 bg-sulop-gold-50 p-4 text-sm text-sulop-body-text">
                For prioritizing reminders only. Not used to decide disconnection or penalties.
            </p>
            {predictionMonth && <p className="text-sm text-gray-500">Prediction month: {predictionMonth}</p>}
            <section className="overflow-x-auto rounded-lg bg-white dark:bg-gray-900">
                <table className="w-full text-sm">
                    <thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Household</th><th>Consumer</th><th>Barangay/Purok</th><th>Risk score</th><th>Model</th><th>Reminder</th></tr></thead>
                    <tbody>{predictions.map((prediction) => (
                        <tr key={prediction.id} className="border-t odd:bg-sulop-gold-50/30">
                            <td className="p-3 font-semibold">{prediction.household?.reference_number}</td>
                            <td>{prediction.household?.consumer?.user?.name}</td>
                            <td>{prediction.household?.barangay?.name} / {prediction.household?.purok?.name}</td>
                            <td className="font-bold text-sulop-red-500">{(Number(prediction.risk_score) * 100).toFixed(1)}%</td>
                            <td>{prediction.model_name}</td>
                            <td><Form action={`/households-at-risk/${prediction.id}/remind`} method="post">{({ processing }) => <Button size="sm" disabled={processing} className="bg-sulop-green-500 text-white">Send Reminder</Button>}</Form></td>
                        </tr>
                    ))}</tbody>
                </table>
                {predictions.length === 0 && <p className="p-5 text-sm text-gray-500">No risk predictions are available. Run <code>php artisan aquamap:predict-risk</code>.</p>}
            </section>
        </div>
    );
}
