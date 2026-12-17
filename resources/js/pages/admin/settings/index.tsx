import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';

type SettingValues = Record<string, string>;

export default function SettingsIndex({ settings }: { settings: SettingValues }) {
    const fields = [
        ['warning_overdue_months', 'Warning threshold (months)'],
        ['disconnection_overdue_months', 'Disconnection threshold (months)'],
        ['gcash_service_fee', 'GCash service fee'],
        ['tolerance_gcash_amount', 'Imported amount tolerance'],
        ['max_login_attempts', 'Maximum login attempts'],
        ['session_timeout_minutes', 'Session timeout (minutes)'],
        ['high_consumption_cubic_meters', 'High consumption threshold (m³)'],
        ['email_notifications_enabled', 'Email notifications enabled (1 = yes, 0 = no)'],
    ] as const;

    return (
        <div className="space-y-6 p-4">
            <Head title="Status and Security Settings" />
            <PageHeader title="Status and Security Settings" description="Set overdue thresholds, security limits, and operational settings." />
            <Form action="/admin/settings" method="patch">
                {({ errors, processing }) => <Card className="grid gap-4 p-5 md:grid-cols-2">
                    {fields.map(([key, label]) => <div key={key}><Label>{label}</Label><Input name={key} defaultValue={settings[key] ?? ''} required /></div>)}
                    <Button disabled={processing} className="md:col-span-2 bg-sulop-green-500 text-white">Save settings</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </Card>}
            </Form>
        </div>
    );
}
