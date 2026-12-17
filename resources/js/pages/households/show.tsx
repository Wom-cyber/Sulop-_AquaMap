import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import {
    index as householdsIndex,
    show as householdShow,
} from '@/actions/App/Http/Controllers/HouseholdController';

type Bill = {
    id: number;
    consumption: string;
    amount: string;
    due_date: string;
    status: string;
    billing_period?: { name: string };
};

type Household = {
    id: number;
    reference_number: string;
    address: string | null;
    latitude: string | number;
    longitude: string | number;
    status: string;
    created_at: string;
    barangay?: { name: string };
    purok?: { name: string };
    consumer?: {
        account_number: string;
        first_name: string;
        middle_name?: string | null;
        last_name: string;
        classification?: { name: string };
        user?: { name: string };
    };
};

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
        </div>
    );
}

export default function HouseholdShow({
    household,
    bills,
}: {
    household: Household;
    bills: Bill[];
}) {
    const consumerName =
        household.consumer?.user?.name ||
        [
            household.consumer?.first_name,
            household.consumer?.middle_name,
            household.consumer?.last_name,
        ]
            .filter(Boolean)
            .join(' ') ||
        'No linked consumer';

    return (
        <main className="space-y-6 p-4 sm:p-6">
            <Head title={`Household ${household.reference_number}`} />
            <PageHeader
                title="Household Account"
                description={`Details and recent billing history for ${household.reference_number}.`}
                breadcrumbs={[
                    { title: 'Records', href: householdsIndex.url() },
                    { title: 'Households', href: householdsIndex.url() },
                    {
                        title: household.reference_number,
                        href: householdShow.url(household.id),
                    },
                ]}
                actions={
                    <Button asChild variant="outline">
                        <Link href={householdsIndex.url()}>
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Back to households
                        </Link>
                    </Button>
                }
            />

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <Card className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Household reference
                            </p>
                            <h2 className="mt-1 font-mono text-xl font-bold tracking-wide">
                                {household.reference_number}
                            </h2>
                        </div>
                        <StatusBadge status={household.status} />
                    </div>

                    <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                        <Detail label="Consumer" value={consumerName} />
                        <Detail
                            label="Consumer account number"
                            value={household.consumer?.account_number ?? '—'}
                        />
                        <Detail
                            label="Classification"
                            value={household.consumer?.classification?.name ?? '—'}
                        />
                        <Detail
                            label="Barangay"
                            value={household.barangay?.name ?? '—'}
                        />
                        <Detail
                            label="Purok"
                            value={household.purok?.name ?? '—'}
                        />
                        <Detail label="Service address" value={household.address ?? '—'} />
                    </dl>
                </Card>

                <Card className="p-5 sm:p-6">
                    <h2 className="text-lg font-semibold">Registered location</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Household coordinates saved from the map picker.
                    </p>
                    <div className="mt-5 flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-4 dark:border-white/10">
                        <MapPin className="mt-0.5 size-5 shrink-0 text-[#D4A72C]" aria-hidden="true" />
                        <div>
                            <p className="font-mono text-sm">
                                {Number(household.latitude).toFixed(6)},{' '}
                                {Number(household.longitude).toFixed(6)}
                            </p>
                            <a
                                href={`https://www.openstreetmap.org/?mlat=${household.latitude}&mlon=${household.longitude}#map=17/${household.latitude}/${household.longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex text-sm font-medium text-sulop-green-700 underline-offset-4 hover:underline dark:text-sulop-green-300"
                            >
                                Open location in OpenStreetMap
                            </a>
                        </div>
                    </div>
                </Card>
            </div>

            <Card className="p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-semibold">Recent bills</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Latest 12 billing records for this household.
                    </p>
                </div>

                {bills.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground dark:border-white/10">
                        No bills have been generated for this household yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] text-left text-sm">
                            <thead className="bg-sulop-gold-50 text-sulop-ink dark:bg-white/5 dark:text-white">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Billing period</th>
                                    <th className="px-4 py-3 font-semibold">Consumption</th>
                                    <th className="px-4 py-3 font-semibold">Amount</th>
                                    <th className="px-4 py-3 font-semibold">Due date</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bills.map((bill) => (
                                    <tr key={bill.id} className="border-t border-border dark:border-white/10">
                                        <td className="px-4 py-3">{bill.billing_period?.name ?? '—'}</td>
                                        <td className="px-4 py-3">{bill.consumption} m³</td>
                                        <td className="px-4 py-3">PHP {Number(bill.amount).toFixed(2)}</td>
                                        <td className="px-4 py-3">{bill.due_date.slice(0, 10)}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={bill.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </main>
    );
}
