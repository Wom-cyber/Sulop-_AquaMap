import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowUpRight,
    BadgeCheck,
    Building2,
    CircleDollarSign,
    ClipboardList,
    Droplets,
    FileCheck2,
    Gauge,
    MapPinned,
    ReceiptText,
    TriangleAlert,
    UserRoundPlus,
    WalletCards,
    ZapOff,
    type LucideIcon,
} from 'lucide-react';
import { PaymentStatusMapPreview } from '@/components/payment-status-map-preview';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { index as consumerIndex } from '@/actions/App/Http/Controllers/ConsumerController';
import { index as gcashImportIndex } from '@/actions/App/Http/Controllers/GcashImportController';
import { index as meterReadingIndex } from '@/actions/App/Http/Controllers/MeterReadingController';
import { index as paymentMapIndex } from '@/actions/App/Http/Controllers/PaymentMapController';
import { index as reportIndex } from '@/actions/App/Http/Controllers/ReportController';
import { dashboard } from '@/routes';

type DashboardMetrics = {
    totalHouseholds: number;
    paid: number;
    pendingVerification: number;
    unpaid: number;
    warning: number;
    disconnection: number;
    collectionsThisMonth: number;
};

type MapHousehold = {
    id: number;
    latitude: number;
    longitude: number;
    status: string;
};

type DashboardActivity = {
    id: string;
    type: 'payment' | 'reading' | 'consumer';
    title: string;
    description: string;
    occurredAt: string;
    time: string;
};

type DashboardProps = {
    metrics: DashboardMetrics;
    mapPreview: {
        households: MapHousehold[];
        locationCount: number;
        center: { lat: number; lng: number };
        counts: Record<string, number>;
    };
    recentActivity: DashboardActivity[];
};

type MetricTone = 'neutral' | 'green' | 'gold' | 'red';

const metricTones: Record<
    MetricTone,
    { border: string; icon: string; glow: string }
> = {
    neutral: {
        border: 'border-t-slate-400',
        icon: 'bg-muted text-muted-foreground',
        glow: 'bg-slate-300/30 dark:bg-white/5',
    },
    green: {
        border: 'border-t-sulop-green-500',
        icon: 'bg-sulop-green-50 text-sulop-green-800 dark:bg-sulop-green-500/20 dark:text-sulop-green-300',
        glow: 'bg-sulop-green-300/20 dark:bg-sulop-green-500/10',
    },
    gold: {
        border: 'border-t-sulop-gold-500',
        icon: 'bg-sulop-gold-50 text-sulop-gold-800 dark:bg-sulop-gold-500/15 dark:text-sulop-gold-200',
        glow: 'bg-sulop-gold-300/20 dark:bg-sulop-gold-500/10',
    },
    red: {
        border: 'border-t-sulop-red-500',
        icon: 'bg-sulop-red-50 text-sulop-red-800 dark:bg-sulop-red-500/15 dark:text-sulop-red-200',
        glow: 'bg-sulop-red-300/20 dark:bg-sulop-red-500/10',
    },
};

