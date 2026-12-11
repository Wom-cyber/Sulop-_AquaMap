import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type ReportProps = {
    type: string;
    filters: Record<string, string>;
    headings: string[];
    rows: (string | number)[][];
};

export default function ReportsIndex({ type, filters, headings, rows }: ReportProps) {
    const query = new URLSearchParams(
        Object.entries(filters).filter(([, value]) => value !== undefined && value !== '').map(([key, value]) => [key, String(value)]),
    ).toString();

    return (
        <div className="space-y-6 p-4">
            <Head title="Reports" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Reports</h1>
            <Form action="/reports" method="get" className="grid gap-3 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-4 dark:bg-gray-900">
                <select name="type" defaultValue={type} className="h-9 rounded border px-3">
                    <option value="consumers">Consumers</option>
                    <option value="consumption">Consumption</option>
                    <option value="billing">Billing</option>
                    <option value="payments">Payments</option>
                    <option value="verification_time">Verification Time</option>
                </select>
                <Input name="date_from" type="date" defaultValue={filters.date_from} />
                <Input name="date_to" type="date" defaultValue={filters.date_to} />
                <Button className="bg-sulop-red-500 text-white">View report</Button>
            </Form>
            <div className="flex gap-3">
                <a href={`/reports/pdf?${query}`} className="rounded-md bg-sulop-red-500 px-4 py-2 text-sm text-white">Download PDF</a>
                <a href={`/reports/excel?${query}`} className="rounded-md bg-sulop-green-500 px-4 py-2 text-sm text-white">Download Excel</a>
            </div>
            <section className="overflow-x-auto rounded-lg bg-white dark:bg-gray-900">
                <table className="w-full text-sm">
                    <thead className="bg-sulop-gold-50"><tr>{headings.map((heading) => <th key={heading} className="p-3 text-left">{heading}</th>)}</tr></thead>
                    <tbody>{rows.map((row, index) => <tr key={index} className="border-t odd:bg-sulop-gold-50/30">{row.map((value, column) => <td key={column} className="p-3">{value}</td>)}</tr>)}</tbody>
                </table>
                {rows.length === 0 && <p className="p-5 text-sm text-gray-500">No report rows match the selected filters.</p>}
            </section>
        </div>
    );
}
