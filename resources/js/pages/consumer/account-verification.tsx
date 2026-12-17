import { Form, Head } from '@inertiajs/react';
import {
    Building2,
    Check,
    CircleHelp,
    Droplets,
    LockKeyhole,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store as submitVerification } from '@/actions/App/Http/Controllers/ConsumerAccountVerificationController';

type Classification = {
    id: number;
    name: string;
};

export default function AccountVerification({
    classifications,
    reviewPending,
    status,
}: {
    classifications: Classification[];
    reviewPending: boolean;
    status?: string;
}) {
    return (
        <div className="min-h-[calc(100svh-4rem)] bg-[#F6F8F5] text-[#1B3025] dark:bg-[#0B1B14] dark:text-[#F4F7F4]">
            <Head title="Verify Your Water Account" />

            <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12 lg:px-8 lg:py-14">
                <section className="lg:sticky lg:top-28">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1E7B3A]/15 bg-white/80 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#17672F] shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-[#A7E4B4]">
                        <span className="size-2 rounded-full bg-[#1E7B3A] dark:bg-[#86D49A]" />
                        SECURE ACCOUNT SETUP
                    </div>
                    <h1 className="max-w-xl text-3xl leading-tight font-bold tracking-tight text-[#183326] sm:text-4xl lg:text-[2.75rem] dark:text-white">
                        Your water account,
                        <span className="block text-[#1E7B3A] dark:text-[#86D49A]">
                            connected securely.
                        </span>
                    </h1>
                    <p className="mt-4 max-w-lg text-base leading-7 text-[#5B6B60] dark:text-white/70">
                        Verify a few details from your latest bill to connect
                        this sign-in to your municipal water account.
                    </p>

                    <div className="mt-8 rounded-2xl bg-[#10291F] p-5 text-white shadow-lg shadow-[#10291F]/10 sm:p-6 dark:border dark:border-white/10">
                        <div className="flex items-start gap-4">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F2D477]">
                                <ShieldCheck
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h2 className="font-semibold">
                                    A quick, one-time check
                                </h2>
                                <p className="mt-1 text-sm leading-6 text-white/70">
                                    Keep your latest water bill nearby. Your
                                    account details are checked securely by the
                                    Municipal Water System.
                                </p>
                            </div>
                        </div>
                        <ul className="mt-6 grid gap-3 border-t border-white/10 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-1">
                            {[
                                'Use the details exactly as printed on your bill',
                                'Your dashboard unlocks after verification',
                                'Your account stays protected during review',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2.5">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1E7B3A] text-white">
                                        <Check
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="leading-5 text-white/85">
                                        {item}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#D4A017]/35 bg-[#FFF9E5] px-4 py-3.5 text-sm leading-5 text-[#4B3A0D] dark:bg-[#D4A017]/10 dark:text-[#F4E7B7]">
                        <CircleHelp
                            className="mt-0.5 size-4 shrink-0 text-[#80600A] dark:text-[#F2D477]"
                            aria-hidden="true"
                        />
                        <p>
                            Need help finding these details? Contact or visit
                            the Municipal Water System Office. Your account
                            remains locked until verification is complete.
                        </p>
                    </div>
                </section>

                <section className="min-w-0">
                    {status && (
                        <div
                            role="status"
                            className="mb-4 rounded-xl border border-[#1E7B3A]/25 bg-[#EAF6EE] px-4 py-3.5 text-sm leading-5 text-[#14532D] dark:bg-[#1E7B3A]/15 dark:text-[#A7F3B9]"
                        >
                            {status}
                        </div>
                    )}

                    {reviewPending && (
                        <div
                            role="status"
                            className="mb-4 rounded-xl border border-[#D4A017]/45 bg-[#FFF9E5] px-4 py-3.5 text-sm leading-5 text-[#57420B] dark:bg-[#D4A017]/10 dark:text-[#F4E7B7]"
                        >
                            Your last submission is pending review by the
                            Municipal Water System Office. Consumer services
                            remain locked until verified. You can update the
                            details below and submit again.
                        </div>
                    )}

                    <div className="overflow-hidden rounded-2xl border border-[#DEE7E0] bg-white shadow-[0_16px_50px_-30px_rgba(16,41,31,0.35)] dark:border-white/10 dark:bg-[#13281E]">
                        <div className="border-b border-[#E8EEE9] bg-[#FBFCFA] px-5 py-5 sm:px-8 sm:py-6 dark:border-white/10 dark:bg-white/[0.03]">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3.5">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6EE] text-[#1E7B3A] dark:bg-[#1E7B3A]/20 dark:text-[#86D49A]">
                                        <Building2
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h2 className="text-lg font-bold tracking-tight">
                                            Verify your details
                                        </h2>
                                        <p className="mt-1 text-sm leading-5 text-[#5B6470] dark:text-white/65">
                                            Enter the information shown on your
                                            water bill.
                                        </p>
                                    </div>
                                </div>
                                <span className="hidden items-center gap-1.5 rounded-full bg-[#F0F4F0] px-3 py-1.5 text-xs font-medium text-[#526258] sm:inline-flex dark:bg-white/5 dark:text-white/70">
                                    <LockKeyhole
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Private & secure
                                </span>
                            </div>
                        </div>

                        <div className="p-5 sm:p-8">
                            <Form
                                {...submitVerification.form()}
                                className="space-y-5"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="account_number"
                                                className="text-sm font-semibold"
                                            >
                                                Account number
                                                <span className="ml-1 text-[#B3261E]">
                                                    *
                                                </span>
                                            </Label>
                                            <div className="relative">
                                                <Droplets
                                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#718078]"
                                                    aria-hidden="true"
                                                />
                                                <Input
                                                    id="account_number"
                                                    name="account_number"
                                                    placeholder="e.g. 001234"
                                                    autoComplete="off"
                                                    required
                                                    maxLength={30}
                                                    aria-invalid={Boolean(
                                                        errors.account_number,
                                                    )}
                                                    aria-describedby="account-number-help"
                                                    className="h-12 rounded-lg pl-10"
                                                />
                                            </div>
                                            <p
                                                id="account-number-help"
                                                className="text-xs leading-5 text-[#5B6470] dark:text-white/65"
                                            >
                                                This is the account number on
                                                your bill, not the household QR
                                                reference number.
                                            </p>
                                            {errors.account_number && (
                                                <p
                                                    className="text-sm text-[#B3261E]"
                                                    role="alert"
                                                >
                                                    {errors.account_number}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="consumer_name"
                                                className="text-sm font-semibold"
                                            >
                                                Name on the water bill
                                                <span className="ml-1 text-[#B3261E]">
                                                    *
                                                </span>
                                            </Label>
                                            <div className="relative">
                                                <Building2
                                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#718078]"
                                                    aria-hidden="true"
                                                />
                                                <Input
                                                    id="consumer_name"
                                                    name="consumer_name"
                                                    placeholder="Enter the registered consumer name"
                                                    autoComplete="name"
                                                    required
                                                    maxLength={255}
                                                    aria-invalid={Boolean(
                                                        errors.consumer_name,
                                                    )}
                                                    className="h-12 rounded-lg pl-10"
                                                />
                                            </div>
                                            {errors.consumer_name && (
                                                <p
                                                    className="text-sm text-[#B3261E]"
                                                    role="alert"
                                                >
                                                    {errors.consumer_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="service_address"
                                                className="text-sm font-semibold"
                                            >
                                                Service address
                                                <span className="ml-1 text-[#B3261E]">
                                                    *
                                                </span>
                                            </Label>
                                            <div className="relative">
                                                <MapPin
                                                    className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-[#718078]"
                                                    aria-hidden="true"
                                                />
                                                <textarea
                                                    id="service_address"
                                                    name="service_address"
                                                    placeholder="Address where the water meter is located"
                                                    required
                                                    maxLength={255}
                                                    rows={2}
                                                    aria-invalid={Boolean(
                                                        errors.service_address,
                                                    )}
                                                    className="w-full resize-y rounded-lg border border-input bg-background px-3 py-3 pl-10 text-base shadow-xs transition outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                />
                                            </div>
                                            <p className="text-xs leading-5 text-[#5B6470] dark:text-white/65">
                                                Enter the service address shown
                                                on your bill.
                                            </p>
                                            {errors.service_address && (
                                                <p
                                                    className="text-sm text-[#B3261E]"
                                                    role="alert"
                                                >
                                                    {errors.service_address}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="classification_id"
                                                className="text-sm font-semibold"
                                            >
                                                Account type
                                                <span className="ml-1 text-[#B3261E]">
                                                    *
                                                </span>
                                            </Label>
                                            <select
                                                id="classification_id"
                                                name="classification_id"
                                                required
                                                defaultValue=""
                                                aria-invalid={Boolean(
                                                    errors.classification_id,
                                                )}
                                                className="h-12 w-full rounded-lg border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            >
                                                <option value="" disabled>
                                                    Choose the type on your
                                                    account
                                                </option>
                                                {classifications.map(
                                                    (classification) => (
                                                        <option
                                                            key={
                                                                classification.id
                                                            }
                                                            value={
                                                                classification.id
                                                            }
                                                        >
                                                            {
                                                                classification.name
                                                            }
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            {errors.classification_id && (
                                                <p
                                                    className="text-sm text-[#B3261E]"
                                                    role="alert"
                                                >
                                                    {
                                                        errors.classification_id
                                                    }
                                                </p>
                                            )}
                                        </div>

                                        {errors.verification && (
                                            <p
                                                role="alert"
                                                className="rounded-lg border border-[#B3261E]/30 bg-[#B3261E]/8 px-4 py-3 text-sm leading-5 text-[#8F211B] dark:text-[#FFB3AE]"
                                            >
                                                {errors.verification}
                                            </p>
                                        )}

                                        <div className="border-t border-[#E8EEE9] pt-5 dark:border-white/10">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="min-h-12 w-full rounded-lg bg-[#1E7B3A] text-base font-semibold text-white shadow-sm shadow-[#1E7B3A]/15 hover:bg-[#17632E] focus-visible:ring-[#1E7B3A]"
                                            >
                                                {processing ? (
                                                    <>
                                                        <span
                                                            className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                                                            aria-hidden="true"
                                                        />
                                                        Checking your account…
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShieldCheck
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                        Verify and continue
                                                    </>
                                                )}
                                            </Button>
                                            <p className="mt-3 text-center text-xs leading-5 text-[#66756B] dark:text-white/55">
                                                By continuing, you confirm that
                                                these details match your water
                                                bill.
                                            </p>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
