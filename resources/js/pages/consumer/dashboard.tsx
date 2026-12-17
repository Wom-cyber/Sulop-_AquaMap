import { Head, Link, type InertiaLinkProps } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    CalendarDays,
    ChartNoAxesColumnIncreasing,
    CircleDollarSign,
    CreditCard,
    FileCheck2,
    MapPin,
    ReceiptText,
    Wallet,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import { LanguageToggle } from '@/components/language-toggle';
import { PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/hooks/use-translations';
import { confirmations, consumption, serviceRequests } from '@/routes/consumer';
import {
    index as consumerBills,
    show as consumerBill,
} from '@/routes/consumer/bills';

type Bill = {
    id: number;
    amount: string | number;
    paid_amount?: string | number;
    consumption: string | number;
    status: string;
    due_date: string;
    billing_period?: { name: string };
    household?: { reference_number: string };
    meter_reading?: {
        previous_reading: string | number;
        current_reading: string | number;
        consumption: string | number;
    } | null;
};

type Summary = {
    unpaidAmount: number;
    creditBalance: number;
    pendingCount: number;
    paidCount: number;
    latestConsumption: number | string | null;
    latestConsumptionPeriod: string | null;
};

type Account = {
    name: string;
    accountNumber: string;
    classification: string | null;
    serviceAddresses: string[];
    verifiedAt: string | null;
};

type Transaction = {
    id: number;
    confirmationNumber: string;
    amount: string | number;
    confirmedAt: string | null;
    paymentDate: string | null;
    period: string | null;
    referenceNumber: string | null;
};

type SummaryCardProps = {
    label: string;
    value: string | number;
    detail: string;
    icon: LucideIcon;
    tone: 'red' | 'gold' | 'green';
};

function SummaryCard({
    label,
    value,
    detail,
    icon: Icon,
    tone,
}: SummaryCardProps) {
    const toneClasses = {
        red: {
            border: 'border-t-[#B83232]',
            icon: 'bg-[#B83232]/10 text-[#842424] dark:bg-[#B83232]/20 dark:text-[#FFB3AE]',
            value: 'text-[#842424] dark:text-[#FFB3AE]',
        },
        gold: {
            border: 'border-t-[#D4A72C]',
            icon: 'bg-[#D4A72C]/15 text-[#665018] dark:bg-[#D4A72C]/20 dark:text-[#F2D477]',
            value: 'text-[#665018] dark:text-[#F2D477]',
        },
        green: {
            border: 'border-t-[#16834A]',
            icon: 'bg-[#16834A]/10 text-[#10442A] dark:bg-[#16834A]/20 dark:text-[#6EE7A5]',
            value: 'text-[#10442A] dark:text-[#6EE7A5]',
        },
    }[tone];

    return (
        <article
            className={`flex h-full min-h-40 items-start justify-between gap-4 rounded-xl border border-t-4 border-[#DCE5DE] ${toneClasses.border} bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#193328]`}
        >
            <div className="min-w-0">
                <h2 className="text-sm leading-5 font-semibold break-words text-[#405247] dark:text-white/85">
                    {label}
                </h2>
                <p
                    className={`mt-3 text-2xl leading-tight font-bold tracking-tight break-words tabular-nums sm:text-3xl ${toneClasses.value}`}
                >
                    {value}
                </p>
                <p className="mt-2 text-sm leading-5 break-words text-[#5D6B62] dark:text-white/70">
                    {detail}
                </p>
            </div>
            <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${toneClasses.icon}`}
            >
                <Icon className="size-5" aria-hidden="true" />
            </span>
        </article>
    );
}

function QuickAction({
    href,
    title,
    description,
    icon: Icon,
}: {
    href: InertiaLinkProps['href'];
    title: string;
    description: string;
    icon: LucideIcon;
}) {
    return (
        <Link
            href={href}
            className="group flex min-h-24 min-w-0 items-center gap-3 rounded-xl border border-[#DCE5DE] bg-white p-4 shadow-sm transition hover:border-[#D4A72C]/70 hover:bg-[#F9FBF9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16834A] dark:border-white/10 dark:bg-[#193328] dark:hover:border-[#D4A72C]/60 dark:hover:bg-[#213C2F]"
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EB] text-[#10442A] dark:bg-[#16834A]/20 dark:text-[#6EE7A5]">
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-sm leading-5 font-semibold break-words text-[#1B3025] dark:text-white">
                    {title}
                </span>
                <span className="mt-1 block text-sm leading-5 break-words text-[#5D6B62] dark:text-white/70">
                    {description}
                </span>
            </span>
            <ArrowRight
                className="size-4 shrink-0 text-[#5D6B62] transition-transform group-hover:translate-x-1 dark:text-white/70"
                aria-hidden="true"
            />
        </Link>
    );
}

function formatCurrency(value: number | string) {
    const amount = Number(value);

    return `PHP ${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function formatDate(value: string) {
    const datePart = value.slice(0, 10);
    const date = new Date(`${datePart}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString('en-PH', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          });
}

function formatVolume(value: string | number | null | undefined) {
    if (value === null || value === undefined) {
        return 'Not recorded';
    }

    return `${Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} m³`;
}

export default function ConsumerDashboard({
    account,
    summary,
    recentBills,
    recentTransactions,
}: {
    account: Account;
    summary: Summary;
    recentBills: Bill[];
    recentTransactions: Transaction[];
}) {
    const currentBill = recentBills[0];
    const { t } = useTranslations();
    const summaryCards: SummaryCardProps[] = [
        {
            label: 'Unpaid balance',
            value: formatCurrency(summary.unpaidAmount),
            detail: 'Amount still due across your bills',
            icon: CircleDollarSign,
            tone: 'red',
        },
        {
            label: 'Household credit',
            value: formatCurrency(summary.creditBalance),
            detail: 'Available for upcoming bills',
            icon: Wallet,
            tone: 'green',
        },
        {
            label: 'Awaiting verification',
            value: summary.pendingCount,
            detail: 'Payments being checked by staff',
            icon: CreditCard,
            tone: 'gold',
        },
        {
            label: 'Paid bills',
            value: summary.paidCount,
            detail: 'Bills marked paid by the water office',
            icon: BadgeCheck,
            tone: 'green',
        },
        {
            label: 'Latest consumption',
            value:
                summary.latestConsumption === null
                    ? '—'
                    : `${Number(summary.latestConsumption).toLocaleString('en-PH')} m³`,
            detail:
                summary.latestConsumptionPeriod ?? 'No meter reading recorded',
            icon: ChartNoAxesColumnIncreasing,
            tone: 'green',
        },
    ];

    return (
        <>
            <Head title="My Water Dashboard" />
            <div className="space-y-6 p-4 sm:space-y-7 sm:p-6 lg:p-8">
                <PageHeader
                    title="My Water Dashboard"
                    description="Your bills, payment status, and water usage in one place."
                    actions={<LanguageToggle />}
                />

                <section
                    aria-labelledby="verified-account-details"
                    className="rounded-xl border border-t-4 border-[#DCE5DE] border-t-[#D4A017] bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#193328]"
                >
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                        <div className="min-w-0">
                            <p className="text-xs font-bold tracking-[0.12em] text-[#665018] uppercase dark:text-[#F2D477]">
                                Verified water account
                            </p>
                            <h2
                                id="verified-account-details"
                                className="mt-2 text-lg font-semibold text-[#1B3025] dark:text-white"
                            >
                                {account.name}
                            </h2>
                        </div>
                        <div className="flex flex-col gap-1 sm:items-end">
                            <span className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                Verification status
                            </span>
                            <span
                                aria-label="Verification status: verified"
                                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1E7B3A]/10 px-3 py-1.5 text-sm font-semibold text-[#14532D] dark:bg-[#1E7B3A]/20 dark:text-[#A7F3B9]"
                            >
                                <BadgeCheck
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Verified
                            </span>
                        </div>
                    </div>
                    <dl className="mt-5 grid gap-4 border-t border-[#DCE5DE] pt-4 sm:grid-cols-2 xl:grid-cols-3 dark:border-white/10">
                        <div>
                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                Water account number
                            </dt>
                            <dd className="mt-1 font-mono text-sm font-medium text-[#1B3025] dark:text-white">
                                {account.accountNumber}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                Classification
                            </dt>
                            <dd className="mt-1 text-sm font-medium">
                                {account.classification ?? '—'}
                            </dd>
                        </div>
                        <div className="sm:col-span-2 xl:col-span-1">
                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                Service address
                            </dt>
                            <dd className="mt-1 flex items-start gap-2 text-sm leading-5">
                                <MapPin
                                    className="mt-0.5 size-4 shrink-0 text-[#1E7B3A]"
                                    aria-hidden="true"
                                />
                                <span>
                                    {account.serviceAddresses.length > 0
                                        ? account.serviceAddresses.join(' · ')
                                        : 'No service address on file'}
                                </span>
                            </dd>
                        </div>
                    </dl>
                </section>

                <section
                    aria-label="Your account summary"
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
                >
                    {summaryCards.map((card) => (
                        <SummaryCard key={card.label} {...card} />
                    ))}
                </section>

                <section
                    aria-labelledby="consumer-recent-transactions"
                    className="rounded-xl border border-t-4 border-[#DCE5DE] border-t-[#1E7B3A] bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#193328]"
                >
                    <div className="mb-4">
                        <h2
                            id="consumer-recent-transactions"
                            className="text-lg font-semibold text-[#1B3025] dark:text-white"
                        >
                            Recent transactions
                        </h2>
                        <p className="mt-1 text-sm text-[#5D6B62] dark:text-white/70">
                            Payment confirmations associated with your verified
                            water account.
                        </p>
                    </div>
                    {recentTransactions.length > 0 ? (
                        <ul className="divide-y divide-[#DCE5DE] dark:divide-white/10">
                            {recentTransactions.map((transaction) => (
                                <li
                                    key={transaction.id}
                                    className="grid gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto_auto] lg:items-center"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#405247] dark:text-white/80">
                                            Transaction reference
                                        </p>
                                        <p className="mt-1 font-mono text-sm font-semibold break-all text-[#1B3025] dark:text-white">
                                            {transaction.confirmationNumber}
                                        </p>
                                        <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                            Household reference:{' '}
                                            <span className="font-mono break-all">
                                                {transaction.referenceNumber ??
                                                    'Not recorded'}
                                            </span>
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#405247] dark:text-white/80">
                                            Payment date
                                        </p>
                                        <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                            {transaction.paymentDate
                                                ? formatDate(
                                                      transaction.paymentDate,
                                                  )
                                                : transaction.confirmedAt
                                                  ? `Confirmed ${formatDate(transaction.confirmedAt)}`
                                                  : 'Not recorded'}
                                        </p>
                                        {transaction.period && (
                                            <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                                Billing period:{' '}
                                                {transaction.period}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#405247] dark:text-white/80">
                                            Amount
                                        </p>
                                        <p className="mt-1 font-semibold text-[#1E7B3A] tabular-nums">
                                            {formatCurrency(
                                                transaction.amount,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-1 text-sm font-semibold text-[#405247] dark:text-white/80">
                                            Payment status
                                        </p>
                                        <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[#1E7B3A]/10 px-3 py-1 text-sm font-semibold text-[#14532D] ring-1 ring-inset ring-[#1E7B3A]/30 dark:bg-[#1E7B3A]/20 dark:text-[#A7F3B9]">
                                            <BadgeCheck
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Confirmed
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#A9B8AE] bg-[#F4F7F4] px-4 py-7 text-center dark:border-white/20 dark:bg-white/[0.03]">
                            <FileCheck2
                                className="mx-auto size-8 text-[#1E7B3A] dark:text-[#6EE7A5]"
                                aria-hidden="true"
                            />
                            <p className="mt-3 text-sm font-semibold text-[#1B3025] dark:text-white">
                                No confirmed transactions yet
                            </p>
                            <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                Payment confirmations will appear here after the
                                water office verifies a payment.
                            </p>
                        </div>
                    )}
                </section>

                <section
                    aria-labelledby="consumer-current-bill"
                    className="rounded-xl border border-t-4 border-[#D4A72C]/45 border-t-[#D4A72C] bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#193328]"
                >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold tracking-[0.12em] text-[#665018] uppercase dark:text-[#F2D477]">
                                Billing summary
                            </p>
                            <h2
                                id="consumer-current-bill"
                                className="mt-2 text-lg font-semibold text-[#1B3025] dark:text-white"
                            >
                                {t('current_bill')}
                            </h2>
                            {currentBill ? (
                                <>
                                    <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-[#DCE5DE] pt-4 sm:grid-cols-2 xl:grid-cols-3 dark:border-white/10">
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Billing period
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium">
                                                {currentBill.billing_period
                                                    ?.name ?? 'Not recorded'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Previous meter reading
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium tabular-nums">
                                                {formatVolume(
                                                    currentBill.meter_reading
                                                        ?.previous_reading,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Present meter reading
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium tabular-nums">
                                                {formatVolume(
                                                    currentBill.meter_reading
                                                        ?.current_reading,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Water consumption
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium tabular-nums">
                                                {formatVolume(
                                                    currentBill.meter_reading
                                                        ?.consumption ??
                                                        currentBill.consumption,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Total amount
                                            </dt>
                                            <dd className="mt-1 text-lg font-bold text-[#1B3025] tabular-nums dark:text-white">
                                                {formatCurrency(
                                                    Math.max(
                                                        0,
                                                        Number(currentBill.amount) -
                                                            Number(currentBill.paid_amount ?? 0),
                                                    ),
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                Due date
                                            </dt>
                                            <dd className="mt-1 flex items-center gap-2 text-sm font-medium">
                                                <CalendarDays
                                                    className="size-4 shrink-0 text-[#16834A] dark:text-[#6EE7A5]"
                                                    aria-hidden="true"
                                                />
                                                {formatDate(
                                                    currentBill.due_date,
                                                )}
                                            </dd>
                                        </div>
                                        {currentBill.household
                                            ?.reference_number && (
                                            <div className="sm:col-span-2 xl:col-span-3">
                                                <dt className="text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                                    Household reference
                                                </dt>
                                                <dd className="mt-1 font-mono text-sm font-medium break-all">
                                                    {
                                                        currentBill.household
                                                            .reference_number
                                                    }
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                </>
                            ) : (
                                <div className="mt-4 rounded-xl border border-dashed border-[#A9B8AE] bg-[#F4F7F4] px-4 py-6 text-center dark:border-white/20 dark:bg-white/[0.03]">
                                    <ReceiptText
                                        className="mx-auto size-8 text-[#1E7B3A] dark:text-[#6EE7A5]"
                                        aria-hidden="true"
                                    />
                                    <p className="mt-3 text-sm font-semibold text-[#1B3025] dark:text-white">
                                        No bill issued yet
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                        {t('no_data')} New bills will appear
                                        here after the water office issues them.
                                    </p>
                                </div>
                            )}
                        </div>
                        {currentBill && (
                            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                                <div>
                                    <p className="mb-1 text-sm font-semibold text-[#5D6B62] dark:text-white/70">
                                        Payment status
                                    </p>
                                    <StatusBadge status={currentBill.status} />
                                </div>
                                <Button
                                    asChild
                                    className="w-full bg-[#16834A] text-white hover:bg-[#116B3A] sm:w-auto"
                                >
                                    <Link
                                        href={consumerBill({
                                            bill: currentBill.id,
                                        })}
                                    >
                                        <CreditCard
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        {['unpaid', 'partially_paid'].includes(currentBill.status)
                                            ? 'Pay now'
                                            : 'View bill'}
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                    {currentBill?.status === 'pending_verification' && (
                        <p className="mt-5 border-t border-[#DCE5DE] pt-4 text-sm leading-6 text-[#405247] dark:border-white/10 dark:text-white/75">
                            Your uploaded payment proof is awaiting staff
                            review. Your balance changes only after the water
                            office confirms the payment.
                        </p>
                    )}
                </section>

                <section aria-labelledby="consumer-quick-actions">
                    <div className="mb-4">
                        <h2
                            id="consumer-quick-actions"
                            className="text-lg font-semibold text-[#1B3025] dark:text-white"
                        >
                            Your Services
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[#5D6B62] dark:text-white/70">
                            Open the consumer tools you need.
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <QuickAction
                            href={consumerBills()}
                            title="My Bills"
                            description="Check balances, due dates, and payment instructions."
                            icon={ReceiptText}
                        />
                        <QuickAction
                            href={consumption()}
                            title="Water Usage"
                            description="Review your meter readings and consumption history."
                            icon={ChartNoAxesColumnIncreasing}
                        />
                        <QuickAction
                            href={confirmations()}
                            title="Payment Confirmations"
                            description="View confirmations issued after staff review."
                            icon={FileCheck2}
                        />
                        <QuickAction
                            href={serviceRequests()}
                            title="Request Service"
                            description="Send a service request to the water office."
                            icon={Wrench}
                        />
                    </div>
                </section>

                <section
                    aria-labelledby="consumer-recent-bills"
                    className="rounded-xl border border-t-4 border-[#DCE5DE] border-t-[#D4A72C] bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#193328]"
                >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2
                                id="consumer-recent-bills"
                                className="text-lg font-semibold text-[#1B3025] dark:text-white"
                            >
                                Recent Bills
                            </h2>
                            <p className="mt-1 text-sm leading-5 text-[#5D6B62] dark:text-white/70">
                                Your latest billing activity.
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            className="border-[#16834A]/40 text-[#10442A] hover:bg-[#E8F1EB] dark:text-white dark:hover:bg-white/10"
                        >
                            <Link href={consumerBills()}>
                                View all bills
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </Button>
                    </div>

                    {recentBills.length > 0 ? (
                        <ul className="divide-y divide-[#DCE5DE] dark:divide-white/10">
                            {recentBills.map((bill) => (
                                <li key={bill.id}>
                                    <Link
                                        href={consumerBill({ bill: bill.id })}
                                        className="grid min-w-0 gap-3 py-4 transition-colors first:pt-1 last:pb-1 hover:bg-[#F4F7F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#16834A] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center dark:hover:bg-white/5"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold break-words text-[#1B3025] dark:text-white">
                                                {bill.billing_period?.name ??
                                                    'Water bill'}
                                            </p>
                                            <p className="mt-1 text-sm leading-5 break-words text-[#5D6B62] dark:text-white/70">
                                                {bill.household
                                                    ?.reference_number
                                                    ? `Household reference: ${bill.household.reference_number}`
                                                    : 'Household bill'}
                                                {' · Due '}
                                                {formatDate(bill.due_date)}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                            <span className="text-base font-bold break-words text-[#1B3025] tabular-nums dark:text-white">
                                                {formatCurrency(
                                                    Math.max(
                                                        0,
                                                        Number(bill.amount) -
                                                            Number(bill.paid_amount ?? 0),
                                                    ),
                                                )}
                                            </span>
                                            <StatusBadge status={bill.status} />
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#A9B8AE] bg-[#F4F7F4] px-4 py-8 text-center dark:border-white/20 dark:bg-white/[0.03]">
                            <ReceiptText
                                className="mx-auto size-8 text-[#5D6B62] dark:text-white/60"
                                aria-hidden="true"
                            />
                            <p className="mt-3 text-sm font-semibold text-[#1B3025] dark:text-white">
                                No bills to show yet
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#5D6B62] dark:text-white/70">
                                Your bills will be listed here as soon as they
                                are available.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
