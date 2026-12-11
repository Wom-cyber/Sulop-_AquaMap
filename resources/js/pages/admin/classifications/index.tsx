import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Classification = { id: number; name: string; slug: string; is_active: boolean };

export default function ClassificationsIndex({ classifications }: { classifications: Classification[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Consumer Classifications" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Consumer Classifications</h1>
            <section className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                <Form action="/admin/classifications" method="post" className="grid gap-3 md:grid-cols-4">
                    {({ errors, processing }) => <>
                        <div><Label>Name</Label><Input name="name" required /></div>
                        <div><Label>Slug</Label><Input name="slug" required /></div>
                        <div><Label>Active</Label><select name="is_active" className="h-9 w-full rounded border px-3"><option value="1">Yes</option><option value="0">No</option></select></div>
                        <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Save</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
            </section>
            <table className="w-full overflow-hidden rounded-lg bg-white text-sm dark:bg-gray-900">
                <thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Name</th><th>Slug</th><th>Status</th></tr></thead>
                <tbody>{classifications.map((item) => <tr key={item.id} className="border-t"><td className="p-3">{item.name}</td><td>{item.slug}</td><td>{item.is_active ? 'Active' : 'Inactive'}</td></tr>)}</tbody>
            </table>
        </div>
    );
}
