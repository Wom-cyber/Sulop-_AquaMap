import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type UserRow = { id: number; name: string; email: string; role: string; account_status: string };

export default function UsersIndex({ users, roles }: { users: { data: UserRow[] }; roles: string[] }) {
    return (
        <>
            <Head title="Users and Roles" />
            <div className="space-y-6 p-4">
                <h1 className="text-2xl font-bold text-sulop-red-500">Users and Roles</h1>
                <section className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 dark:bg-gray-900">
                    <h2 className="mb-4 font-semibold">Create Staff or Super Admin</h2>
                    <Form action="/admin/users" method="post" className="grid gap-3 md:grid-cols-2">
                        {({ errors, processing }) => (
                            <>
                                <div><Label>Name</Label><Input name="name" required /></div>
                                <div><Label>Email</Label><Input name="email" type="email" required /></div>
                                <div><Label>Password</Label><Input name="password" type="password" required /></div>
                                <div><Label>Role</Label><select name="role" className="h-9 w-full rounded-md border px-3">{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select></div>
                                <div><Label>Fresh TOTP code</Label><Input name="totp_code" inputMode="numeric" required /></div>
                                <Button disabled={processing} className="md:col-span-2 bg-sulop-green-500 text-white">Create user</Button>
                                {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                            </>
                        )}
                    </Form>
                </section>
                <section className="overflow-x-auto rounded-lg bg-white dark:bg-gray-900">
                    <table className="w-full text-sm">
                        <thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Name</th><th>Email</th><th>Role</th><th>Status</th><th>TOTP required</th></tr></thead>
                        <tbody>{users.data.map((user) => (
                            <tr key={user.id} className="border-t odd:bg-sulop-gold-50/30">
                                <td className="p-3">{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{user.account_status}</td>
                                <td><Form action={`/admin/users/${user.id}`} method="patch" className="flex gap-2 p-2">
                                    {({ processing }) => <><input type="hidden" name="role" value={user.role} /><Input name="totp_code" placeholder="TOTP" className="w-24" required /><Button size="sm" disabled={processing}>Confirm role</Button></>}
                                </Form></td>
                            </tr>
                        ))}</tbody>
                    </table>
                </section>
            </div>
        </>
    );
}
