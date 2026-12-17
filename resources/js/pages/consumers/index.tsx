import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { Archive, Building2, Check, Copy, Filter, RotateCcw, Search, Trash2, UserCheck, UserRoundPlus, UserX, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import {
    destroy as trashConsumer,
    forceDelete as permanentlyDeleteConsumer,
    index as consumersIndex,
    restore as restoreConsumer,
    store as createConsumer,
    update as updateConsumer,
} from '@/actions/App/Http/Controllers/ConsumerController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { PageHeader } from '@/components/page-header';
import { ResponsiveTable } from '@/components/responsive-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type Consumer = {
    id: number;
    account_number: string;
    first_name: string;
    last_name: string;
    account_status: string;
    households_count: number;
    service_requests_count: number;
    classification?: { name: string };
};

type PageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type ConsumersPageProps = {
    consumers: {
        data: Consumer[];
        from: number | null;
        to: number | null;
        total: number;
        links: PageLink[];
    };
    filters: {
        search?: string;
        classification?: string;
        barangay?: string;
        purok?: string;
        account_status?: string;
        view?: 'active' | 'trash';
    };
    view: 'active' | 'trash';
    canPermanentlyDelete: boolean;
    classifications: { id: number; name: string }[];
    barangays: { id: number; name: string; puroks: { id: number; name: string }[] }[];
    barangaySummaries: {
        id: number;
        name: string;
        code: string;
        consumer_count: number;
        household_count: number;
    }[];
};

const accountStatusStyles: Record<string, string> = {
    active: 'bg-[#E8F1EB] text-[#11683A] ring-[#B5DDBF] dark:bg-[#193328] dark:text-[#B5DDBF] dark:ring-[#11683A]',
    inactive: 'bg-[#EEF1EE] text-[#536158] ring-[#D5DFD7] dark:bg-[#26342B] dark:text-[#D1DDD4] dark:ring-[#536158]',
    pending: 'bg-[#FFF5D6] text-[#69500D] ring-[#E9D48B] dark:bg-[#3B3014] dark:text-[#F0CB55] dark:ring-[#8C680E]',
    suspended: 'bg-[#FBE9E8] text-[#922A2A] ring-[#E7B8B5] dark:bg-[#4A201F] dark:text-[#F1A7A2] dark:ring-[#842424]',
};

function AccountStatusBadge({ status }: { status: string }) {
    const normalizedStatus = status.toLowerCase();
    const label = normalizedStatus.replace(/_/g, ' ').toUpperCase();

    return (
        <span
            aria-label={`Account status: ${label}`}
            className={cn(
                'inline-flex min-h-7 items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide ring-1 ring-inset',
                accountStatusStyles[normalizedStatus] ??
                    'bg-[#EEF1EE] text-[#536158] ring-[#D5DFD7] dark:bg-[#26342B] dark:text-[#D1DDD4] dark:ring-[#536158]',
            )}
        >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {label}
        </span>
    );
}

function formatPaginationLabel(label: string) {
    return label.replace(/&laquo;/g, '‹').replace(/&raquo;/g, '›');
}

