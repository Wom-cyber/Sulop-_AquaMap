import { Form, Head } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    Circle,
    Clock3,
    Copy,
    CreditCard,
    QrCode,
} from 'lucide-react';
import { useState } from 'react';
import { FileUpload } from '@/components/file-upload';
import { LanguageToggle } from '@/components/language-toggle';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useTranslations } from '@/hooks/use-translations';

type TierCharge = {
    fromCubicMeters: number;
    toCubicMeters: number | null;
    cubicMeters: number;
    ratePerCubicMeter: number;
    amount: number;
};

type PaymentHistoryItem = {
    confirmationNumber: string;
    amount: string;
    appliedAmount: string;
    creditAmount: string;
    confirmedAt: string | null;
    source: 'credit' | 'payment';
};

type RateBreakdown = {
    effectiveDate: string;
    minimumCharge: number;
    minimumCubicMeters: number;
    consumption: number;
    tierCharges: TierCharge[];
    excessCharge: {
        cubicMeters: number;
        ratePerCubicMeter: number;
        amount: number;
    } | null;
    amount: number;
};

type TimelineStep = {
    key: string;
    title: string;
    state: 'complete' | 'current' | 'upcoming';
    date: string | null;
    detail: string | null;
};

type Bill = {
    id: number;
    amount: string;
    paid_amount: number;
    balance_due: number;
    due_date: string;
    status: string;
    consumption: string;
    billing_period: {
        name: string;
        period_start: string;
        period_end: string;
    } | null;
    meter_reading: { previous_reading: string; current_reading: string } | null;
    rate_breakdown: RateBreakdown | null;
};

