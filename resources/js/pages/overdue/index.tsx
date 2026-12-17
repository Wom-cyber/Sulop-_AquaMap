import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

type Household = { id: number; reference_number: string; status: string; barangay?: { name: string }; purok?: { name: string } };
type Notice = { id: number; type: string; overdue_months: number; message: string; generated_at: string };

export default function OverdueIndex({ households, notices, filterStatus }: { households: Household[]; notices: Notice[]; filterStatus: string }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Overdue Notices" />
            <PageHeader title="Overdue Notices" description="Review warning and disconnection notices. The utility performs actual disconnection." />
            <form action="/overdue-notices" method="get" className="flex flex-wrap gap-3"><select name="status" defaultValue={filterStatus} className="h-11 rounded-lg border border-white/10 bg-[#202B25] px-3 text-[#F5F7F4]"><option value="">All overdue statuses</option><option value="warning">Warning Notice</option><option value="disconnection_notice">Disconnection Notice</option></select><button className="min-h-11 rounded-lg bg-[#16834A] px-4 font-semibold text-white transition-colors hover:bg-[#11683A]">Filter</button></form>
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#19231E] shadow-lg shadow-black/15"><table className="w-full text-sm"><thead className="bg-[#1F352A] text-[#E5BD50]"><tr><th className="p-3 text-left">Reference</th><th>Barangay</th><th>Purok</th><th>Status</th></tr></thead><tbody>{households.map((household) => <tr key={household.id} className="border-t border-white/5 odd:bg-white/[0.025]"><td className="p-3 font-semibold">{household.reference_number}</td><td>{household.barangay?.name}</td><td>{household.purok?.name}</td><td>{household.status === 'disconnection_notice' ? 'Disconnection Notice' : 'Warning Notice'}</td></tr>)}</tbody></table></div>
            <Card className="p-5"><h2 className="mb-3 font-semibold">Generated notices</h2><div className="space-y-2">{notices.map((notice) => <article key={notice.id} className="rounded-lg border border-white/10 bg-[#202B25] p-4"><div className="flex items-start justify-between gap-3"><StatusBadge status={notice.type === 'disconnection_notice' ? 'disconnection_notice' : 'warning'} /><a href={`/overdue-notices/${notice.id}/print`} target="_blank" className="text-sm font-semibold text-[#E5BD50] underline">Print notice</a></div><p className="mt-3 text-sm">{notice.message}</p><small className="text-muted-foreground">{notice.overdue_months} overdue month(s) · {notice.generated_at}</small></article>)}</div></Card>
        </div>
    );
}
