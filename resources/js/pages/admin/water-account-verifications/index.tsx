import { Form, Head, Link } from '@inertiajs/react';
import { BadgeCheck, CircleAlert, Link2Off, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';
import {
    index as verificationIndex,
    review as reviewVerification,
    unlink as unlinkWaterAccount,
} from '@/actions/App/Http/Controllers/Admin/ConsumerAccountVerificationController';

type PageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Page<T> = {
    data: T[];
    links: PageLink[];
};

type Account = {
    id: number;
    account_number: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    account_verified_at: string | null;
    classification?: { name: string };
    user?: { id: number; name: string; email: string } | null;
    households: { address: string | null }[];
};

type Verification = {
    id: number;
    account_number: string;
    consumer_name: string;
    service_address: string;
    classification_name: string;
    status: string;
    mismatch_fields: string[] | null;
    decision_reason: string | null;
    requested_at: string;
    consumer?: { id: number; account_number: string } | null;
    requester?: { id: number; name: string; email: string } | null;
    reviewer?: { id: number; name: string } | null;
};

const mismatchLabels: Record<string, string> = {
    account_number: 'Account number',
    account_status: 'Account is inactive',
    account_linked: 'Account linked to another user',
    user_already_linked: 'User linked to another account',
    consumer_name: 'Consumer name',
    service_address: 'Service address',
    classification: 'Account type',
};

const statusStyles: Record<string, string> = {
    needs_review: 'bg-[#D4A017]/15 text-[#57420B] dark:text-[#F4E7B7]',
    verified: 'bg-[#1E7B3A]/10 text-[#14532D] dark:text-[#A7F3B9]',
    approved: 'bg-[#1E7B3A]/10 text-[#14532D] dark:text-[#A7F3B9]',
    rejected: 'bg-[#B3261E]/10 text-[#8F211B] dark:text-[#FFB3AE]',
    unlinked: 'bg-[#64748B]/10 text-[#475569] dark:text-white/75',
    superseded: 'bg-[#64748B]/10 text-[#475569] dark:text-white/75',
};

function Pagination({ links }: { links: PageLink[] }) {
    return (
        <nav aria-label="Pagination" className="flex flex-wrap gap-2">
            {links.map((link, index) => (
                <Link
                    key={`${link.label}-${index}`}
                    href={link.url ?? '#'}
                    aria-current={link.active ? 'page' : undefined}
                    aria-disabled={!link.url}
                    className={`rounded-md border px-3 py-2 text-sm ${
                        link.active
                            ? 'border-[#B3261E] bg-[#B3261E] text-white'
                            : 'border-[#D6D9D2] bg-white text-[#1F2937] hover:border-[#D4A017] dark:border-white/15 dark:bg-[#193328] dark:text-white'
                    } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                >
                    {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                </Link>
            ))}
        </nav>
    );
}

function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                statusStyles[status] ??
                'bg-[#64748B]/10 text-[#475569] dark:text-white/75'
            }`}
        >
            {status.replaceAll('_', ' ')}
        </span>
    );
}

function AccountTable({ accounts }: { accounts: Page<Account> }) {
    return (
        <Card className="gap-5 p-4 sm:p-6">
            <header className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">Official accounts</h2>
                <p className="text-sm text-muted-foreground">
                    Check verification status and linked consumer login.
                </p>
            </header>

            <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-[#D4A017]/15 text-[#332B16] dark:text-white">
                        <tr>
                            <th className="px-4 py-3 font-semibold">
                                Account
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Consumer
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Linked login
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Verification
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Correction
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-white/10">
                        {accounts.data.map((account) => {
                            const name = [
                                account.first_name,
                                account.middle_name,
                                account.last_name,
                            ]
                                .filter(Boolean)
                                .join(' ');
                            const address =
                                account.households
                                    .map((household) => household.address)
                                    .filter(Boolean)
                                    .join(' · ') || 'No service address on file';

                            return (
                                <tr
                                    key={account.id}
                                    className="align-top odd:bg-white even:bg-[#FAF8F3]/70 dark:odd:bg-[#193328] dark:even:bg-[#152C21]"
                                >
                                    <td className="px-4 py-4">
                                        <p className="font-mono font-semibold">
                                            {account.account_number}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {account.classification?.name ??
                                                'No account type'}
                                        </p>
                                    </td>
                                    <td className="max-w-64 px-4 py-4">
                                        <p className="font-medium">{name}</p>
                                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                            {address}
                                        </p>
                                    </td>
                                    <td className="px-4 py-4">
                                        {account.user ? (
                                            <>
                                                <p className="font-medium">
                                                    {account.user.name}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {account.user.email}
                                                </p>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                Not linked
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-4">
                                        {account.account_verified_at ? (
                                            <span className="inline-flex items-center gap-1.5 font-medium text-[#1E7B3A]">
                                                <BadgeCheck
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 font-medium text-[#8A5A00]">
                                                <CircleAlert
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Unverified
                                            </span>
                                        )}
                                    </td>
                                    <td className="min-w-56 px-4 py-4">
                                        {account.user ? (
                                            <Form
                                                {...unlinkWaterAccount.form({
                                                    consumer: account.id,
                                                })}
                                                className="grid gap-2"
                                                onSubmit={(event) => {
                                                    if (
                                                        !window.confirm(
                                                            `Unlink ${account.account_number} from ${account.user?.email}?`,
                                                        )
                                                    ) {
                                                        event.preventDefault();
                                                    }
                                                }}
                                            >
                                                {({
                                                    errors,
                                                    processing,
                                                }) => (
                                                    <>
                                                        <Input
                                                            name="reason"
                                                            aria-label={`Reason to unlink ${account.account_number}`}
                                                            placeholder="Reason for correction"
                                                            required
                                                            maxLength={1000}
                                                            className="h-10"
                                                        />
                                                        {errors.reason && (
                                                            <p
                                                                className="text-xs text-[#B3261E]"
                                                                role="alert"
                                                            >
                                                                {errors.reason}
                                                            </p>
                                                        )}
                                                        {errors.consumer && (
                                                            <p
                                                                className="text-xs text-[#B3261E]"
                                                                role="alert"
                                                            >
                                                                {
                                                                    errors.consumer
                                                                }
                                                            </p>
                                                        )}
                                                        <Button
                                                            type="submit"
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={
                                                                processing
                                                            }
                                                            className="justify-self-start"
                                                        >
                                                            <Link2Off
                                                                className="size-4"
                                                                aria-hidden="true"
                                                            />
                                                            Unlink account
                                                        </Button>
                                                    </>
                                                )}
                                            </Form>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                No linked login
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {accounts.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-4 py-10 text-center text-muted-foreground"
                                >
                                    No accounts match the selected filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={accounts.links} />
        </Card>
    );
}

function VerificationCard({
    verification,
}: {
    verification: Verification;
}) {
    return (
        <article className="rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="font-mono text-base font-semibold">
                        {verification.account_number}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Submitted{' '}
                        {new Date(verification.requested_at).toLocaleString(
                            'en-PH',
                        )}
                    </p>
                </div>
                <StatusBadge status={verification.status} />
            </div>

            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                    <dt className="text-xs font-semibold text-muted-foreground">
                        Consumer name
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                        {verification.consumer_name}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-semibold text-muted-foreground">
                        Account type
                    </dt>
                    <dd className="mt-1 text-sm">
                        {verification.classification_name}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-semibold text-muted-foreground">
                        Service address
                    </dt>
                    <dd className="mt-1 text-sm">
                        {verification.service_address}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-semibold text-muted-foreground">
                        Submitted by
                    </dt>
                    <dd className="mt-1 text-sm">
                        {verification.requester?.name ?? 'Deleted user'}
                        {verification.requester?.email
                            ? ` · ${verification.requester.email}`
                            : ''}
                    </dd>
                </div>
            </dl>

            {verification.mismatch_fields?.length ? (
                <p className="mt-4 rounded-lg bg-[#D4A017]/10 px-3 py-2 text-sm text-[#57420B] dark:text-[#F4E7B7]">
                    Check:{' '}
                    {verification.mismatch_fields
                        .map(
                            (field) =>
                                mismatchLabels[field] ??
                                field.replaceAll('_', ' '),
                        )
                        .join(', ')}
                </p>
            ) : null}

            {verification.status === 'needs_review' && (
                <Form
                    {...reviewVerification.form({
                        verification: verification.id,
                    })}
                    className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-[minmax(12rem,0.8fr)_minmax(16rem,2fr)_auto] sm:items-end"
                >
                    {({ errors, processing }) => (
                        <>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Decision
                                <select
                                    name="decision"
                                    defaultValue=""
                                    required
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                    <option value="" disabled>
                                        Choose a decision
                                    </option>
                                    <option
                                        value="approved"
                                        disabled={!verification.consumer}
                                    >
                                        Approve and link account
                                    </option>
                                    <option value="rejected">
                                        Reject request
                                    </option>
                                </select>
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Reason
                                <Input
                                    name="decision_reason"
                                    placeholder="Enter the reason for this decision"
                                    required
                                    maxLength={1000}
                                    className="h-10"
                                />
                            </label>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 bg-[#1E7B3A] text-white hover:bg-[#17632E]"
                            >
                                Submit decision
                            </Button>

                            {errors.decision && (
                                <p
                                    role="alert"
                                    className="text-sm text-[#8A5A00] sm:col-span-3"
                                >
                                    {errors.decision}
                                </p>
                            )}
                            {errors.decision_reason && (
                                <p
                                    role="alert"
                                    className="text-sm text-[#B3261E] sm:col-span-3"
                                >
                                    {errors.decision_reason}
                                </p>
                            )}
                            {!verification.consumer && (
                                <p
                                    role="status"
                                    className="text-sm text-[#8A5A00] sm:col-span-3"
                                >
                                    No official account matched this request.
                                    Approval is unavailable; you can reject it.
                                </p>
                            )}
                        </>
                    )}
                </Form>
            )}

            {verification.decision_reason &&
                verification.status !== 'needs_review' && (
                    <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
                        Decision: {verification.decision_reason}
                        {verification.reviewer
                            ? ` · Reviewed by ${verification.reviewer.name}`
                            : ''}
                    </p>
                )}
        </article>
    );
}

export default function WaterAccountVerifications({
    accounts,
    verifications,
    filters,
}: {
    accounts: Page<Account>;
    verifications: Page<Verification>;
    filters: {
        account_status: string;
        verification_status: string;
    };
}) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Head title="Water Account Verification" />
            <PageHeader
                title="Water Account Verification"
                description="Review consumer requests, manage account links, and check past decisions."
            />

            <Card className="gap-4 p-4 sm:p-5">
                <div>
                    <h2 className="font-semibold">Filter records</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Choose either or both filters, then apply them once.
                    </p>
                </div>
                <Form
                    {...verificationIndex.form()}
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_minmax(14rem,1fr)_auto]"
                >
                    <label className="grid gap-1.5 text-sm font-medium">
                        Account status
                        <select
                            name="account_status"
                            defaultValue={filters.account_status}
                            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">All accounts</option>
                            <option value="verified">Verified</option>
                            <option value="unverified">Unverified</option>
                        </select>
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Request and history
                        <select
                            name="verification_status"
                            defaultValue={filters.verification_status}
                            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">All records</option>
                            <option value="needs_review">Needs review</option>
                            <option value="verified">Auto-verified</option>
                            <option value="approved">Manually approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="unlinked">Unlinked</option>
                            <option value="superseded">Superseded</option>
                        </select>
                    </label>
                    <Button type="submit" className="min-h-11 self-end">
                        Apply filters
                    </Button>
                </Form>
            </Card>

            <Card className="gap-5 p-4 sm:p-6">
                <header className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#D4A017]/15 text-[#80600A]">
                        <ShieldCheck className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <h2 className="text-lg font-semibold">
                            Verification requests
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Review the submitted details against official
                            records before approving or rejecting.
                        </p>
                    </div>
                </header>

                <div className="space-y-3">
                    {verifications.data.map((verification) => (
                        <VerificationCard
                            key={verification.id}
                            verification={verification}
                        />
                    ))}
                    {verifications.data.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
                            <p className="font-medium">
                                No verification records found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Try changing the request and history filter.
                            </p>
                        </div>
                    )}
                </div>
                <Pagination links={verifications.links} />
            </Card>

            <AccountTable accounts={accounts} />
        </div>
    );
}
