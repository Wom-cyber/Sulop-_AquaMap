import { Head, Link } from '@inertiajs/react';

type Bill = { id: number; amount: string; due_date: string; status: string; household?: { reference_number: string } };

export default function ConsumerBills({ bills }: { bills: { data: Bill[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="My Bills" />
            <h1 className="text-2xl font-bold text-sulop-red-500">My Bills</h1>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Reference</th><th>Amount</th><th>Due date</th><th>Status</th><th></th></tr></thead><tbody>{bills.data.map((bill) => <tr key={bill.id} className="border-t"><td className="p-3">{bill.household?.reference_number}</td><td>PHP {Number(bill.amount).toFixed(2)}</td><td>{bill.due_date}</td><td>{bill.status}</td><td><Link href={`/consumer/bills/${bill.id}`} className="text-sulop-red-500 underline">View</Link></td></tr>)}</tbody></table>
        </div>
    );
}
