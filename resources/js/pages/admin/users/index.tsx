import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    Archive,
    ArrowDown,
    ArrowUp,
    BadgeCheck,
    CalendarDays,
    Check,
    ChevronRight,
    Clock3,
    Eye,
    KeyRound,
    Mail,
    MoreHorizontal,
    Pencil,
    RotateCcw,
    Search,
    ShieldCheck,
    UserCheck,
    UserPlus,
    UserRound,
    UserRoundX,
    Users,
} from 'lucide-react';
import { useState } from 'react';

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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetUser as resetConsumerUser } from '@/actions/App/Http/Controllers/ConsumerPasswordResetController';
import { cn } from '@/lib/utils';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    account_status: string;
    created_at: string;
    consumer: {
        id: number;
        account_verified_at: string | null;
    } | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type UsersPageProps = {
    users: {
        data: UserRow[];
        links: PaginationLink[];
        total: number;
    };
    roles: string[];
    view: 'active' | 'trash';
    currentUserId: number;
    filters: {
        search: string;
        role: string;
        status: string;
        view: 'active' | 'trash';
        sort: string;
        direction: 'asc' | 'desc';
    };
    counts: {
        total: number;
        active: number;
        inactive: number;
        pending: number;
        trash: number;
    };
};

type Draft = {
    name: string;
    email: string;
    role: string;
    password?: string;
};

type ActionKind =
    | 'create'
    | 'edit'
    | 'activate'
    | 'deactivate'
    | 'trash'
    | 'restore'
    | 'reset-password';

type PendingAction = {
    kind: ActionKind;
    user?: UserRow;
};

const emptyDraft: Draft = { name: '', email: '', role: 'staff', password: '' };

const statusStyles: Record<string, string> = {
    active: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300',
    inactive:
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    suspended:
        'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300',
    pending:
        'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
    trash: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
};

function isPendingVerification(user: UserRow): boolean {
    return user.role === 'consumer' && !user.consumer?.account_verified_at;
}

function getStatusLabel(user: UserRow, trashed: boolean): string {
    if (trashed) return 'In Trash';
    if (isPendingVerification(user)) return 'Pending verification';
    return (
        user.account_status.charAt(0).toUpperCase() +
        user.account_status.slice(1)
    );
}

function getStatusStyle(user: UserRow, trashed: boolean): string {
    if (trashed) return statusStyles.trash;
    if (isPendingVerification(user)) return statusStyles.pending;
    return statusStyles[user.account_status] ?? statusStyles.inactive;
}

function formatRole(role: string): string {
    return role
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not available';

    return new Intl.DateTimeFormat('en-PH', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function initials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? '')
        .join('')
        .toUpperCase();
}

function queryUrl(values: Record<string, string | undefined>): string {
    const params = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
        if (value) params.set(key, value);
    });

    return `/admin/users?${params.toString()}`;
}

function StatCard({
    icon: Icon,
    label,
    value,
    note,
    tone,
}: {
    icon: typeof Users;
    label: string;
    value: number;
    note: string;
    tone: 'forest' | 'green' | 'neutral' | 'gold';
}) {
    const iconStyle = {
        forest: 'bg-[#E8F1EB] text-[#10291F] dark:bg-[#193328] dark:text-[#B9E6C6]',
        green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
        neutral:
            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
        gold: 'bg-[#FFF9E5] text-[#665018] dark:bg-[#453611] dark:text-[#F0CB55]',
    }[tone];

    return (
        <Card className="flex min-h-28 items-center gap-4 rounded-xl border-border p-4 shadow-sm">
            <span
                className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl',
                    iconStyle,
                )}
            >
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">
                    {label}
                </p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
                    {value.toLocaleString('en-PH')}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
            </div>
        </Card>
    );
}

