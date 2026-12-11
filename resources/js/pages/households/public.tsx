import { Head } from '@inertiajs/react';

export default function PublicHousehold({
    referenceNumber,
    currentBillAmount,
    dueDate,
}: {
    referenceNumber: string;
    currentBillAmount?: number | null;
    dueDate?: string | null;
}) {
    return (
        <main className="min-h-screen bg-sulop-red-500 px-4 py-10 text-sulop-body-text">
            <Head title="Household Bill Information" />
            <article className="mx-auto max-w-md rounded-lg border-t-4 border-sulop-gold-400 bg-white p-6 shadow-xl">
                <h1 className="text-xl font-bold text-sulop-red-500">Sulop AquaMap</h1>
                <dl className="mt-6 space-y-4">
                    <div><dt className="text-sm text-gray-500">Household Reference Number</dt><dd className="text-lg font-bold">{referenceNumber}</dd></div>
                    <div><dt className="text-sm text-gray-500">Current Bill Amount</dt><dd className="text-lg font-bold">{currentBillAmount == null ? 'No unpaid bill' : `PHP ${Number(currentBillAmount).toFixed(2)}`}</dd></div>
                    <div><dt className="text-sm text-gray-500">Due Date</dt><dd className="text-lg font-bold">{dueDate ?? 'Not applicable'}</dd></div>
                </dl>
            </article>
        </main>
    );
}
