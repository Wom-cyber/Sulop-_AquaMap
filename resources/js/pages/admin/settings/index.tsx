import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
            <h1 className="text-2xl font-bold text-sulop-red-500">Status and Security Settings</h1>
            <Form action="/admin/settings" method="patch" className="grid gap-4 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 md:grid-cols-2 dark:bg-gray-900">
                {({ errors, processing }) => <>
                    {fields.map(([key, label]) => <div key={key}><Label>{label}</Label><Input name={key} defaultValue={settings[key] ?? ''} required /></div>)}
                    <Button disabled={processing} className="md:col-span-2 bg-sulop-green-500 text-white">Save settings</Button>
                    {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                </>}
            </Form>
        </div>
    );
}