export default function UsersIndex({
    users,
    roles,
    view,
    currentUserId,
    filters,
    counts,
}: UsersPageProps) {
    const page = usePage();
    const temporaryPassword =
        typeof page.props.temporaryPassword === 'string'
            ? page.props.temporaryPassword
            : null;
    const [createOpen, setCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserRow | null>(null);
    const [detailsUser, setDetailsUser] = useState<UserRow | null>(null);
    const [createDraft, setCreateDraft] = useState<Draft>(emptyDraft);
    const [editDraft, setEditDraft] = useState<Draft>({
        name: '',
        email: '',
        role: 'staff',
    });
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(
        null,
    );
    const [confirmationOpen, setConfirmationOpen] = useState(false);
    const [actionError, setActionError] = useState('');
    const [processing, setProcessing] = useState(false);
    const [passwordDismissed, setPasswordDismissed] = useState(false);
    const [passwordCopied, setPasswordCopied] = useState(false);
    const [passwordCopyError, setPasswordCopyError] = useState('');
    const inTrash = view === 'trash';

    const beginAction = (action: PendingAction) => {
        setPendingAction(action);
        setActionError('');
        setFormErrors({});
        setConfirmationOpen(true);
    };

    const beginEdit = (user: UserRow) => {
        setEditingUser(user);
        setEditDraft({ name: user.name, email: user.email, role: user.role });
        setFormErrors({});
    };

    const submitProtectedAction = () => {
        if (!pendingAction) return;

        const { kind, user } = pendingAction;
        let url = '/admin/users';
        let method: 'post' | 'patch' | 'delete' = 'post';
        let data: Record<string, string> = {};

        if (kind === 'create') {
            data = {
                ...createDraft,
                password: createDraft.password ?? '',
            };
        } else if (kind === 'edit' && user) {
            url = `/admin/users/${user.id}`;
            method = 'patch';
            data = {
                name: editDraft.name,
                email: editDraft.email,
                role: editDraft.role,
            };
        } else if ((kind === 'activate' || kind === 'deactivate') && user) {
            url = `/admin/users/${user.id}`;
            method = 'patch';
            data.account_status = kind === 'activate' ? 'active' : 'inactive';
        } else if (kind === 'trash' && user) {
            url = `/admin/users/${user.id}`;
            method = 'delete';
        } else if (kind === 'restore' && user) {
            url = `/admin/users/${user.id}/restore`;
        } else if (kind === 'reset-password' && user) {
            url = resetConsumerUser(user.id).url;
        } else {
            return;
        }

        setProcessing(true);
        setActionError('');
        router.visit(url, {
            method,
            data,
            preserveScroll: true,
            onError: (errors) => {
                const firstError = Object.values(errors)[0];
                if (kind === 'create' || kind === 'edit') {
                    setFormErrors(errors);
                    setConfirmationOpen(false);
                    setPendingAction(null);
                    if (kind === 'create') setCreateOpen(true);
                    if (kind === 'edit' && user) setEditingUser(user);
                    return;
                }

                setActionError(
                    typeof firstError === 'string'
                        ? firstError
                        : 'The action could not be completed. Please try again.',
                );
            },
            onSuccess: () => {
                setConfirmationOpen(false);
                setPendingAction(null);
                setActionError('');
                if (kind === 'create') {
                    setCreateDraft(emptyDraft);
                    setCreateOpen(false);
                }
                if (kind === 'edit') setEditingUser(null);
                if (kind === 'reset-password') {
                    setPasswordDismissed(false);
                    setPasswordCopied(false);
                    setPasswordCopyError('');
                }
            },
            onFinish: () => setProcessing(false),
        });
    };

    const copyTemporaryPassword = async () => {
        if (!temporaryPassword) return;

        try {
            await navigator.clipboard.writeText(temporaryPassword);
            setPasswordCopied(true);
            setPasswordCopyError('');
        } catch {
            setPasswordCopied(false);
            setPasswordCopyError(
                'Clipboard access is unavailable. Select and copy the password above.',
            );
        }
    };

    const setSortUrl = (column: string) =>
        queryUrl({
            view,
            search: filters.search,
            role: filters.role,
            status: filters.status,
            sort: column,
            direction:
                filters.sort === column && filters.direction === 'asc'
                    ? 'desc'
                    : 'asc',
        });

    const isDestructive =
        pendingAction?.kind === 'deactivate' || pendingAction?.kind === 'trash';

    return (
        <>
            <Head title="Users Management" />
            <main className="mx-auto w-full max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Link
                        href="/dashboard"
                        className="transition-colors hover:text-sulop-green-700 dark:hover:text-sulop-green-300"
                    >
                        Dashboard
                    </Link>
                    <ChevronRight className="size-4" aria-hidden="true" />
                    <span className="font-medium text-foreground">
                        Users Management
                    </span>
                </div>

                <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-medium text-sulop-green-800 dark:text-sulop-green-300">
                            <Users className="size-4" aria-hidden="true" />
                            Administration
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Users Management
                        </h1>
                        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                            Manage system access, roles, and account recovery
                            for utility staff and consumers.
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <Link
                            href={queryUrl({
                                view: inTrash ? 'active' : 'trash',
                                search: filters.search,
                                role: filters.role,
                                status: filters.status,
                                sort: filters.sort,
                                direction: filters.direction,
                            })}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                        >
                            {inTrash ? (
                                <UserCheck
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Archive
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                            {inTrash ? 'All users' : `Trash (${counts.trash})`}
                        </Link>
                        {!inTrash && (
                            <Button
                                onClick={() => {
                                    setFormErrors({});
                                    setCreateOpen(true);
                                }}
                            >
                                <UserPlus
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Add new user
                            </Button>
                        )}
                    </div>
                </header>

                <section
                    aria-label="User account summary"
                    className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <StatCard
                        icon={Users}
                        label="Total users"
                        value={counts.total}
                        note="Accounts outside the Trash"
                        tone="forest"
                    />
                    <StatCard
                        icon={UserCheck}
                        label="Active users"
                        value={counts.active}
                        note="Enabled login accounts"
                        tone="green"
                    />
                    <StatCard
                        icon={UserRoundX}
                        label="Inactive users"
                        value={counts.inactive}
                        note="Inactive and suspended accounts"
                        tone="neutral"
                    />
                    <StatCard
                        icon={Clock3}
                        label="Pending accounts"
                        value={counts.pending}
                        note="Awaiting water-account verification"
                        tone="gold"
                    />
                </section>

                {temporaryPassword && !passwordDismissed && (
                    <Dialog
                        open
                        onOpenChange={(open) => {
                            if (!open) setPasswordDismissed(true);
                        }}
                    >
                        <DialogContent className="max-w-md rounded-2xl">
                            <DialogHeader>
                                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#E8F1EB] text-sulop-green-800 dark:bg-[#193328] dark:text-sulop-green-300">
                                    <KeyRound
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </div>
                                <DialogTitle className="text-center">
                                    Temporary password created
                                </DialogTitle>
                                <DialogDescription className="text-center">
                                    Share this password securely. The consumer
                                    must change it at their next login. It
                                    expires after one hour.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                                <code className="min-w-0 flex-1 font-mono text-sm break-all text-foreground">
                                    {temporaryPassword}
                                </code>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    aria-label={
                                        passwordCopied
                                            ? 'Temporary password copied'
                                            : 'Copy temporary password'
                                    }
                                    onClick={copyTemporaryPassword}
                                >
                                    {passwordCopied ? (
                                        <Check className="size-4" />
                                    ) : (
                                        'Copy'
                                    )}
                                </Button>
                            </div>
                            {passwordCopyError && (
                                <p
                                    role="status"
                                    className="text-sm text-destructive"
                                >
                                    {passwordCopyError}
                                </p>
                            )}
                            <DialogFooter>
                                <Button
                                    type="button"
                                    onClick={() => setPasswordDismissed(true)}
                                >
                                    Done
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}

                <section
                    aria-label="Search and filter users"
                    className="rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                    <Form
                        action="/admin/users"
                        method="get"
                        className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_190px_210px_auto] lg:items-end"
                    >
                        <input type="hidden" name="view" value={view} />
                        <input type="hidden" name="sort" value={filters.sort} />
                        <input
                            type="hidden"
                            name="direction"
                            value={filters.direction}
                        />
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="user-search"
                                className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                            >
                                Search users
                            </Label>
                            <div className="relative">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="user-search"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Name or email address"
                                    className="h-10 pl-9"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="user-role-filter"
                                className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                            >
                                Role
                            </Label>
                            <select
                                id="user-role-filter"
                                name="role"
                                defaultValue={filters.role}
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-sulop-gold-400"
                            >
                                <option value="">All roles</option>
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {formatRole(role)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="user-status-filter"
                                className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                            >
                                Account status
                            </Label>
                            <select
                                id="user-status-filter"
                                name="status"
                                defaultValue={filters.status}
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-sulop-gold-400"
                            >
                                <option value="">All statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="suspended">Suspended</option>
                                <option value="pending">
                                    Pending verification
                                </option>
                            </select>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                type="submit"
                                className="h-10 flex-1 lg:flex-none"
                            >
                                <Search className="size-4" aria-hidden="true" />
                                Apply
                            </Button>
                            {(filters.search ||
                                filters.role ||
                                filters.status) && (
                                <Link
                                    href={queryUrl({
                                        view,
                                        sort: filters.sort,
                                        direction: filters.direction,
                                    })}
                                    className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                                >
                                    Clear
                                </Link>
                            )}
                        </div>
                    </Form>
                </section>

                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-1 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div>
                            <h2 className="text-sm font-semibold text-foreground">
                                {inTrash ? 'User Trash' : 'User directory'}
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                {users.total.toLocaleString('en-PH')}{' '}
                                {users.total === 1 ? 'record' : 'records'}
                                {inTrash
                                    ? ' available to restore'
                                    : ' matching your filters'}
                            </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            Sorted by{' '}
                            {formatRole(filters.sort.replaceAll('_', ' '))} ·{' '}
                            {filters.direction === 'asc'
                                ? 'ascending'
                                : 'descending'}
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] border-collapse text-sm">
                            <thead className="bg-[#F4F7F4] text-xs tracking-wide text-[#536158] uppercase dark:bg-[#17261E] dark:text-[#B5C2B9]">
                                <tr>
                                    {[
                                        ['name', 'User'],
                                        ['email', 'Email address'],
                                        ['role', 'Role'],
                                        ['account_status', 'Account status'],
                                        ['created_at', 'Date created'],
                                    ].map(([key, label]) => {
                                        const selected = filters.sort === key;
                                        return (
                                            <th
                                                key={key}
                                                scope="col"
                                                className="px-4 py-3 text-left font-semibold"
                                            >
                                                <Link
                                                    href={setSortUrl(key)}
                                                    className="inline-flex items-center gap-1.5 rounded-sm hover:text-sulop-green-800 focus-visible:ring-2 focus-visible:ring-sulop-gold-400 focus-visible:outline-none dark:hover:text-sulop-green-300"
                                                >
                                                    {label}
                                                    {selected ? (
                                                        filters.direction ===
                                                        'asc' ? (
                                                            <ArrowUp
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <ArrowDown
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        )
                                                    ) : (
                                                        <ArrowDown
                                                            className="size-3.5 text-muted-foreground/60"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </Link>
                                            </th>
                                        );
                                    })}
                                    <th
                                        scope="col"
                                        className="w-16 px-4 py-3 text-right font-semibold"
                                    >
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.data.map((user) => {
                                    const currentUser =
                                        user.id === currentUserId;
                                    return (
                                        <tr
                                            key={user.id}
                                            className="transition-colors hover:bg-[#F8FAF8] dark:hover:bg-[#18271F]"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex min-w-52 items-center gap-3">
                                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E8F1EB] text-xs font-semibold text-[#10291F] dark:bg-[#193328] dark:text-[#B9E6C6]">
                                                        {initials(user.name)}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium text-foreground">
                                                            {user.name}
                                                        </p>
                                                        {currentUser && (
                                                            <p className="text-xs text-muted-foreground">
                                                                Your account
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {user.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground">
                                                    {formatRole(user.role)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
                                                        getStatusStyle(
                                                            user,
                                                            inTrash,
                                                        ),
                                                    )}
                                                >
                                                    <span
                                                        className="size-1.5 rounded-full bg-current"
                                                        aria-hidden="true"
                                                    />
                                                    {getStatusLabel(
                                                        user,
                                                        inTrash,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                                {formatDate(user.created_at)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Actions for ${user.name}`}
                                                            className="size-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        >
                                                            <MoreHorizontal
                                                                className="size-5"
                                                                aria-hidden="true"
                                                            />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        align="end"
                                                        className="w-52"
                                                    >
                                                        <DropdownMenuLabel className="truncate">
                                                            {user.name}
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                setDetailsUser(
                                                                    user,
                                                                )
                                                            }
                                                        >
                                                            <Eye aria-hidden="true" />
                                                            View details
                                                        </DropdownMenuItem>
                                                        {!inTrash && (
                                                            <>
                                                                <DropdownMenuItem
                                                                    onSelect={() =>
                                                                        beginEdit(
                                                                            user,
                                                                        )
                                                                    }
                                                                >
                                                                    <Pencil aria-hidden="true" />
                                                                    Edit user
                                                                </DropdownMenuItem>
                                                                {user.role ===
                                                                    'consumer' && (
                                                                    <DropdownMenuItem
                                                                        onSelect={() =>
                                                                            beginAction(
                                                                                {
                                                                                    kind: 'reset-password',
                                                                                    user,
                                                                                },
                                                                            )
                                                                        }
                                                                    >
                                                                        <KeyRound aria-hidden="true" />
                                                                        Reset
                                                                        password
                                                                    </DropdownMenuItem>
                                                                )}
                                                                {!currentUser && (
                                                                    <>
                                                                        <DropdownMenuItem
                                                                            onSelect={() =>
                                                                                beginAction(
                                                                                    {
                                                                                        kind:
                                                                                            user.account_status ===
                                                                                            'active'
                                                                                                ? 'deactivate'
                                                                                                : 'activate',
                                                                                        user,
                                                                                    },
                                                                                )
                                                                            }
                                                                        >
                                                                            {user.account_status ===
                                                                            'active' ? (
                                                                                <>
                                                                                    <UserRoundX aria-hidden="true" />{' '}
                                                                                    Deactivate
                                                                                    account
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <UserCheck aria-hidden="true" />{' '}
                                                                                    Activate
                                                                                    account
                                                                                </>
                                                                            )}
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            variant="destructive"
                                                                            onSelect={() =>
                                                                                beginAction(
                                                                                    {
                                                                                        kind: 'trash',
                                                                                        user,
                                                                                    },
                                                                                )
                                                                            }
                                                                        >
                                                                            <Archive aria-hidden="true" />
                                                                            Move
                                                                            to
                                                                            Trash
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}
                                                            </>
                                                        )}
                                                        {inTrash && (
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    beginAction(
                                                                        {
                                                                            kind: 'restore',
                                                                            user,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                <RotateCcw aria-hidden="true" />
                                                                Restore account
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {users.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-16 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                                                <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                    <UserRound
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <p className="font-medium text-foreground">
                                                    No users found
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Try changing the search or
                                                    filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <p className="text-xs text-muted-foreground">
                            Showing {users.data.length.toLocaleString('en-PH')}{' '}
                            of {users.total.toLocaleString('en-PH')} users
                        </p>
                        <nav
                            aria-label="User list pages"
                            className="flex flex-wrap gap-1.5"
                        >
                            {users.links.map((link, index) => (
                                <Link
                                    key={`${link.label}-${index}`}
                                    href={link.url ?? '#'}
                                    aria-current={
                                        link.active ? 'page' : undefined
                                    }
                                    aria-disabled={!link.url}
                                    className={cn(
                                        'inline-flex min-h-8 items-center justify-center rounded-md border px-2.5 text-xs font-medium transition-colors',
                                        link.active
                                            ? 'border-sulop-green-800 bg-sulop-green-800 text-white'
                                            : 'border-border bg-card text-foreground hover:bg-muted',
                                        !link.url &&
                                            'pointer-events-none opacity-45',
                                    )}
                                >
                                    {link.label
                                        .replace(/&laquo;/g, '‹')
                                        .replace(/&raquo;/g, '›')}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </section>
            </main>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
                    <DialogHeader>
                        <p className="text-xs font-semibold tracking-[0.16em] text-sulop-green-700 uppercase dark:text-sulop-green-300">
                            Account administration
                        </p>
                        <DialogTitle>Add new user</DialogTitle>
                        <DialogDescription>
                            Create a utility account. Review the details before
                            confirming.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        className="grid gap-4 sm:grid-cols-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            beginAction({ kind: 'create' });
                            setCreateOpen(false);
                        }}
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="create-name">Full name</Label>
                            <Input
                                id="create-name"
                                value={createDraft.name}
                                onChange={(event) =>
                                    setCreateDraft({
                                        ...createDraft,
                                        name: event.target.value,
                                    })
                                }
                                required
                            />
                            {formErrors.name && (
                                <p className="text-xs text-destructive">
                                    {formErrors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-email">Email address</Label>
                            <Input
                                id="create-email"
                                type="email"
                                value={createDraft.email}
                                onChange={(event) =>
                                    setCreateDraft({
                                        ...createDraft,
                                        email: event.target.value,
                                    })
                                }
                                required
                            />
                            {formErrors.email && (
                                <p className="text-xs text-destructive">
                                    {formErrors.email}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-role">Role</Label>
                            <select
                                id="create-role"
                                value={createDraft.role}
                                onChange={(event) =>
                                    setCreateDraft({
                                        ...createDraft,
                                        role: event.target.value,
                                    })
                                }
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                            >
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {formatRole(role)}
                                    </option>
                                ))}
                            </select>
                            {formErrors.role && (
                                <p className="text-xs text-destructive">
                                    {formErrors.role}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-password">
                                Temporary password
                            </Label>
                            <Input
                                id="create-password"
                                type="password"
                                value={createDraft.password}
                                onChange={(event) =>
                                    setCreateDraft({
                                        ...createDraft,
                                        password: event.target.value,
                                    })
                                }
                                required
                            />
                            {formErrors.password && (
                                <p className="text-xs text-destructive">
                                    {formErrors.password}
                                </p>
                            )}
                        </div>
                        <DialogFooter className="sm:col-span-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                <ShieldCheck
                                    className="size-4"
                                    aria-hidden="true"
                                />{' '}
                                Continue to verification
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={editingUser !== null}
                onOpenChange={(open) => {
                    if (!open) setEditingUser(null);
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
                    <DialogHeader>
                        <p className="text-xs font-semibold tracking-[0.16em] text-sulop-green-700 uppercase dark:text-sulop-green-300">
                            Account administration
                        </p>
                        <DialogTitle>Edit user</DialogTitle>
                        <DialogDescription>
                            Update the user profile and role. Review the changes
                            before confirming.
                        </DialogDescription>
                    </DialogHeader>
                    {editingUser && (
                        <form
                            className="grid gap-4 sm:grid-cols-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                const user = editingUser;
                                setEditingUser(null);
                                beginAction({ kind: 'edit', user });
                            }}
                        >
                            <div className="space-y-1.5">
                                <Label htmlFor="edit-name">Full name</Label>
                                <Input
                                    id="edit-name"
                                    value={editDraft.name}
                                    onChange={(event) =>
                                        setEditDraft({
                                            ...editDraft,
                                            name: event.target.value,
                                        })
                                    }
                                    required
                                />
                                {formErrors.name && (
                                    <p className="text-xs text-destructive">
                                        {formErrors.name}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="edit-email">
                                    Email address
                                </Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={editDraft.email}
                                    onChange={(event) =>
                                        setEditDraft({
                                            ...editDraft,
                                            email: event.target.value,
                                        })
                                    }
                                    required
                                />
                                {formErrors.email && (
                                    <p className="text-xs text-destructive">
                                        {formErrors.email}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="edit-role">Role</Label>
                                <select
                                    id="edit-role"
                                    value={editDraft.role}
                                    onChange={(event) =>
                                        setEditDraft({
                                            ...editDraft,
                                            role: event.target.value,
                                        })
                                    }
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                >
                                    {roles.map((role) => (
                                        <option key={role} value={role}>
                                            {formatRole(role)}
                                        </option>
                                    ))}
                                </select>
                                {formErrors.role && (
                                    <p className="text-xs text-destructive">
                                        {formErrors.role}
                                    </p>
                                )}
                            </div>
                            <DialogFooter className="sm:col-span-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingUser(null)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    <ShieldCheck
                                        className="size-4"
                                        aria-hidden="true"
                                    />{' '}
                                    Continue to verification
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={detailsUser !== null}
                onOpenChange={(open) => {
                    if (!open) setDetailsUser(null);
                }}
            >
                <DialogContent className="rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>User details</DialogTitle>
                        <DialogDescription>
                            Account information from the Sulop AquaMap user
                            record.
                        </DialogDescription>
                    </DialogHeader>
                    {detailsUser && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
                                <span className="flex size-12 items-center justify-center rounded-full bg-[#E8F1EB] font-semibold text-[#10291F] dark:bg-[#193328] dark:text-[#B9E6C6]">
                                    {initials(detailsUser.name)}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-foreground">
                                        {detailsUser.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatRole(detailsUser.role)}
                                    </p>
                                </div>
                            </div>
                            <dl className="divide-y divide-border rounded-xl border border-border px-4">
                                <div className="flex items-center gap-3 py-3">
                                    <Mail
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <dt className="w-28 shrink-0 text-sm text-muted-foreground">
                                        Email
                                    </dt>
                                    <dd className="text-sm font-medium break-all text-foreground">
                                        {detailsUser.email}
                                    </dd>
                                </div>
                                <div className="flex items-center gap-3 py-3">
                                    <BadgeCheck
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <dt className="w-28 shrink-0 text-sm text-muted-foreground">
                                        Status
                                    </dt>
                                    <dd>
                                        <span
                                            className={cn(
                                                'rounded-full border px-2.5 py-1 text-xs font-medium',
                                                getStatusStyle(
                                                    detailsUser,
                                                    inTrash,
                                                ),
                                            )}
                                        >
                                            {getStatusLabel(
                                                detailsUser,
                                                inTrash,
                                            )}
                                        </span>
                                    </dd>
                                </div>
                                <div className="flex items-center gap-3 py-3">
                                    <CalendarDays
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <dt className="w-28 shrink-0 text-sm text-muted-foreground">
                                        Created
                                    </dt>
                                    <dd className="text-sm font-medium text-foreground">
                                        {formatDate(detailsUser.created_at)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDetailsUser(null)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={confirmationOpen}
                onOpenChange={(open) => {
                    setConfirmationOpen(open);
                    if (!open) setPendingAction(null);
                }}
            >
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <div
                            className={cn(
                                'mx-auto flex size-11 items-center justify-center rounded-full',
                                isDestructive
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                    : 'bg-[#E8F1EB] text-[#10291F] dark:bg-[#193328] dark:text-[#B9E6C6]',
                            )}
                        >
                            {isDestructive ? (
                                <UserRoundX
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            ) : (
                                <ShieldCheck
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            )}
                        </div>
                        <DialogTitle className="text-center">
                            {pendingAction?.kind === 'create'
                                ? 'Create this user?'
                                : pendingAction?.kind === 'edit'
                                  ? 'Save user changes?'
                                  : pendingAction?.kind === 'trash'
                                ? 'Move user to Trash?'
                                : pendingAction?.kind === 'deactivate'
                                  ? 'Deactivate account?'
                                  : pendingAction?.kind === 'restore'
                                    ? 'Restore user?'
                                    : pendingAction?.kind === 'reset-password'
                                      ? 'Reset consumer password?'
                                      : 'Activate account?'}
                        </DialogTitle>
                        <DialogDescription className="text-center">
                            {pendingAction?.kind === 'create'
                                ? 'The new account will be created with the selected role.'
                                : pendingAction?.kind === 'edit'
                                  ? `Save the profile and role changes for ${pendingAction.user?.name}?`
                                  : pendingAction?.kind === 'trash'
                                ? `${pendingAction.user?.name} will lose access. The record and history can be restored later.`
                                : pendingAction?.kind === 'deactivate'
                                  ? `${pendingAction.user?.name} will no longer be able to sign in until reactivated.`
                                  : pendingAction?.kind === 'restore'
                                    ? `${pendingAction.user?.name} will return as an inactive account.`
                                    : pendingAction?.kind === 'reset-password'
                                      ? `A temporary password will be generated for ${pendingAction.user?.name}. It expires in one hour, and they must change it at next login.`
                                      : `${pendingAction?.user?.name} will be able to sign in again.`}
                        </DialogDescription>
                    </DialogHeader>
                    {actionError && (
                        <p role="alert" className="text-center text-sm text-destructive">
                            {actionError}
                        </p>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => {
                                setConfirmationOpen(false);
                                setPendingAction(null);
                                setActionError('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant={isDestructive ? 'destructive' : 'default'}
                            loading={processing}
                            disabled={processing}
                            onClick={submitProtectedAction}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
