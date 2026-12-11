import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Bill = { id: number; amount: string; due_date: string; status: string; consumption: string; payment_proofs: unknown[] };

export default function ConsumerBillShow({ bill, referenceNumber, qrUrl }: { bill: Bill; referenceNumber: string; qrUrl: string }) {
    const canUpload = bill.status === 'unpaid' || bill.status === 'pending_verification';

    return (
        <div className="space-y-6 p-4">
            <Head title={`Bill ${referenceNumber}`} />
            <h1 className="text-2xl font-bold text-sulop-red-500">Water Bill</h1>
            <section className="grid gap-5 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-2 dark:bg-gray-900">
                <dl className="space-y-4"><div><dt className="text-sm text-gray-500">Household reference</dt><dd className="font-bold">{referenceNumber}</dd></div><div><dt className="text-sm text-gray-500">Consumption</dt><dd className="font-bold">{bill.consumption} m³</dd></div><div><dt className="text-sm text-gray-500">Amount</dt><dd className="text-xl font-bold text-sulop-green-500">PHP {Number(bill.amount).toFixed(2)}</dd></div><div><dt className="text-sm text-gray-500">Due date</dt><dd className="font-bold">{bill.due_date}</dd></div><div><dt className="text-sm text-gray-500">Status</dt><dd className="font-bold">{bill.status}</dd></div></dl>
                <aside className="rounded-md bg-sulop-gold-50 p-4">
                    <h2 className="font-semibold">GCash payment instructions</h2>
                    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm"><li>Open GCash and select the Municipality of Sulop biller.</li><li>Choose Water Works.</li><li>Enter household reference <strong>{referenceNumber}</strong>.</li><li>Pay the bill amount. The PHP 15.00 GCash service fee is not added to this bill.</li></ol>
                    <a href={qrUrl} target="_blank" className="mt-4 inline-block text-sm text-sulop-red-500 underline">Open household QR page</a>
                </aside>
            </section>
            {canUpload && (
                <section className="rounded-lg bg-white p-5 dark:bg-gray-900">
                    <h2 className="mb-3 font-semibold">Upload GCash receipt screenshot</h2>
                    <Form action={`/consumer/bills/${bill.id}/proof`} method="post" className="flex flex-wrap items-end gap-3">
                        {({ errors, processing }) => <><div><Input name="proof" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" required /></div><Button disabled={processing} className="bg-sulop-green-500 text-white">Upload proof</Button>{Object.values(errors).map((error) => <p key={error} className="w-full text-sm text-red-600">{error}</p>)}</>}
                    </Form>
                    <p className="mt-2 text-xs text-gray-500">JPG or PNG only, maximum 5 MB. Uploading a screenshot does not mark the bill paid.</p>
                </section>
            )}
        </div>
    );
}
