import { Head, Link } from '@inertiajs/react';

type Bill = { id: number; amount: string; status: string; due_date: string; household?: { reference_number: string } };

export default function ConsumerDashboard({ summary, recentBills }: { summary: { unpaidAmount: number; pendingCount: number; paidCount: number }; recentBills: Bill[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="My Dashboard" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Consumer Dashboard</h1>
            <section className="grid gap-4 sm:grid-cols-3">
                <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900"><p className="text-sm text-gray-500">Unpaid balance</p><p className="mt-2 text-2xl font-bold text-sulop-red-500">PHP {Number(summary.unpaidAmount).toFixed(2)}</p></article>
                <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900"><p className="text-sm text-gray-500">Awaiting verification</p><p className="mt-2 text-2xl font-bold">{summary.pendingCount}</p></article>
                <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900"><p className="text-sm text-gray-500">Paid bills</p><p className="mt-2 text-2xl font-bold text-sulop-green-500">{summary.paidCount}</p></article>
            </section>
            <section className="rounded-lg bg-white p-5 dark:bg-gray-900">
                <h2 className="mb-4 font-semibold">Recent bills</h2>
                <div className="space-y-3">{recentBills.map((bill) => <Link key={bill.id} href={`/consumer/bills/${bill.id}`} className="flex justify-between rounded border p-3"><span>{bill.household?.reference_number}</span><strong>PHP {Number(bill.amount).toFixed(2)} · {bill.status}</strong></Link>)}</div>
            </section>
        </div>
    );
}
