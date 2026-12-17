import { Head } from '@inertiajs/react';
import { Download, FileCheck2 } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

type Confirmation = {
    id: number;
    confirmation_number: string;
    amount: string;
    imported_amount: string;
    applied_amount: string;
    credit_amount: string;
    service_fee_amount: string;
    remaining_balance: string;
    confirmed_at: string;
    bill?: { household?: { reference_number: string } };
};

export default function ConsumerConfirmations({ confirmations }: { confirmations: { data: Confirmation[] } }) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Payment Confirmations" />
            <PageHeader title="Payment Confirmations" description="Download your recorded proof of GCash payment." />
            {confirmations.data.length ? <div className="grid gap-4">{confirmations.data.map((confirmation) => <article key={confirmation.id} className="rounded-xl border border-border border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15 dark:border-white/10"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-muted-foreground">{confirmation.confirmation_number}</p><p className="mt-1 font-semibold">{confirmation.bill?.household?.reference_number}</p><p className="mt-2 text-2xl font-bold text-sulop-green-700 dark:text-[#6AD18B]">PHP {Number(confirmation.amount).toFixed(2)} recorded to water account</p><dl className="mt-3 grid gap-x-6 gap-y-1 text-sm text-muted-foreground sm:grid-cols-2"><div><dt className="inline">Imported GCash amount: </dt><dd className="inline">PHP {Number(confirmation.imported_amount).toFixed(2)}</dd></div><div><dt className="inline">Applied to bills: </dt><dd className="inline">PHP {Number(confirmation.applied_amount).toFixed(2)}</dd></div><div><dt className="inline">Household credit: </dt><dd className="inline">PHP {Number(confirmation.credit_amount).toFixed(2)}</dd></div><div><dt className="inline">Service fee excluded: </dt><dd className="inline">PHP {Number(confirmation.service_fee_amount).toFixed(2)}</dd></div><div className="sm:col-span-2"><dt className="inline">Remaining on matched bill: </dt><dd className="inline">PHP {Number(confirmation.remaining_balance).toFixed(2)}</dd></div></dl></div><span className="inline-flex min-h-8 items-center rounded-full bg-sulop-green-50 px-3 py-1 text-sm font-semibold text-sulop-green-800 ring-1 ring-inset ring-sulop-green-300">CONFIRMED</span></div><div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4 dark:border-white/10"><span className="text-sm text-muted-foreground">{confirmation.confirmed_at}</span><a href={`/payment-confirmations/${confirmation.id}/download`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#16834A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#11683A]"><Download className="size-4" aria-hidden="true" />Download PDF</a></div></article>)}</div> : <EmptyState icon={FileCheck2} title="No confirmations yet" description="Your confirmations will appear after staff verifies a GCash payment." />}
        </div>
    );
}
