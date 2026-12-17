import {
    Link,
    router,
    usePage,
    type InertiaLinkProps,
} from '@inertiajs/react';
import {
    ChartNoAxesColumnIncreasing,
    CircleUserRound,
    House,
    LockKeyhole,
    LogOut,
    ReceiptText,
    type LucideIcon,
} from 'lucide-react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { consumption, dashboard } from '@/routes/consumer';
import { index as consumerBills } from '@/routes/consumer/bills';
import { edit as profile } from '@/routes/profile';
import { logout } from '@/routes';

const items: {
    label: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon: LucideIcon;
    logout?: boolean;
}[] = [
    { label: 'Home', href: dashboard(), icon: House },
    { label: 'Bills', href: consumerBills(), icon: ReceiptText },
    { label: 'Usage', href: consumption(), icon: ChartNoAxesColumnIncreasing },
    { label: 'Account', href: profile(), icon: CircleUserRound },
    { label: 'Log out', href: logout(), icon: LogOut, logout: true },
];

export function ConsumerBottomNav() {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const verificationRequired =
        usePage().component === 'consumer/account-verification';

    return (
        <nav
            aria-label="Consumer navigation"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4A72C]/35 bg-[#10291F]/98 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-white shadow-[0_-8px_24px_rgba(0,0,0,0.18)] backdrop-blur lg:hidden"
        >
            <div className="mx-auto flex max-w-lg items-stretch justify-around">
                {items.map((item) => {
                    const active =
                        !item.logout && isCurrentOrParentUrl(item.href);
                    const Icon = item.icon;
                    const disabled =
                        verificationRequired &&
                        item.label !== 'Account' &&
                        !item.logout;
                    const className = cn(
                        'flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-xs leading-tight font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F2D477]',
                        disabled
                            ? 'cursor-not-allowed text-white/45'
                            : active
                              ? 'text-[#F2D477]'
                              : 'text-white/85 hover:text-white',
                    );

                    return (
                        disabled ? (
                            <span
                                key={item.label}
                                aria-disabled="true"
                                title="Verify your water account to unlock this feature."
                                className={className}
                            >
                                <span className="flex items-center gap-1">
                                    <Icon
                                        className="size-5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <LockKeyhole
                                        className="size-3 shrink-0"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="text-center break-words">
                                    {item.label}
                                </span>
                            </span>
                        ) : (
                            <Link
                                key={item.label}
                                href={item.href}
                                as={item.logout ? 'button' : undefined}
                                onClick={
                                    item.logout
                                        ? () => router.flushAll()
                                        : undefined
                                }
                                aria-current={active ? 'page' : undefined}
                                data-test={
                                    item.logout
                                        ? 'consumer-logout-button'
                                        : undefined
                                }
                                className={className}
                            >
                                <Icon
                                    className="size-5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span className="text-center break-words">
                                    {item.label}
                                </span>
                            </Link>
                        )
                    );
                })}
            </div>
        </nav>
    );
}
