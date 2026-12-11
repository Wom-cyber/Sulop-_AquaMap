import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Consumer = { id: number; account_number: string; first_name: string; last_name: string; account_status: string; classification?: { name: string } };

export default function ConsumersIndex({ consumers, filters, classifications }: {
    consumers: { data: Consumer[] };
    filters: Record<string, string>;
    classifications: { id: number; name: string }[];
}) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Consumers" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Consumers</h1>
            <Form action="/consumers" method="post" className="grid gap-3 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-3 dark:bg-gray-900">
                {({ errors, processing }) => <>
                    <div><Label>Display name</Label><Input name="name" required /></div>
                    <div><Label>Email</Label><Input name="email" type="email" required /></div>
                    <div><Label>Phone</Label><Input name="phone" /></div>
                    <div><Label>First name</Label><Input name="first_name" required /></div>
                    <div><Label>Middle name</Label><Input name="middle_name" /></div>
                    <div><Label>Last name</Label><Input name="last_name" required /></div>
                    <div><Label>Classification</Label><select name="classification_id" className="h-9 w-full rounded border px-3">{classifications.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                    <div><Label>Account status</Label><select name="account_status" className="h-9 w-full rounded border px-3"><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select></div>
                    <Button disabled={processing} className="mt-5 bg-sulop-green-500 text-white">Create consumer</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </>}
            </Form>
            <Form action="/consumers" method="get" className="flex flex-wrap gap-3">
                <Input name="search" defaultValue={filters.search} placeholder="Account or name" />
                <select name="classification" defaultValue={filters.classification} className="h-9 rounded border px-3"><option value="">All classifications</option>{classifications.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                <select name="account_status" defaultValue={filters.account_status} className="h-9 rounded border px-3"><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select>
                <Button className="bg-sulop-red-500 text-white">Filter</Button>
            </Form>
            <table className="w-full overflow-hidden rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Account</th><th>Name</th><th>Classification</th><th>Status</th></tr></thead><tbody>{consumers.data.map((consumer) => <tr key={consumer.id} className="border-t odd:bg-sulop-gold-50/30"><td className="p-3">{consumer.account_number}</td><td>{consumer.first_name} {consumer.last_name}</td><td>{consumer.classification?.name}</td><td>{consumer.account_status}</td></tr>)}</tbody></table>
        </div>
    );
}
