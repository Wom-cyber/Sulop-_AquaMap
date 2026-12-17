import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    ChartNoAxesColumnIncreasing,
    CircleUserRound,
    FileCheck2,
    House,
    LockKeyhole,
    LogOut,
    Megaphone,
    ReceiptText,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import BrandLogos from '@/components/brand-logos';
import { ConsumerBottomNav } from '@/components/consumer-bottom-nav';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import {
    announcements,
    confirmations,
    consumption,
    dashboard,
    notifications,
    serviceRequests,
} from '@/routes/consumer';
import { index as consumerBills } from '@/routes/consumer/bills';
import { edit as profile } from '@/routes/profile';
import { logout } from '@/routes';

const navigationGroups: {
    label: string;
    items: {
        label: string;
        href: ReturnType<typeof dashboard>;
        icon: LucideIcon;
    }[];
}[] = [
    {
        label: 'My Water Account',
        items: [
            { label: 'Dashboard', href: dashboard(), icon: House },
            { label: 'My Bills', href: consumerBills(), icon: ReceiptText },
            {
                label: 'Water Consumption',
                href: consumption(),
                icon: ChartNoAxesColumnIncreasing,
            },
            {
                label: 'Payment Confirmations',
                href: confirmations(),
                icon: FileCheck2,
            },
        ],
    },
    {
        label: 'Support & Updates',
        items: [
            {
                label: 'Service Requests',
                href: serviceRequests(),
                icon: Wrench,
            },
            { label: 'Announcements', href: announcements(), icon: Megaphone },
            { label: 'Notifications', href: notifications(), icon: Bell },
        ],
    },
    {
        label: 'Account Settings',
        items: [
            { label: 'My Profile', href: profile(), icon: CircleUserRound },
        ],
    },
];

function ConsumerSidebar() {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const verificationRequired =
        usePage().component === 'consumer/account-verification';
    const handleLogout = () => router.flushAll();

    return (
        <aside className="sticky top-16 hidden h-[calc(100svh-4rem)] w-60 shrink-0 flex-col border-r border-[#D4A72C]/25 bg-[#10291F] text-white lg:flex">
            <nav
                aria-label="Consumer portal"
                className="flex-1 space-y-6 overflow-y-auto px-3 py-6"
            >
                {navigationGroups.map((group) => (
                    <section
                        key={group.label}
                        aria-labelledby={`consumer-nav-${group.label.replaceAll(' ', '-').toLowerCase()}`}
                    >
                        <h2
                            id={`consumer-nav-${group.label.replaceAll(' ', '-').toLowerCase()}`}
                            className="mb-2 px-3 text-xs font-bold tracking-[0.12em] text-[#F2D477] uppercase"
                        >
                            {group.label}
                        </h2>
                        <ul className="space-y-1">
                            {group.items.map((item) => {
                                const active = isCurrentOrParentUrl(item.href);
                                const Icon = item.icon;
                                const disabled =
                                    verificationRequired &&
                                    item.label !== 'My Profile';

                                return (
                                    <li key={item.label}>
                                        {disabled ? (
                                            <span
                                                aria-disabled="true"
                                                title="Verify your water account to unlock this feature."
                                                className="flex min-h-11 cursor-not-allowed items-center gap-3 rounded-lg border-l-4 border-transparent px-3 py-2.5 text-sm leading-5 font-medium text-white/45"
                                            >
                                                <Icon
                                                    className="size-5 shrink-0 text-white/45"
                                                    aria-hidden="true"
                                                />
                                                <span className="min-w-0 flex-1 break-words">
                                                    {item.label}
                                                </span>
                                                <LockKeyhole
                                                    className="size-4 shrink-0"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                aria-current={
                                                    active ? 'page' : undefined
                                                }
                                                className={cn(
                                                    'flex min-h-11 items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-sm leading-5 font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D477]',
                                                    active
                                                        ? 'border-[#D4A72C] bg-white/10 text-white'
                                                        : 'border-transparent text-white/85 hover:bg-white/10 hover:text-white',
                                                )}
                                            >
                                                <Icon
                                                    className="size-5 shrink-0 text-[#F2D477]"
                                                    aria-hidden="true"
                                                />
                                                <span className="min-w-0 break-words">
                                                    {item.label}
                                                </span>
                                            </Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </nav>
            <div className="space-y-3 border-t border-white/10 px-3 py-4">
                <p className="px-2 text-sm leading-5 text-white/75">
                    {verificationRequired
                        ? 'Verify your water account to unlock bills, payments, and consumer services.'
                        : 'Need assistance? Submit a service request and the water office can follow up.'}
                </p>
                <Link
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="consumer-logout-button"
                    className="flex min-h-11 w-full items-center gap-3 rounded-lg border border-white/15 px-3 py-2.5 text-left text-sm font-semibold text-white/90 transition-colors hover:border-[#D4A72C]/60 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2D477]"
                >
                    <LogOut
                        className="size-5 shrink-0 text-[#F2D477]"
                        aria-hidden="true"
                    />
                    <span>Log out</span>
                </Link>
            </div>
        </aside>
    );
}

export function ConsumerLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-svh bg-[#F4F7F4] pb-20 text-[#1B3025] lg:pb-0 dark:bg-[#0B1B14] dark:text-[#F4F7F4]">
            <header className="sticky top-0 z-30 h-16 border-b border-[#D4A72C]/35 bg-[#10291F] text-white shadow-sm">
                <div className="flex h-full w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
                    <BrandLogos logoClassName="size-9" />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold tracking-wide sm:text-base">
                            Sulop <span className="text-[#87D39A]">Aqua</span>
                            <span className="text-[#D4A72C]">Map</span>
                        </p>
                        <p className="truncate text-[11px] leading-4 text-white/80 sm:text-xs">
                            Municipal Water System · Consumer Portal
                        </p>
                    </div>
                </div>
            </header>
            <div className="flex min-h-[calc(100svh-4rem)] w-full">
                <ConsumerSidebar />
                <main id="consumer-main" className="min-w-0 flex-1">
                    <div className="w-full">{children}</div>
                </main>
            </div>
            <ConsumerBottomNav />
        </div>
    );
}
