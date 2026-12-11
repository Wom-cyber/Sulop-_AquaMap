import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Payment = { id: number; reference_number: string; amount: string; payment_date: string; match_status: string; bill?: { amount: string; household?: { reference_number: string } } };

export default function GcashImport({ matched, amountMismatch, unknownReference }: {
    matched: Payment[];
    amountMismatch: Payment[];
    unknownReference: Payment[];
}) {
    const renderRows = (payments: Payment[], confirmable: boolean) => (
        <table className="w-full text-sm"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Reference</th><th>Imported amount</th><th>Payment date</th><th>Status</th>{confirmable && <th>Confirm</th>}</tr></thead><tbody>{payments.map((payment) => <tr key={payment.id} className="border-t"><td className="p-3 font-semibold">{payment.reference_number}</td><td>PHP {Number(payment.amount).toFixed(2)}</td><td>{payment.payment_date}</td><td>{payment.match_status}</td>{confirmable && <td><Form action="/gcash-confirm" method="post" className="flex gap-2 p-2">{({ processing }) => <><input type="hidden" name="gcash_payment_id" value={payment.id} /><Input name="totp_code" placeholder="TOTP" className="w-24" required /><Button size="sm" disabled={processing} className="bg-sulop-green-500 text-white">Confirm</Button></>}</Form></td>}</tr>)}</tbody></table>
    );

    return (
        <div className="space-y-6 p-4">
            <Head title="GCash Import" />
            <h1 className="text-2xl font-bold text-sulop-red-500">GCash Payment Import</h1>
            <section className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                <Form action="/gcash-import" method="post" className="grid gap-3 md:grid-cols-2">
                    {({ errors, processing }) => <>
                        <div><Label>Import source</Label><select name="source" className="h-9 w-full rounded border px-3"><option value="paste">Paste email text</option><option value="eml">Upload .eml/.txt</option><option value="spreadsheet">Upload CSV/XLS/XLSX</option></select></div>
                        <div><Label>Payment file</Label><Input name="payment_file" type="file" accept=".csv,.xls,.xlsx" /></div>
                        <div><Label>Email file</Label><Input name="email_file" type="file" accept=".eml,.txt" /></div>
                        <div className="md:col-span-2"><Label>Email text</Label><textarea name="email_text" rows={8} className="w-full rounded border px-3 py-2" placeholder={'GCASH_PAYMENT|SUL-POB-000001|360.00|2026-12-11 10:30:00'} /></div>
                        <Button disabled={processing} className="bg-sulop-green-500 text-white">Import and review</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
                <p className="mt-3 text-xs text-gray-500">Placeholder format: <code>GCASH_PAYMENT|REFERENCE|AMOUNT|YYYY-MM-DD HH:mm:ss</code>. Replace when the real Municipality GCash email format is provided.</p>
            </section>
            <section className="overflow-x-auto rounded-lg bg-white p-3 dark:bg-gray-900"><h2 className="p-2 font-semibold text-sulop-green-600">Matched</h2>{renderRows(matched, true)}</section>
            <section className="overflow-x-auto rounded-lg bg-white p-3 dark:bg-gray-900"><h2 className="p-2 font-semibold text-sulop-gold-700">Amount Mismatch</h2>{renderRows(amountMismatch, false)}</section>
            <section className="overflow-x-auto rounded-lg bg-white p-3 dark:bg-gray-900"><h2 className="p-2 font-semibold text-sulop-red-500">Unknown Reference</h2>{renderRows(unknownReference, false)}</section>
        </div>
    );
}
