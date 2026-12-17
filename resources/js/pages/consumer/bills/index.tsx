import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { ReceiptText } from 'lucide-react';

type Bill = { id: number; amount: string; paid_amount?: string; due_date: string; status: string; household?: { reference_number: string } };

export default function ConsumerBills({ bills, creditBalance }: { bills: { data: Bill[] }; creditBalance: number }) {
    const [filter, setFilter] = useState('all');
    const filtered = bills.data.filter((bill) => filter === 'all' || bill.status === filter);
    const balanceDue = (bill: Bill) => Math.max(0, Number(bill.amount) - Number(bill.paid_amount ?? 0));

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="My Bills" />
            <PageHeader title="My Bills" description="Review every bill and its payment status." />
            <div className="rounded-xl border border-sulop-gold-400/40 border-t-4 border-t-sulop-gold-500 bg-card p-5 shadow-sm">
                <p className="text-sm font-medium text-muted-foreground">Available household credit</p>
                <p className="mt-1 text-2xl font-bold text-sulop-green-700 dark:text-sulop-green-300">PHP {Number(creditBalance).toFixed(2)}</p>
                <p className="mt-1 text-sm text-muted-foreground">Credit is automatically applied to the next outstanding bill.</p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
                {['all', 'unpaid', 'partially_paid', 'pending_verification', 'paid'].map((status) => <button key={status} onClick={() => setFilter(status)} className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${filter === status ? 'bg-[#16834A] text-white' : 'border border-border bg-card text-card-foreground hover:border-[#D4A72C]/50 dark:border-white/10 dark:text-[#DCE5DE]'}`}>{status === 'all' ? 'All' : status.replace('_', ' ')}</button>)}
            </div>
            {filtered.length ? <div className="grid gap-4">{filtered.map((bill) => <Link key={bill.id} href={`/consumer/bills/${bill.id}`} className="rounded-xl border border-border border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15 transition-colors hover:border-[#D4A72C]/50 dark:border-white/10"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold">{bill.household?.reference_number}</p><p className="mt-1 text-sm text-muted-foreground">Due {bill.due_date}</p></div><StatusBadge status={bill.status} /></div><p className="mt-4 text-sm text-muted-foreground">Remaining balance</p><p className="text-2xl font-bold text-sulop-red-600 dark:text-[#FF8B84]">PHP {balanceDue(bill).toFixed(2)}</p><p className="mt-1 text-xs text-muted-foreground">Bill total: PHP {Number(bill.amount).toFixed(2)}</p></Link>)}</div> : <EmptyState icon={ReceiptText} title="No bills in this filter" description="Choose another status or wait for your next bill." />}
        </div>
    );
}
