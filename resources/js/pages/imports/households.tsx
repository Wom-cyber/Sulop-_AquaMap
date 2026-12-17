import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/empty-state';
import { FileSpreadsheet } from 'lucide-react';

type Preview = { validCount: number; errorCount: number; errors: { row: number; errors: string[] }[] } | null;

export default function HouseholdImport({ preview }: { preview: Preview }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Bulk Household Import" />
            <PageHeader title="Bulk Import" description="Upload existing consumer and household records, review errors, then import valid rows." />
            <Card className="p-5">
                <div className="mb-4 flex gap-3"><a href="/imports/households/template" className="rounded-md border px-4 py-2 text-sm">Download CSV template</a>{preview?.errorCount ? <a href="/imports/households/error-report" className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700">Download error report</a> : null}</div>
                <Form action="/imports/households/preview" method="post" className="flex flex-wrap items-end gap-3">
                    {({ processing }) => <><div><Input name="file" type="file" accept=".csv,.xls,.xlsx" required /></div><Button disabled={processing}>Preview import</Button></>}
                </Form>
            </Card>
            {preview ? <Card className="p-5"><p><strong>{preview.validCount}</strong> valid rows</p><p><strong>{preview.errorCount}</strong> invalid rows</p>{preview.errors.length > 0 && <ul className="mt-3 list-inside list-disc text-sm text-red-700">{preview.errors.map((error) => <li key={error.row}>Row {error.row}: {error.errors.join('; ')}</li>)}</ul>}<Form action="/imports/households/import" method="post" className="mt-4">{({ processing }) => <Button loading={processing} disabled={processing || preview.validCount === 0} variant="secondary">Import valid rows</Button>}</Form></Card> : <EmptyState icon={FileSpreadsheet} title="No preview yet" description="Download the template, fill it, and preview your file before importing." />}
        </div>
    );
}