function formatCurrency(value: number | string): string {
    return `PHP ${Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);

    return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat('en-PH', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              ...(value.length > 10
                  ? { hour: 'numeric', minute: '2-digit' }
                  : {}),
          }).format(date);
}

export default function ConsumerBillShow({
    bill,
    referenceNumber,
    gcashUrl,
    gcashQrCodeDataUri,
    creditBalance,
    paymentHistory,
    paymentTimeline,
}: {
    bill: Bill;
    referenceNumber: string;
    gcashUrl: string;
    gcashQrCodeDataUri: string;
    creditBalance: number;
    paymentHistory: PaymentHistoryItem[];
    paymentTimeline: TimelineStep[];
}) {
    const canUpload =
        bill.status === 'unpaid' ||
        bill.status === 'partially_paid' ||
        bill.status === 'pending_verification';
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState(false);
    const { t } = useTranslations();
    const breakdown = bill.rate_breakdown;

    const copyReference = async () => {
        try {
            await navigator.clipboard.writeText(referenceNumber);
            setCopied(true);
            setCopyError(false);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
            setCopyError(true);
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
            <Head title={`Bill ${referenceNumber}`} />
            <PageHeader
                title="Your water bill"
                description="Review how your bill was calculated and follow your payment progress."
                actions={<LanguageToggle />}
            />

            <Card className="border-t-4 border-t-[#D4A72C] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            {bill.status === 'paid'
                                ? 'Original bill amount'
                                : 'Remaining balance'}
                        </p>
                        <p className="mt-1 text-3xl font-bold tracking-tight text-[#FF8B84] sm:text-4xl">
                            {formatCurrency(
                                bill.status === 'paid'
                                    ? bill.amount
                                    : bill.balance_due,
                            )}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {bill.billing_period?.name
                                ? `${bill.billing_period.name} · `
                                : ''}
                            Due {formatDate(bill.due_date)}
                        </p>
                    </div>
                    <StatusBadge status={bill.status} />
                </div>
                {bill.status === 'pending_verification' && (
                    <p className="mt-5 rounded-lg border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-6">
                        We received your receipt. Staff will compare it with the
                        Municipality’s payment record. Your balance changes
                        only after staff confirms the payment.
                    </p>
                )}
                {bill.status === 'partially_paid' && (
                    <p className="mt-5 rounded-lg border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-6">
                        Staff confirmed a partial payment. The remaining balance
                        is still due; you may pay it in one or more payments.
                    </p>
                )}
                {bill.status === 'paid' && (
                    <p className="mt-5 rounded-lg border border-[#16834A]/30 bg-[#16834A]/10 p-4 text-sm leading-6">
                        Staff confirmed this payment. Your electronic
                        confirmation is not an Official Receipt. You can view it
                        in your Payment Confirmations page.
                    </p>
                )}
                <dl className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-3 dark:border-white/10">
                    <div>
                        <dt className="text-sm text-muted-foreground">Original bill</dt>
                        <dd className="mt-1 font-semibold">{formatCurrency(bill.amount)}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">Confirmed payments</dt>
                        <dd className="mt-1 font-semibold">{formatCurrency(bill.paid_amount)}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">Household credit</dt>
                        <dd className="mt-1 font-semibold text-sulop-green-700 dark:text-sulop-green-300">
                            {formatCurrency(creditBalance)}
                        </dd>
                    </div>
                </dl>
            </Card>

            <section aria-labelledby="breakdown-title">
                <Card className="p-5 sm:p-6">
                    <div className="flex flex-col gap-1">
                        <h2 id="breakdown-title" className="text-lg font-bold">
                            How this bill was calculated
                        </h2>
                        <p className="text-sm leading-6 text-muted-foreground">
                            Your bill uses the meter readings and water rate
                            recorded for this billing period.
                        </p>
                    </div>

                    <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                        {bill.meter_reading && (
                            <>
                                <div className="rounded-lg border border-border p-4 dark:border-white/10">
                                    <dt className="text-sm text-muted-foreground">
                                        Previous meter reading
                                    </dt>
                                    <dd className="mt-1 text-lg font-semibold">
                                        {bill.meter_reading.previous_reading} m³
                                    </dd>
                                </div>
                                <div className="rounded-lg border border-border p-4 dark:border-white/10">
                                    <dt className="text-sm text-muted-foreground">
                                        Current meter reading
                                    </dt>
                                    <dd className="mt-1 text-lg font-semibold">
                                        {bill.meter_reading.current_reading} m³
                                    </dd>
                                </div>
                            </>
                        )}
                        <div className="rounded-lg border border-border p-4 dark:border-white/10">
                            <dt className="text-sm text-muted-foreground">
                                Water used
                            </dt>
                            <dd className="mt-1 text-lg font-semibold">
                                {bill.consumption} m³
                            </dd>
                        </div>
                    </dl>

                    {breakdown ? (
                        <div className="mt-5 overflow-hidden rounded-lg border border-border dark:border-white/10">
                            <div className="divide-y divide-border dark:divide-white/10">
                                <div className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-medium">
                                            Minimum water charge
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Includes up to{' '}
                                            {breakdown.minimumCubicMeters} m³ of
                                            water
                                        </p>
                                    </div>
                                    <p className="font-semibold tabular-nums">
                                        {formatCurrency(
                                            breakdown.minimumCharge,
                                        )}
                                    </p>
                                </div>
                                {breakdown.tierCharges.map((tier, index) => (
                                    <div
                                        key={`${tier.fromCubicMeters}-${index}`}
                                        className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                Additional water use
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {tier.cubicMeters} m³ ×{' '}
                                                {formatCurrency(
                                                    tier.ratePerCubicMeter,
                                                )}{' '}
                                                per m³
                                            </p>
                                        </div>
                                        <p className="font-semibold tabular-nums">
                                            {formatCurrency(tier.amount)}
                                        </p>
                                    </div>
                                ))}
                                {breakdown.excessCharge && (
                                    <div className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="font-medium">
                                                Additional water use
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {
                                                    breakdown.excessCharge
                                                        .cubicMeters
                                                }{' '}
                                                m³ ×{' '}
                                                {formatCurrency(
                                                    breakdown.excessCharge
                                                        .ratePerCubicMeter,
                                                )}{' '}
                                                per m³
                                            </p>
                                        </div>
                                        <p className="font-semibold tabular-nums">
                                            {formatCurrency(
                                                breakdown.excessCharge.amount,
                                            )}
                                        </p>
                                    </div>
                                )}
                                <div className="flex flex-col gap-1 bg-[#D4A72C]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-bold">Bill total</p>
                                        <p className="text-sm text-muted-foreground">
                                            Rate effective{' '}
                                            {formatDate(
                                                breakdown.effectiveDate,
                                            )}
                                        </p>
                                    </div>
                                    <p className="text-xl font-bold tabular-nums">
                                        {formatCurrency(bill.amount)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-5 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6 text-muted-foreground dark:border-white/10">
                            A detailed rate breakdown is not available for this
                            older bill. The total shown is the amount recorded
                            by the Municipal Water System Office.
                        </p>
                    )}
                </Card>
            </section>

            {paymentHistory.length > 0 && (
                <section aria-labelledby="payment-history-title">
                    <Card className="p-5 sm:p-6">
                        <h2 id="payment-history-title" className="text-lg font-bold">
                            Confirmed payment history
                        </h2>
                        <ul className="mt-4 divide-y divide-border dark:divide-white/10">
                            {paymentHistory.map((payment) => (
                                <li key={payment.confirmationNumber} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-semibold">
                                            {payment.source === 'credit'
                                                ? 'Household credit applied'
                                                : payment.confirmationNumber}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(payment.confirmedAt)}
                                        </p>
                                    </div>
                                    <div className="text-sm sm:text-right">
                                        {payment.source === 'payment' && (
                                            <p>Payment recorded: {formatCurrency(payment.amount)}</p>
                                        )}
                                        <p className="text-muted-foreground">
                                            Applied to this bill: {formatCurrency(payment.appliedAmount)}
                                            {Number(payment.creditAmount) > 0
                                                ? ` · Credit: ${formatCurrency(payment.creditAmount)}`
                                                : ''}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </section>
            )}

            <section aria-labelledby="payment-progress-title">
                <Card className="p-5 sm:p-6">
                    <div>
                        <h2
                            id="payment-progress-title"
                            className="text-lg font-bold"
                        >
                            Payment progress
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                            Follow each step from bill creation to staff
                            confirmation.
                        </p>
                    </div>

                    <ol className="mt-5 space-y-0">
                        {paymentTimeline.map((step, index) => {
                            const Icon =
                                step.state === 'complete'
                                    ? CheckCircle2
                                    : step.state === 'current'
                                      ? Clock3
                                      : Circle;

                            return (
                                <li
                                    key={step.key}
                                    className="relative flex gap-4 pb-6 last:pb-0"
                                >
                                    {index < paymentTimeline.length - 1 && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-9 left-4 h-[calc(100%-1rem)] w-px bg-border dark:bg-white/15"
                                        />
                                    )}
                                    <span
                                        className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${
                                            step.state === 'complete'
                                                ? 'bg-[#16834A] text-white'
                                                : step.state === 'current'
                                                  ? 'bg-amber-400/20 text-amber-700 dark:text-amber-300'
                                                  : 'bg-muted text-muted-foreground'
                                        }`}
                                    >
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1 pt-0.5">
                                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                                            <p className="font-semibold">
                                                {step.title}
                                            </p>
                                            {step.date && (
                                                <time
                                                    dateTime={step.date}
                                                    className="text-sm text-muted-foreground"
                                                >
                                                    {formatDate(step.date)}
                                                </time>
                                            )}
                                        </div>
                                        {step.detail && (
                                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                                {step.detail}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                    <p className="mt-5 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6 text-muted-foreground dark:border-white/10">
                        Uploading a receipt does not mark a bill as paid. Only
                        staff confirmation of the Municipality’s payment record
                        completes the payment.
                    </p>
                </Card>
            </section>

            {canUpload && (
                <section aria-labelledby="gcash-payment-title">
                    <div className="grid gap-5 md:grid-cols-2">
                        <Card className="p-5 sm:p-6">
                            <h2
                                id="gcash-payment-title"
                                className="text-lg font-bold"
                            >
                                Pay with GCash
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                Pay the bill in the official GCash app, then
                                upload your receipt here.
                            </p>
                            <ol className="mt-5 space-y-4">
                                {[
                                    'Open GCash and choose Bills.',
                                    'Choose Government, then Municipality of Sulop.',
                                    'Choose Water Works.',
                                    'Enter the household reference number shown here.',
                                    'Pay the full balance or a partial amount, then return here and upload your receipt.',
                                ].map((text, index) => (
                                    <li
                                        key={text}
                                        className="flex gap-3 text-sm leading-6"
                                    >
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#16834A] text-sm font-bold text-white">
                                            {index + 1}
                                        </span>
                                        <span className="pt-1">{text}</span>
                                    </li>
                                ))}
                            </ol>
                            <p className="mt-4 text-xs leading-5 text-muted-foreground">
                                GCash may show a service fee separately. It is
                                not part of your water bill or account credit.
                            </p>
                        </Card>

                        <Card className="p-5 sm:p-6">
                            <p className="text-sm font-medium text-muted-foreground">
                                {t('reference_number')}
                            </p>
                            <p className="mt-2 text-2xl font-bold tracking-wide break-all text-[#E5BD50]">
                                {referenceNumber}
                            </p>
                            <div className="mt-4 flex flex-col items-center rounded-lg border border-border bg-background p-4 text-center">
                                <img
                                    src={gcashQrCodeDataUri}
                                    alt="QR code linking to the official GCash website"
                                    className="size-48 rounded bg-white p-2"
                                    width={192}
                                    height={192}
                                />
                                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                                    Scan to visit the GCash website. It may open
                                    in a browser instead of the GCash app. This
                                    QR does not prefill bill details or confirm
                                    payment.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                className="mt-4 min-h-11 w-full"
                                onClick={() => void copyReference()}
                            >
                                {copied ? (
                                    <Check
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Copy
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                )}
                                {copied ? 'Copied' : t('copy')}
                            </Button>
                            {copyError && (
                                <p
                                    role="status"
                                    className="mt-2 text-sm text-destructive"
                                >
                                    Copy is unavailable in this browser. You can
                                    select the reference number above and copy
                                    it manually.
                                </p>
                            )}
                            <Button
                                asChild
                                variant="secondary"
                                className="mt-3 min-h-11 w-full"
                            >
                                <a
                                    href={gcashUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <QrCode
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Visit GCash website
                                </a>
                            </Button>
                        </Card>
                    </div>
                </section>
            )}

            {canUpload && (
                <Card className="p-5 sm:p-6">
                    <h2 className="text-lg font-bold">
                        {bill.status === 'pending_verification'
                            ? 'Upload a clearer receipt'
                            : t('upload_receipt')}
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        Use a clear JPG or PNG image, up to 5 MB. Make sure the
                        payment amount and reference number can be read.
                    </p>
                    <Form
                        action={`/consumer/bills/${bill.id}/proof`}
                        method="post"
                        className="mt-4 flex flex-wrap items-end gap-3"
                    >
                        {({ errors, processing, recentlySuccessful }) => (
                            <>
                                <div className="w-full">
                                    <FileUpload
                                        name="proof"
                                        error={errors.proof}
                                    />
                                </div>
                                <Button
                                    loading={processing}
                                    disabled={processing}
                                    variant="secondary"
                                    className="min-h-11 w-full sm:w-auto"
                                >
                                    <CreditCard
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {processing
                                        ? 'Uploading receipt…'
                                        : 'Upload receipt'}
                                </Button>
                                {recentlySuccessful && (
                                    <p
                                        role="status"
                                        className="w-full rounded-lg border border-[#16834A]/30 bg-[#16834A]/10 p-3 text-sm font-medium text-[#B9E6C6]"
                                    >
                                        {t('receipt_received')}
                                    </p>
                                )}
                            </>
                        )}
                    </Form>
                </Card>
            )}
        </div>
    );
}