function MetricCard({
    label,
    value,
    description,
    icon: Icon,
    tone,
    compact = false,
}: {
    label: string;
    value: string;
    description: string;
    icon: LucideIcon;
    tone: MetricTone;
    compact?: boolean;
}) {
    const colors = metricTones[tone];

    return (
        <article
            className={`group relative isolate overflow-hidden rounded-xl border border-border border-t-2 ${colors.border} bg-card p-5 text-card-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none dark:border-white/10`}
        >
            <div
                className={`pointer-events-none absolute -top-10 -right-10 -z-10 size-32 rounded-full blur-3xl ${colors.glow}`}
                aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm leading-5 font-medium text-muted-foreground">
                        {label}
                    </p>
                    <p
                        className={`mt-3 font-semibold tracking-tight break-words text-foreground tabular-nums ${compact ? 'text-2xl sm:text-[1.7rem]' : 'text-3xl'}`}
                    >
                        {value}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                        {description}
                    </p>
                </div>
                <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${colors.icon}`}
                >
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            </div>
        </article>
    );
}

function QuickAction({
    href,
    title,
    description,
    icon: Icon,
    primary = false,
}: {
    href: string;
    title: string;
    description: string;
    icon: LucideIcon;
    primary?: boolean;
}) {
    return (
        <Link
            href={href}
            className={`group flex min-w-0 items-center gap-3 rounded-xl border p-4 transition duration-200 motion-reduce:transition-none ${
                primary
                    ? 'border-sulop-green-300 bg-sulop-green-50 hover:border-sulop-green-500 hover:bg-sulop-green-100 dark:border-sulop-green-700 dark:bg-sulop-green-900/50 dark:hover:bg-sulop-green-800'
                    : 'border-border bg-card hover:border-sulop-gold-300 hover:bg-muted dark:border-white/10'
            } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sulop-green-600`}
        >
            <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${primary ? 'bg-sulop-green-500 text-white' : 'bg-sulop-gold-50 text-sulop-gold-800 dark:bg-sulop-gold-500/15 dark:text-sulop-gold-200'}`}
            >
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                    {title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                    {description}
                </span>
            </span>
            <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sulop-gold-700 motion-reduce:transition-none"
                aria-hidden="true"
            />
        </Link>
    );
}

const activityStyles: Record<
    DashboardActivity['type'],
    { icon: LucideIcon; color: string }
> = {
    payment: {
        icon: BadgeCheck,
        color: 'bg-sulop-green-50 text-sulop-green-800 dark:bg-sulop-green-500/20 dark:text-sulop-green-300',
    },
    reading: {
        icon: Gauge,
        color: 'bg-sulop-gold-50 text-sulop-gold-800 dark:bg-sulop-gold-500/15 dark:text-sulop-gold-200',
    },
    consumer: { icon: UserRoundPlus, color: 'bg-muted text-muted-foreground' },
};

