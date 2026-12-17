import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { ResponsiveTable } from '@/components/responsive-table';

type Classification = { id: number; name: string; slug: string; is_active: boolean };

export default function ClassificationsIndex({ classifications }: { classifications: Classification[] }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Consumer Classifications" />
            <PageHeader title="Consumer Classifications" description="Configure residential, commercial, industrial, and institutional groups." />
            <Card className="p-5">
                <Form action="/admin/classifications" method="post" className="grid gap-3 md:grid-cols-4">
                    {({ errors, processing }) => <>
                        <div><Label>Name</Label><Input name="name" required /></div>
                        <div><Label>Slug</Label><Input name="slug" required /></div>
                        <div><Label>Active</Label><select name="is_active" className="h-9 w-full rounded border px-3"><option value="1">Yes</option><option value="0">No</option></select></div>
                        <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Save</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
            </Card>
            <ResponsiveTable rows={classifications} searchableKeys={['name', 'slug']} searchPlaceholder="Search classifications" columns={[{ key: 'name', label: 'Name', sortable: true }, { key: 'slug', label: 'Slug', sortable: true }, { key: 'is_active', label: 'Status', render: (row) => row.is_active ? 'Active' : 'Inactive' }]} />
        </div>
    );
}