export default function ConsumersIndex({
    consumers,
    filters,
    classifications,
    barangays,
    barangaySummaries,
    view,
    canPermanentlyDelete,
}: ConsumersPageProps) {
    const page = usePage();
    const temporaryPassword =
        typeof page.props.temporaryPassword === 'string'
            ? page.props.temporaryPassword
            : null;
    const [temporaryPasswordDismissed, setTemporaryPasswordDismissed] = useState(false);
    const [temporaryPasswordCopied, setTemporaryPasswordCopied] = useState(false);
    const [copyError, setCopyError] = useState<string | null>(null);
    const [pendingAction, setPendingAction] = useState<{
        type: 'trash' | 'permanent-delete';
        consumer: Consumer;
    } | null>(null);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const fieldClassName =
        'h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground shadow-sm transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10';

    const copyTemporaryPassword = async () => {
        if (!temporaryPassword) {
            return;
        }

        try {
            await navigator.clipboard.writeText(temporaryPassword);
            setTemporaryPasswordCopied(true);
            setCopyError(null);
        } catch {
            setTemporaryPasswordCopied(false);
            setCopyError('Clipboard access is unavailable. Select and copy the password above.');
        }
    };

    const changeAccountStatus = (consumer: Consumer) => {
        const account_status = consumer.account_status === 'active' ? 'inactive' : 'active';
        setProcessingId(consumer.id);
        router.patch(
            updateConsumer.url(consumer.id),
            { account_status },
            { preserveScroll: true, onFinish: () => setProcessingId(null) },
        );
    };

    const restoreTrashedConsumer = (consumer: Consumer) => {
        setProcessingId(consumer.id);
        router.post(
            restoreConsumer.url(consumer.id),
            {},
            { preserveScroll: true, onFinish: () => setProcessingId(null) },
        );
    };

    const confirmPendingAction = () => {
        if (!pendingAction) {
            return;
        }

        const { consumer, type } = pendingAction;
        setProcessingId(consumer.id);
        const onFinish = () => {
            setProcessingId(null);
            setPendingAction(null);
        };

        if (type === 'trash') {
            router.delete(trashConsumer.url(consumer.id), { preserveScroll: true, onFinish });
            return;
        }

        router.delete(permanentlyDeleteConsumer.url(consumer.id), { preserveScroll: true, onFinish });
    };

    return (
        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            <Head title="Consumers" />
            <PageHeader
                title="Consumers"
                description={view === 'trash'
                    ? 'Restore accounts or review records that are eligible for permanent deletion.'
                    : 'Create accounts and quickly find any consumer.'}
            />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-sm" aria-label="Consumer list view">
                    <Link
                        href={consumersIndex.url({ query: { view: 'active' } })}
                        aria-current={view === 'active' ? 'page' : undefined}
                        className={cn(
                            'inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
                            view === 'active'
                                ? 'bg-sulop-forest text-white'
                                : 'text-foreground hover:bg-sulop-light-green dark:hover:bg-sulop-secondary',
                        )}
                    >
                        <UserCheck aria-hidden="true" className="size-4" />
                        Active consumers
                    </Link>
                    <Link
                        href={consumersIndex.url({ query: { view: 'trash' } })}
                        aria-current={view === 'trash' ? 'page' : undefined}
                        className={cn(
                            'inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
                            view === 'trash'
                                ? 'bg-sulop-forest text-white'
                                : 'text-foreground hover:bg-sulop-light-green dark:hover:bg-sulop-secondary',
                        )}
                    >
                        <Archive aria-hidden="true" className="size-4" />
                        Trash
                    </Link>
                </div>
                {view === 'trash' && (
                    <p className="text-sm text-muted-foreground">
                        Household and billing history is retained when an account is trashed.
                    </p>
                )}
            </div>

            {view === 'active' && (
                <section className="mb-6" aria-labelledby="barangay-overview-heading">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                            <h2 id="barangay-overview-heading" className="text-base font-semibold">
                                Barangay overview
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Select a barangay to filter the consumer directory.
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                        <Link
                            href={consumersIndex.url({ query: { view: 'active' } })}
                            aria-current={!filters.barangay ? 'true' : undefined}
                            className={cn(
                                'rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-sulop-gold-500',
                                !filters.barangay && 'border-sulop-gold-500 ring-2 ring-sulop-gold-100',
                            )}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="font-semibold">All barangays</p>
                                    <p className="mt-1 text-xs text-muted-foreground">All consumer locations</p>
                                </div>
                                <Building2 className="size-5 text-sulop-gold-700" aria-hidden="true" />
                            </div>
                            <p className="mt-4 text-2xl font-bold">
                                {barangaySummaries.reduce((total, item) => total + item.consumer_count, 0)}
                            </p>
                            <p className="text-xs text-muted-foreground">registered consumers</p>
                        </Link>

                        {barangaySummaries.map((barangay) => (
                            <Link
                                key={barangay.id}
                                href={consumersIndex.url({
                                    query: { view: 'active', barangay: String(barangay.id) },
                                })}
                                aria-current={Number(filters.barangay) === barangay.id ? 'true' : undefined}
                                className={cn(
                                    'rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-sulop-gold-500',
                                    Number(filters.barangay) === barangay.id &&
                                        'border-sulop-gold-500 ring-2 ring-sulop-gold-100',
                                )}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{barangay.name}</p>
                                        <p className="mt-1 text-xs text-muted-foreground">{barangay.code}</p>
                                    </div>
                                    <UsersRound className="size-5 shrink-0 text-sulop-green-700" aria-hidden="true" />
                                </div>
                                <div className="mt-4 grid grid-cols-2 gap-2">
                                    <div>
                                        <p className="text-xl font-bold">{barangay.consumer_count}</p>
                                        <p className="text-xs text-muted-foreground">Consumers</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold">{barangay.household_count}</p>
                                        <p className="text-xs text-muted-foreground">Households</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {view === 'active' && (
            <Form
                {...createConsumer.form()}
                className="rounded-2xl border border-border border-t-4 border-t-sulop-gold-500 bg-card p-5 text-card-foreground shadow-sm sm:p-6"
                resetOnSuccess
            >
                {({ errors, processing, recentlySuccessful }) => (
                    <>
                        <div className="mb-5 flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight">
                                    Create a consumer account
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Consumer accounts are created by utility staff.
                                </p>
                            </div>
                            <span className="inline-flex w-fit items-center rounded-full bg-sulop-light-green px-3 py-1 text-xs font-semibold text-sulop-forest dark:bg-sulop-secondary dark:text-white">
                                Staff-managed
                            </span>
                        </div>

                        <div className="grid gap-x-4 gap-y-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="consumer-name">Display name</Label>
                                <Input
                                    id="consumer-name"
                                    name="name"
                                    autoComplete="name"
                                    placeholder="Consumer display name"
                                    required
                                    aria-invalid={Boolean(errors.name)}
                                />
                                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="consumer-email">Email</Label>
                                <Input
                                    id="consumer-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="name@example.com"
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                />
                                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="consumer-phone">Phone</Label>
                                <Input
                                    id="consumer-phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    placeholder="09xx xxx xxxx"
                                    aria-invalid={Boolean(errors.phone)}
                                />
                                {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="consumer-first-name">First name</Label>
                                <Input
                                    id="consumer-first-name"
                                    name="first_name"
                                    autoComplete="given-name"
                                    placeholder="First name"
                                    required
                                    aria-invalid={Boolean(errors.first_name)}
                                />
                                {errors.first_name && <p className="text-sm text-destructive">{errors.first_name}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="consumer-middle-name">Middle name</Label>
                                <Input
                                    id="consumer-middle-name"
                                    name="middle_name"
                                    autoComplete="additional-name"
                                    placeholder="Middle name (optional)"
                                    aria-invalid={Boolean(errors.middle_name)}
                                />
                                {errors.middle_name && <p className="text-sm text-destructive">{errors.middle_name}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="consumer-last-name">Last name</Label>
                                <Input
                                    id="consumer-last-name"
                                    name="last_name"
                                    autoComplete="family-name"
                                    placeholder="Last name"
                                    required
                                    aria-invalid={Boolean(errors.last_name)}
                                />
                                {errors.last_name && <p className="text-sm text-destructive">{errors.last_name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="consumer-classification">Classification</Label>
                                <select
                                    id="consumer-classification"
                                    name="classification_id"
                                    className={fieldClassName}
                                    defaultValue=""
                                    required
                                    aria-invalid={Boolean(errors.classification_id)}
                                >
                                    <option value="" disabled>Select classification</option>
                                    {classifications.map((item) => (
                                        <option key={item.id} value={item.id}>{item.name}</option>
                                    ))}
                                </select>
                                {errors.classification_id && <p className="text-sm text-destructive">{errors.classification_id}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="consumer-account-status">Account status</Label>
                                <select
                                    id="consumer-account-status"
                                    name="account_status"
                                    className={fieldClassName}
                                    defaultValue="active"
                                    required
                                    aria-invalid={Boolean(errors.account_status)}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="suspended">Suspended</option>
                                </select>
                                {errors.account_status && <p className="text-sm text-destructive">{errors.account_status}</p>}
                            </div>
                            <div className="flex items-end">
                                <Button
                                    type="submit"
                                    loading={processing}
                                    disabled={processing}
                                    className="w-full shadow-sm md:w-auto"
                                >
                                    <UserRoundPlus aria-hidden="true" />
                                    Create consumer
                                </Button>
                            </div>
                        </div>

                        {temporaryPassword && !temporaryPasswordDismissed && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mt-4 rounded-xl border border-[#D4A72C]/60 bg-[#FFF9E5] p-4 text-[#10291F] dark:bg-[#3B3014] dark:text-[#F4F7F4]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold">Temporary consumer password</p>
                                        <p className="mt-1 text-sm text-[#526258] dark:text-[#DCE5DE]">
                                            Share this privately. The consumer must choose a new password after their first sign-in.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Hide temporary password"
                                        className="min-h-9 shrink-0"
                                        onClick={() => setTemporaryPasswordDismissed(true)}
                                    >
                                        <X aria-hidden="true" />
                                    </Button>
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <code className="min-w-0 flex-1 select-all break-all rounded-lg border border-[#D4A72C]/30 bg-white px-3 py-2 font-mono text-sm text-[#10291F] dark:bg-[#202B25] dark:text-[#F4F7F4]">
                                        {temporaryPassword}
                                    </code>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={copyTemporaryPassword}
                                    >
                                        {temporaryPasswordCopied
                                            ? <Check aria-hidden="true" />
                                            : <Copy aria-hidden="true" />}
                                        {temporaryPasswordCopied ? 'Copied' : 'Copy password'}
                                    </Button>
                                </div>
                                {copyError && (
                                    <p role="alert" className="mt-2 text-sm text-[#842424] dark:text-[#FF8B84]">
                                        {copyError}
                                    </p>
                                )}
                            </div>
                        )}

                        {recentlySuccessful && !temporaryPassword && (
                            <p
                                role="status"
                                className="mt-4 rounded-lg border border-[#B5DDBF] bg-sulop-green-50 px-4 py-3 text-sm font-medium text-sulop-green-800 dark:border-[#116B3A] dark:bg-[#193328] dark:text-[#B5DDBF]"
                            >
                                Consumer account created successfully.
                            </p>
                        )}
                    </>
                )}
            </Form>
            )}

            <Form
                {...consumersIndex.form()}
                className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
            >
                <input type="hidden" name="view" value={view} />
                <div className="relative">
                    <Label htmlFor="consumer-search" className="sr-only">
                        Search by account or name
                    </Label>
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sulop-muted"
                        aria-hidden="true"
                    />
                    <Input
                        id="consumer-search"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Account or name"
                        aria-label="Search by account or name"
                        className="pl-9"
                    />
                </div>
                <div>
                    <Label htmlFor="filter-classification" className="sr-only">Classification</Label>
                    <select
                        id="filter-classification"
                        name="classification"
                        defaultValue={filters.classification ?? ''}
                        aria-label="Filter by classification"
                        className={fieldClassName}
                    >
                        <option value="">All classifications</option>
                        {classifications.map((item) => (
                            <option key={item.id} value={item.id}>{item.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <Label htmlFor="filter-barangay" className="sr-only">Barangay</Label>
                    <select
                        id="filter-barangay"
                        name="barangay"
                        defaultValue={filters.barangay ?? ''}
                        aria-label="Filter by barangay"
                        className={fieldClassName}
                    >
                        <option value="">All barangays</option>
                        {barangays.map((barangay) => (
                            <option key={barangay.id} value={barangay.id}>{barangay.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <Label htmlFor="filter-purok" className="sr-only">Purok</Label>
                    <select
                        id="filter-purok"
                        name="purok"
                        defaultValue={filters.purok ?? ''}
                        aria-label="Filter by purok"
                        className={fieldClassName}
                    >
                        <option value="">All puroks</option>
                        {barangays.flatMap((barangay) => barangay.puroks).map((purok) => (
                            <option key={purok.id} value={purok.id}>{purok.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <Label htmlFor="filter-status" className="sr-only">Account status</Label>
                    <select
                        id="filter-status"
                        name="account_status"
                        defaultValue={filters.account_status ?? ''}
                        aria-label="Filter by account status"
                        className={fieldClassName}
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                    </select>
                </div>
                <div className="flex gap-2 sm:col-span-2 lg:col-span-1 2xl:col-span-1">
                    <Button type="submit" className="flex-1">
                        <Filter aria-hidden="true" />
                        Filter
                    </Button>
                    <Button asChild variant="outline" className="px-3">
                        <Link href={consumersIndex.url({ query: { view } })}>Reset</Link>
                    </Button>
                </div>
            </Form>

            <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold">
                            {view === 'trash' ? 'Trash' : 'Consumer directory'}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {view === 'trash'
                                ? 'Trashed accounts can be restored. Permanent deletion is blocked when history exists.'
                                : 'Search and filter utility consumer records.'}
                        </p>
                    </div>
                    <span className="inline-flex w-fit items-center rounded-full bg-sulop-light-green px-3 py-1 text-xs font-semibold text-sulop-forest dark:bg-sulop-secondary dark:text-white">
                        {consumers.total.toLocaleString()} {view === 'trash' ? 'trashed' : 'total'}
                    </span>
                </div>

                <div className="p-3 sm:p-4">
                    <ResponsiveTable
                        rows={consumers.data}
                        columns={[
                            { key: 'account_number', label: 'Account', sortable: true },
                            {
                                key: 'first_name',
                                label: 'Name',
                                sortable: true,
                                render: (row) => `${row.first_name} ${row.last_name}`,
                            },
                            {
                                key: 'classification',
                                label: 'Classification',
                                render: (row) => row.classification?.name ?? '-',
                            },
                            {
                                key: 'account_status',
                                label: 'Status',
                                sortable: true,
                                render: (row) => <AccountStatusBadge status={row.account_status} />,
                            },
                            {
                                key: 'actions',
                                label: 'Actions',
                                render: (row) => (
                                    <div className="flex items-center gap-1">
                                        {view === 'active' ? (
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-9"
                                                    disabled={processingId === row.id}
                                                    aria-label={`${row.account_status === 'active' ? 'Deactivate' : 'Activate'} ${row.first_name} ${row.last_name}`}
                                                    title={row.account_status === 'active' ? 'Deactivate account' : 'Activate account'}
                                                    onClick={() => changeAccountStatus(row)}
                                                >
                                                    {row.account_status === 'active'
                                                        ? <UserX aria-hidden="true" />
                                                        : <UserCheck aria-hidden="true" />}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    disabled={processingId === row.id}
                                                    aria-label={`Move ${row.first_name} ${row.last_name} to Trash`}
                                                    title="Move to Trash"
                                                    onClick={() => setPendingAction({ type: 'trash', consumer: row })}
                                                >
                                                    <Trash2 aria-hidden="true" />
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-9"
                                                    disabled={processingId === row.id}
                                                    aria-label={`Restore ${row.first_name} ${row.last_name}`}
                                                    title="Restore consumer"
                                                    onClick={() => restoreTrashedConsumer(row)}
                                                >
                                                    <RotateCcw aria-hidden="true" />
                                                </Button>
                                                {canPermanentlyDelete && row.households_count === 0 && row.service_requests_count === 0 && (
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="icon"
                                                        className="size-9"
                                                        disabled={processingId === row.id}
                                                        aria-label={`Permanently delete ${row.first_name} ${row.last_name}`}
                                                        title="Delete permanently"
                                                        onClick={() => setPendingAction({ type: 'permanent-delete', consumer: row })}
                                                    >
                                                        <Trash2 aria-hidden="true" />
                                                    </Button>
                                                )}
                                                {canPermanentlyDelete && (row.households_count > 0 || row.service_requests_count > 0) && (
                                                    <span className="text-xs text-muted-foreground">
                                                        Permanent deletion blocked: linked history exists.
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                    />

                    <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing {consumers.from ?? 0}–{consumers.to ?? 0} of {consumers.total.toLocaleString()} consumers
                        </p>
                        <nav
                            aria-label="Consumer list pages"
                            className="flex flex-wrap items-center gap-1"
                        >
                            {consumers.links.map((link, index) => {
                                const label = formatPaginationLabel(link.label);
                                const className = cn(
                                    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sulop-gold-500',
                                    link.active
                                        ? 'border-sulop-forest bg-sulop-forest text-white'
                                        : 'border-border bg-card text-foreground hover:bg-sulop-light-green dark:hover:bg-sulop-secondary',
                                );

                                return link.url ? (
                                    <Link
                                        key={`${link.label}-${index}`}
                                        href={link.url}
                                        preserveScroll
                                        aria-current={link.active ? 'page' : undefined}
                                        className={className}
                                    >
                                        {label}
                                    </Link>
                                ) : (
                                    <span
                                        key={`${link.label}-${index}`}
                                        aria-disabled="true"
                                        className={cn(className, 'cursor-not-allowed opacity-50')}
                                    >
                                        {label}
                                    </span>
                                );
                            })}
                        </nav>
                    </div>
                </div>
            </section>

            <ConfirmDialog
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open && processingId === null) {
                        setPendingAction(null);
                    }
                }}
                title={pendingAction?.type === 'permanent-delete'
                    ? 'Permanently delete this consumer?'
                    : 'Move this consumer to Trash?'}
                description={pendingAction?.type === 'permanent-delete'
                    ? 'This cannot be undone. This action is only available when no household or service request history is linked.'
                    : 'The consumer will no longer be able to sign in. Their active households will also be moved to Trash, while billing and service history is retained.'}
                confirmLabel={pendingAction?.type === 'permanent-delete' ? 'Delete permanently' : 'Move to Trash'}
                destructive
                loading={pendingAction !== null && processingId === pendingAction.consumer.id}
                onConfirm={confirmPendingAction}
            />
        </div>
    );
}