function formatCurrency(amount: number) {
    return `PHP ${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function Dashboard({
    metrics,
    mapPreview,
    recentActivity,
}: DashboardProps) {
    const metricCards: {
        label: string;
        value: string;
        description: string;
        icon: LucideIcon;
        tone: MetricTone;
        compact?: boolean;
    }[] = [
        {
            label: 'Total Households',
            value: metrics.totalHouseholds.toLocaleString('en-PH'),
            description: 'Registered accounts',
            icon: Building2,
            tone: 'neutral',
        },
        {
            label: 'Paid',
            value: metrics.paid.toLocaleString('en-PH'),
            description: 'Households with paid status',
            icon: FileCheck2,
            tone: 'green',
        },
        {
            label: 'Pending Verification',
            value: metrics.pendingVerification.toLocaleString('en-PH'),
            description: 'Awaiting staff review',
            icon: ReceiptText,
            tone: 'gold',
        },
        {
            label: 'Unpaid',
            value: metrics.unpaid.toLocaleString('en-PH'),
            description: 'Current unpaid accounts',
            icon: Droplets,
            tone: 'red',
        },
        {
            label: 'Warning',
            value: metrics.warning.toLocaleString('en-PH'),
            description: 'Overdue warning accounts',
            icon: TriangleAlert,
            tone: 'gold',
        },
        {
            label: 'Disconnection',
            value: metrics.disconnection.toLocaleString('en-PH'),
            description: 'Flagged for staff follow-up',
            icon: ZapOff,
            tone: 'red',
        },
        {
            label: 'Collections This Month',
            value: formatCurrency(metrics.collectionsThisMonth),
            description: 'Confirmed electronic payments',
            icon: CircleDollarSign,
            tone: 'green',
            compact: true,
        },
    ];

    return (
        <>
            <Head title="Operations Dashboard" />
            <div className="min-h-[calc(100svh-4rem)] bg-background px-4 py-6 text-foreground sm:px-6 sm:py-8 lg:px-8">
                <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-7">
                    <PageHeader
                        title="Operations Dashboard"
                        description="See collections, payment verification, overdue accounts, and quick actions."
                        actions={
                            <Button
                                asChild
                                className="bg-sulop-green-500 text-white hover:bg-sulop-green-600"
                            >
                                <Link href={gcashImportIndex.url()}>
                                    <WalletCards
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Review Payments
                                </Link>
                            </Button>
                        }
                    />

                    <section
                        aria-label="Operational metrics"
                        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    >
                        {metricCards.map((metric) => (
                            <MetricCard key={metric.label} {...metric} />
                        ))}
                    </section>

                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.8fr)]">
                        <section className="min-w-0 rounded-2xl border border-border border-t-2 border-t-sulop-gold-500 bg-card p-5 text-card-foreground shadow-sm sm:p-6 dark:border-white/10 dark:border-t-sulop-gold-500">
                            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <MapPinned
                                            className="size-5 text-sulop-gold-600 dark:text-sulop-gold-300"
                                            aria-hidden="true"
                                        />
                                        <h2 className="text-lg font-semibold text-foreground">
                                            Payment Status Map
                                        </h2>
                                    </div>
                                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                        Household payment conditions across
                                        Sulop.
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full sm:w-auto"
                                >
                                    <Link href={paymentMapIndex.url()}>
                                        Open Map
                                        <ArrowUpRight
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </Button>
                            </div>
                            <PaymentStatusMapPreview {...mapPreview} />
                        </section>

                        <section className="rounded-2xl border border-border border-t-2 border-t-sulop-gold-500 bg-card p-5 text-card-foreground shadow-sm sm:p-6 dark:border-white/10 dark:border-t-sulop-gold-500">
                            <div className="mb-5">
                                <h2 className="text-lg font-semibold text-foreground">
                                    Quick Actions
                                </h2>
                                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                    Go directly to common operations.
                                </p>
                            </div>
                            <div className="grid gap-3">
                                <QuickAction
                                    href={meterReadingIndex.url()}
                                    title="Enter Meter Readings"
                                    description="Record household consumption."
                                    icon={ClipboardList}
                                    primary
                                />
                                <QuickAction
                                    href={gcashImportIndex.url()}
                                    title="Review GCash Payments"
                                    description="Match and confirm imported payments."
                                    icon={WalletCards}
                                    primary
                                />
                                <QuickAction
                                    href={consumerIndex.url()}
                                    title="Add Consumer"
                                    description="Create a household account."
                                    icon={UserRoundPlus}
                                />
                                <QuickAction
                                    href={reportIndex.url({
                                        query: { type: 'consumers' },
                                    })}
                                    title="Generate Report"
                                    description="Open consumer reporting options."
                                    icon={Activity}
                                />
                            </div>
                        </section>
                    </div>

                    <section className="rounded-2xl border border-border border-t-2 border-t-sulop-gold-500 bg-card p-5 text-card-foreground shadow-sm sm:p-6 dark:border-white/10 dark:border-t-sulop-gold-500">
                        <div className="mb-4 flex items-center gap-2">
                            <Activity
                                className="size-5 text-sulop-gold-600 dark:text-sulop-gold-300"
                                aria-hidden="true"
                            />
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Recent Activity
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Latest recorded payments, readings, and
                                    consumer accounts.
                                </p>
                            </div>
                        </div>
                        {recentActivity.length > 0 ? (
                            <ol className="divide-y divide-border dark:divide-white/10">
                                {recentActivity.map((item) => {
                                    const style = activityStyles[item.type];
                                    const Icon = style.icon;

                                    return (
                                        <li
                                            key={item.id}
                                            className="flex min-w-0 items-center gap-3 py-3 first:pt-1 last:pb-1"
                                        >
                                            <span
                                                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${style.color}`}
                                            >
                                                <Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium break-words text-foreground">
                                                    {item.title}
                                                </p>
                                                <p className="text-xs leading-5 break-words text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            </div>
                                            <time
                                                dateTime={item.occurredAt}
                                                className="shrink-0 text-right text-xs text-muted-foreground"
                                            >
                                                {item.time}
                                            </time>
                                        </li>
                                    );
                                })}
                            </ol>
                        ) : (
                            <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 text-center">
                                <Activity
                                    className="size-5 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <p className="text-sm text-muted-foreground">
                                    No recent operational activity to show.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
