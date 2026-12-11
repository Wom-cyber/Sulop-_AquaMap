import { Head } from '@inertiajs/react';

type Confirmation = { id: number; confirmation_number: string; amount: string; confirmed_at: string; bill?: { household?: { reference_number: string } } };

export default function ConsumerConfirmations({ confirmations }: { confirmations: { data: Confirmation[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Payment Confirmations" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Payment Confirmations</h1>
            <section className="overflow-x-auto rounded-lg bg-white dark:bg-gray-900">
                <table className="w-full text-sm"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Confirmation</th><th>Reference</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>{confirmations.data.map((confirmation) => <tr key={confirmation.id} className="border-t"><td className="p-3 font-semibold">{confirmation.confirmation_number}</td><td>{confirmation.bill?.household?.reference_number}</td><td>PHP {Number(confirmation.amount).toFixed(2)}</td><td>{confirmation.confirmed_at}</td><td className="font-bold text-sulop-green-500">CONFIRMED</td></tr>)}</tbody></table>
                {confirmations.data.length === 0 && <p className="p-5 text-sm text-gray-500">No payment confirmations are available yet.</p>}
            </section>
        </div>
    );
}
