import { Head } from '@inertiajs/react';
import BrandLogos from '@/components/brand-logos';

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
        <main className="min-h-screen bg-[#111714] px-4 py-10 text-[#F5F7F4]">
            <Head title="Household Bill Information" />
            <article className="mx-auto max-w-md rounded-2xl border border-white/10 border-t-4 border-t-[#D4A72C] bg-[#19231E] p-6 shadow-xl">
                <BrandLogos logoClassName="size-12" />
                <h1 className="mt-4 text-xl font-bold text-[#F5F7F4]">Sulop AquaMap</h1>
                <dl className="mt-6 space-y-4">
                    <div><dt className="text-sm text-[#A5B0A8]">Household Reference Number</dt><dd className="text-lg font-bold">{referenceNumber}</dd></div>
                    <div><dt className="text-sm text-[#A5B0A8]">Current Balance Due</dt><dd className="text-lg font-bold">{currentBillAmount == null ? 'No unpaid bill' : `PHP ${Number(currentBillAmount).toFixed(2)}`}</dd></div>
                    <div><dt className="text-sm text-[#A5B0A8]">Due Date</dt><dd className="text-lg font-bold">{dueDate ?? 'Not applicable'}</dd></div>
                </dl>
            </article>
        </main>
    );
}
