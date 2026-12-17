import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { ResponsiveTable } from '@/components/responsive-table';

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
            <PageHeader title="Reports" description="Filter utility data and export a printable PDF or Excel file." />
            <Form action="/reports" method="get" className="grid gap-3">
                <Card className="grid gap-3 p-5 md:grid-cols-4">
                <select name="type" defaultValue={type} className="h-9 rounded border px-3">
                    <option value="consumers">Consumers</option>
                    <option value="consumption">Consumption</option>
                    <option value="billing">Billing</option>
                    <option value="payments">Payments</option>
                    <option value="verification_time">Verification Time</option>
                </select>
                <Input name="date_from" type="date" defaultValue={filters.date_from} />
                <Input name="date_to" type="date" defaultValue={filters.date_to} />
                <Button>View report</Button>
                </Card>
            </Form>
            <div className="flex gap-3">
                <a href={`/reports/pdf?${query}`} className="inline-flex min-h-11 items-center rounded-lg bg-[#16834A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#11683A]">Download PDF</a>
                <a href={`/reports/excel?${query}`} className="rounded-md bg-sulop-green-500 px-4 py-2 text-sm text-white">Download Excel</a>
            </div>
            <ResponsiveTable<{ id: number; row: (string | number)[] }>
                rows={rows.map((row, index) => ({ id: index, row }))}
                columns={headings.map((heading, index) => ({ key: `column-${index}`, label: heading, render: (row) => row.row[index] }))}
            />
        </div>
    );
}
