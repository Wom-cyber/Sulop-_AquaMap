import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Purok = { id: number; name: string; is_active: boolean };
type Barangay = { id: number; name: string; code: string; is_active: boolean; puroks: Purok[] };

export default function ReferenceIndex({ barangays }: { barangays: Barangay[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Barangays and Puroks" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Barangays and Puroks</h1>
            <section className="grid gap-4 md:grid-cols-2">
                <Form action="/admin/reference-data" method="post" className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                    {({ errors, processing }) => <div className="grid gap-3"><h2 className="font-semibold">Add Barangay</h2><input type="hidden" name="type" value="barangay" /><div><Label>Name</Label><Input name="name" required /></div><div><Label>Code</Label><Input name="code" required /></div><input type="hidden" name="is_active" value="1" /><Button disabled={processing} className="bg-sulop-green-500 text-white">Save barangay</Button>{Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}</div>}
                </Form>
                <Form action="/admin/reference-data" method="post" className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                    {({ errors, processing }) => <div className="grid gap-3"><h2 className="font-semibold">Add Purok</h2><input type="hidden" name="type" value="purok" /><div><Label>Barangay</Label><select name="barangay_id" className="h-9 w-full rounded border px-3">{barangays.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div><div><Label>Name</Label><Input name="name" required /></div><input type="hidden" name="is_active" value="1" /><Button disabled={processing} className="bg-sulop-green-500 text-white">Save purok</Button>{Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}</div>}
                </Form>
            </section>
            <section className="grid gap-4 md:grid-cols-2">{barangays.map((barangay) => <article key={barangay.id} className="rounded-lg bg-white p-5 dark:bg-gray-900"><h2 className="font-bold">{barangay.name} ({barangay.code})</h2><ul className="mt-3 list-inside list-disc text-sm">{barangay.puroks.map((purok) => <li key={purok.id}>{purok.name}</li>)}</ul></article>)}</section>
        </div>
    );
}
