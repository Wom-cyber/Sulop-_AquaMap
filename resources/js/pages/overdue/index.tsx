import { Head } from '@inertiajs/react';

type Household = { id: number; reference_number: string; status: string; barangay?: { name: string }; purok?: { name: string } };
type Notice = { id: number; type: string; overdue_months: number; message: string; generated_at: string };

export default function OverdueIndex({ households, notices, filterStatus }: { households: Household[]; notices: Notice[]; filterStatus: string }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Overdue Notices" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Overdue Notices</h1>
            <form action="/overdue-notices" method="get" className="flex gap-3"><select name="status" defaultValue={filterStatus} className="h-9 rounded border px-3"><option value="">All overdue statuses</option><option value="warning">Warning Notice</option><option value="disconnection_notice">Disconnection Notice</option></select><button className="rounded-md bg-sulop-red-500 px-4 text-white">Filter</button></form>
            <table className="w-full rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Reference</th><th>Barangay</th><th>Purok</th><th>Status</th></tr></thead><tbody>{households.map((household) => <tr key={household.id} className="border-t"><td className="p-3 font-semibold">{household.reference_number}</td><td>{household.barangay?.name}</td><td>{household.purok?.name}</td><td>{household.status === 'disconnection_notice' ? 'Disconnection Notice' : 'Warning Notice'}</td></tr>)}</tbody></table>
            <section className="rounded-lg bg-white p-5 dark:bg-gray-900"><h2 className="mb-3 font-semibold">Generated notices</h2><div className="space-y-2">{notices.map((notice) => <article key={notice.id} className="rounded border p-3"><strong>{notice.type === 'disconnection_notice' ? 'Disconnection Notice' : 'Warning Notice'}</strong><p className="text-sm">{notice.message}</p><small>{notice.overdue_months} overdue month(s) · {notice.generated_at}</small></article>)}</div></section>
        </div>
    );
}
