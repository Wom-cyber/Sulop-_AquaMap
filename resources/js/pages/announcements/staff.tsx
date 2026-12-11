import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Announcement = { id: number; title: string; body: string; published_at: string };

export default function StaffAnnouncements({ announcements }: { announcements: { data: Announcement[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Announcements" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Announcements</h1>
            <Form action="/announcements" method="post" className="grid gap-3 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-2 dark:bg-gray-900">
                {({ errors, processing }) => <>
                    <div><Label>Title</Label><Input name="title" required /></div>
                    <div><Label>Publish date/time</Label><Input name="published_at" type="datetime-local" /></div>
                    <div className="md:col-span-2"><Label>Message</Label><textarea name="body" rows={6} required className="w-full rounded border px-3 py-2" /></div>
                    <Button disabled={processing} className="bg-sulop-green-500 text-white">Publish announcement</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </>}
            </Form>
            <div className="space-y-3">{announcements.data.map((item) => <article key={item.id} className="rounded-lg bg-white p-5 dark:bg-gray-900"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm whitespace-pre-wrap">{item.body}</p></article>)}</div>
        </div>
    );
}
