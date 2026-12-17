import { Form, Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock3,
    Copy,
    FileWarning,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import gcashConfirm from '@/routes/gcash-confirm';
import gcashImport from '@/routes/gcash-import';

type Payment = {
    id: number;
    reference_number: string;
    amount: string;
    payment_date: string;
    match_status: string;
    duplicate_of?: {
        id: number;
        payment_date: string;
        bill?: { payment_proofs?: { id: number }[] };
    };
    bill?: {
        amount: string;
        outstanding_balance: number;
        household?: { reference_number: string };
        payment_proofs?: { id: number }[];
    };
};

export default function GcashImport({
    matched,
    partialPayments,
    overpayments,
    amountMismatch,
    unknownReference,
    possibleDuplicates,
}: {
    matched: Payment[];
    partialPayments: Payment[];
    overpayments: Payment[];
    amountMismatch: Payment[];
    unknownReference: Payment[];
    possibleDuplicates: Payment[];
}) {
    const [tab, setTab] = useState<
        'matched' | 'partial' | 'overpayment' | 'mismatch' | 'unknown' | 'duplicate'
    >('matched');
    const [paymentToConfirm, setPaymentToConfirm] = useState<Payment | null>(
        null,
    );
    const [confirming, setConfirming] = useState(false);
    const [totpCode, setTotpCode] = useState('');
    const [confirmationError, setConfirmationError] = useState<string | null>(
        null,
    );
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const tabs = [
        {
            key: 'matched' as const,
            label: 'Matched',
            count: matched.length,
            icon: CheckCircle2,
        },
        {
            key: 'partial' as const,
            label: 'Partial Payment',
            count: partialPayments.length,
            icon: Clock3,
        },
        {
            key: 'overpayment' as const,
            label: 'Overpayment',
            count: overpayments.length,
            icon: CheckCircle2,
        },
        {
            key: 'duplicate' as const,
            label: 'Possible Duplicate',
            count: possibleDuplicates.length,
            icon: Copy,
        },
        {
            key: 'mismatch' as const,
            label: 'Amount Mismatch',
            count: amountMismatch.length,
            icon: Clock3,
        },
        {
            key: 'unknown' as const,
            label: 'Unknown Reference',
            count: unknownReference.length,
            icon: FileWarning,
        },
    ];
    const active =
        tab === 'matched'
            ? matched
            : tab === 'partial'
              ? partialPayments
              : tab === 'overpayment'
                ? overpayments
                : tab === 'mismatch'
                  ? amountMismatch
                  : tab === 'duplicate'
                    ? possibleDuplicates
                    : unknownReference;

    const confirmPayment = () => {
        if (!paymentToConfirm) return;

        setConfirming(true);
        setConfirmationError(null);
        setPaymentError(null);
        router.post(
            gcashConfirm.confirm.url(),
            {
                gcash_payment_id: paymentToConfirm.id,
                totp_code: totpCode,
            },
            {
                onError: (errors) => {
                    setConfirmationError(errors.totp_code ?? null);
                    setPaymentError(
                        errors.gcash_payment_id ??
                            (errors.totp_code
                                ? null
                                : 'Payment confirmation failed. Review the details and try again.'),
                    );
                },
                onSuccess: () => {
                    setPaymentToConfirm(null);
                    setTotpCode('');
                    setConfirmationError(null);
                    setPaymentError(null);
                },
                onFinish: () => setConfirming(false),
            },
        );
    };

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="GCash Import" />
            <PageHeader
                title="GCash Payment Import"
                description="Upload the GCash .eml email, review the payment details and household balances, then confirm matched, partial, or excess payments with TOTP."
            />
            <Card className="p-5">
                <Form
                    {...gcashImport.import.form()}
                    className="grid max-w-xl gap-3"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <Label>GCash email file</Label>
                                <Input
                                    name="email_file"
                                    type="file"
                                    accept=".eml"
                                    required
                                />
                            </div>
                            <Button
                                loading={processing}
                                disabled={processing}
                                variant="secondary"
                            >
                                Import and review
                            </Button>
                            {Object.values(errors).map((error) => (
                                <p key={error} className="text-sm text-red-600">
                                    {error}
                                </p>
                            ))}
                        </>
                    )}
                </Form>
                <p className="mt-3 text-xs text-muted-foreground">
                    Placeholder format:{' '}
                    <code>
                        GCASH_PAYMENT|REFERENCE|AMOUNT|YYYY-MM-DD HH:mm:ss
                    </code>
                    . The real Municipality GCash email format will replace
                    this placeholder when provided.
                </p>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
                {tabs.map((item) => {
                    const Icon = item.icon;
                    const selectedStyles =
                        item.key === 'duplicate'
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:border-amber-500/50 dark:text-amber-100'
                            : 'border-sulop-green-500/40 bg-sulop-green-50 text-sulop-green-900 dark:border-sulop-green-500/50 dark:bg-sulop-green-900/50 dark:text-white';

                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => setTab(item.key)}
                            aria-pressed={tab === item.key}
                            className={`grid min-h-20 grid-cols-[1rem_minmax(0,1fr)_2rem] items-center gap-2 rounded-xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C] ${tab === item.key ? selectedStyles : 'border-border bg-card text-card-foreground hover:border-sulop-gold-400 dark:border-white/10 dark:hover:border-sulop-gold-500/50'}`}
                        >
                            <Icon
                                className="size-4 justify-self-center"
                                aria-hidden="true"
                            />
                            <span className="min-w-0 text-sm font-semibold leading-tight">
                                {item.label}
                            </span>
                            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-muted text-sm font-medium tabular-nums ring-1 ring-inset dark:border-white/10">
                                {item.count}
                            </span>
                        </button>
                    );
                })}
            </div>
            {active.length ? (
                <div className="grid gap-4">
                    {active.map((payment) => {
                        const receiptProof =
                            payment.bill?.payment_proofs?.[0] ??
                            payment.duplicate_of?.bill?.payment_proofs?.[0];

                        return (
                            <Card key={payment.id} className="p-5">
                                <div className="grid gap-5 lg:grid-cols-2">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Household reference
                                        </p>
                                        <p className="text-xl font-bold">
                                            {payment.reference_number}
                                        </p>
                                        <p className="mt-3 text-sm text-muted-foreground">
                                            Imported amount
                                        </p>
                                        <p className="text-2xl font-bold text-sulop-green-700 dark:text-sulop-gold-300">
                                            PHP{' '}
                                            {Number(payment.amount).toFixed(2)}
                                        </p>
                                        <p className="mt-3 text-sm text-muted-foreground">
                                            {payment.payment_date}
                                        </p>

                                        {['matched', 'partial', 'overpayment'].includes(tab) && (
                                            <Button
                                                variant="secondary"
                                                className="mt-5"
                                                onClick={() =>
                                                    setPaymentToConfirm(payment)
                                                }
                                            >
                                                <ShieldCheck
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Confirm payment
                                            </Button>
                                        )}

                                        {tab === 'duplicate' && (
                                            <div className="mt-4 space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                                                <p className="text-sm font-semibold text-foreground">
                                                    Possible repeat of payment #
                                                    {payment.duplicate_of?.id}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Original payment date:{' '}
                                                    {
                                                        payment.duplicate_of
                                                            ?.payment_date
                                                    }
                                                    . This record is excluded
                                                    from automatic matching and
                                                    confirmation.
                                                </p>
                                                <Form
                                                    {...gcashImport.markSeparate.form(
                                                        payment.id,
                                                    )}
                                                >
                                                    {({ processing }) => (
                                                        <Button
                                                            type="submit"
                                                            variant="outline"
                                                            loading={processing}
                                                            disabled={
                                                                processing
                                                            }
                                                        >
                                                            Mark as separate
                                                            payment
                                                        </Button>
                                                    )}
                                                </Form>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        {receiptProof ? (
                                            <a
                                                href={`/payment-proofs/${receiptProof.id}/file`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 text-sm font-medium text-sulop-green-700 transition-colors hover:bg-muted dark:border-white/15 dark:text-sulop-gold-300"
                                            >
                                                Open uploaded receipt
                                            </a>
                                        ) : (
                                            <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground dark:border-white/15">
                                                No receipt uploaded
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <EmptyState
                    icon={FileWarning}
                    title="No payments in this group"
                    description="Import GCash payments to review them here."
                />
            )}
            <Dialog
                open={paymentToConfirm !== null}
                onOpenChange={(open) => {
                    if (!open && !confirming) {
                        setPaymentToConfirm(null);
                        setTotpCode('');
                        setConfirmationError(null);
                        setPaymentError(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirm this GCash payment</DialogTitle>
                        <DialogDescription>
                            Confirm only after checking the imported transaction
                            against the receipt and household account. The
                            payment is allocated to oldest outstanding bills;
                            verified excess is kept as household credit.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {paymentError && (
                            <p
                                role="alert"
                                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                            >
                                {paymentError}
                            </p>
                        )}
                        <div className="grid grid-cols-2 gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Household reference
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    {paymentToConfirm?.reference_number}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">
                                    Payment date
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    {paymentToConfirm?.payment_date}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">
                                    Outstanding on first bill
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    PHP{' '}
                                    {Number(
                                        paymentToConfirm?.bill?.outstanding_balance ?? 0,
                                    ).toFixed(2)}
                                </p>
                            </div>
                            <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground">
                                The configured GCash fee allowance is excluded from
                                bill allocations and account credit. Any remaining
                                amount is allocated to later outstanding bills
                                before it is retained as credit.
                            </p>
                            <div>
                                <p className="text-muted-foreground">
                                    Imported amount
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    PHP{' '}
                                    {Number(
                                        paymentToConfirm?.amount ?? 0,
                                    ).toFixed(2)}
                                </p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmation-totp-code">
                                Current authenticator code
                            </Label>
                            <Input
                                id="confirmation-totp-code"
                                value={totpCode}
                                onChange={(event) =>
                                    setTotpCode(
                                        event.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 6),
                                    )
                                }
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                placeholder="6-digit code"
                                aria-invalid={Boolean(confirmationError)}
                                aria-describedby={
                                    confirmationError
                                        ? 'confirmation-totp-error'
                                        : 'confirmation-totp-help'
                                }
                                disabled={confirming}
                            />
                            {confirmationError ? (
                                <p
                                    id="confirmation-totp-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {confirmationError}
                                </p>
                            ) : (
                                <p
                                    id="confirmation-totp-help"
                                    className="text-xs leading-5 text-muted-foreground"
                                >
                                    Enter a current code from your authenticator
                                </p>
                            )}
                        </div>
                        <p className="rounded-lg border border-[#D4A017]/30 bg-[#D4A017]/10 px-3 py-2 text-xs leading-5 text-foreground">
                            The electronic payment confirmation is not an
                            Official Receipt.
                        </p>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            disabled={confirming}
                            onClick={() => {
                                setPaymentToConfirm(null);
                                setTotpCode('');
                                setConfirmationError(null);
                                setPaymentError(null);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            loading={confirming}
                            disabled={confirming || totpCode.length !== 6}
                            onClick={confirmPayment}
                        >
                            <ShieldCheck
                                className="size-4"
                                aria-hidden="true"
                            />
                            Confirm payment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
