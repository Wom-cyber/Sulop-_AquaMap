import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';

type Announcement = { id: number; title: string; body: string; published_at: string };

export default function StaffAnnouncements({ announcements }: { announcements: { data: Announcement[] } }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Announcements" />
            <PageHeader title="Announcements" description="Publish utility updates to consumers and staff." />
            <Form action="/announcements" method="post">
                {({ errors, processing }) => <Card className="p-5"><div className="grid gap-3 md:grid-cols-2">
                    <div><Label>Title</Label><Input name="title" required /></div>
                    <div><Label>Publish date/time</Label><Input name="published_at" type="datetime-local" /></div>
                    <div className="md:col-span-2"><Label>Message</Label><textarea name="body" rows={6} required className="w-full rounded border px-3 py-2" /></div>
                    <Button disabled={processing} className="bg-sulop-green-500 text-white">Publish announcement</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </div></Card>}
            </Form>
            <div className="space-y-3">{announcements.data.map((item) => <article key={item.id} className="rounded-xl border border-white/10 border-t-4 border-t-[#D4A72C] bg-card p-5 shadow-lg shadow-black/15"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm whitespace-pre-wrap text-[#DCE5DE]">{item.body}</p></article>)}</div>
        </div>
    );
}
