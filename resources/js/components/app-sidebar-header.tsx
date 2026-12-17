import { Breadcrumbs } from '@/components/breadcrumbs';
import { usePage, Link } from '@inertiajs/react';
import { Bell, ChevronDown, ChevronRight } from 'lucide-react';
import { UserMenuContent } from '@/components/user-menu-content';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { dashboard } from '@/routes';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const page = usePage();
    const { auth, notificationsUnreadCount } = usePage().props as unknown as {
        auth: { user: { name: string; email: string; role?: string } };
        notificationsUnreadCount: number;
    };
    const role = auth.user.role as string | undefined;
    const notificationHref = role === 'consumer' ? '/consumer/notifications' : '/notifications';
    const componentSegments = String(page.component ?? '').split('/');
    const lastSegment = componentSegments.at(-1) ?? 'dashboard';
    const titleSegment = ['index', 'show', 'staff', 'consumer'].includes(lastSegment)
        ? componentSegments.at(-2)
        : lastSegment;
    const pageTitle = (titleSegment ?? 'dashboard')
        ?.replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase()) ?? 'Sulop AquaMap';
    const visibleBreadcrumbs = breadcrumbs.length > 0
        ? breadcrumbs
        : pageTitle === 'Dashboard'
            ? [{ title: 'Dashboard', href: dashboard() }]
            : [
                { title: 'Dashboard', href: dashboard() },
                { title: pageTitle, href: page.url },
            ];
    const initials = auth.user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase() || 'U';
    const roleLabel = role?.replace(/_/g, ' ') ?? 'Staff';

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-[#DEE7E0] bg-white/95 px-4 text-[#1B3025] shadow-sm backdrop-blur transition-colors dark:border-white/10 dark:bg-[#10291F] dark:text-[#F4F7F4] sm:px-6">
            <SidebarTrigger
                aria-label="Toggle navigation"
                className="text-[#1B3025] hover:bg-[#E8F1EB] hover:text-[#10291F] dark:text-white dark:hover:bg-[#193328]"
            />
            <div className="min-w-0">
                <div className="hidden sm:block">
                    <Breadcrumbs breadcrumbs={visibleBreadcrumbs} />
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold sm:hidden">
                    <span className="max-w-40 truncate">{pageTitle}</span>
                    <ChevronRight className="size-4 text-sulop-muted dark:text-[#A5B0A8]" aria-hidden="true" />
                </div>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
                <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    aria-label="Notifications"
                    className="relative text-[#53665A] hover:bg-[#E8F1EB] hover:text-[#10291F] dark:text-[#DCE5DE] dark:hover:bg-[#193328] dark:hover:text-white"
                >
                    <Link href={notificationHref} aria-label="Notifications">
                        <Bell className="size-5" aria-hidden="true" />
                        {notificationsUnreadCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#B83232] text-[10px] font-bold text-white ring-2 ring-white dark:ring-[#10291F]">
                                {notificationsUnreadCount > 99 ? '99+' : notificationsUnreadCount}
                            </span>
                        )}
                    </Link>
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="h-10 gap-2 px-2 text-[#1B3025] hover:bg-[#E8F1EB] hover:text-[#10291F] dark:text-[#F4F7F4] dark:hover:bg-[#193328] dark:hover:text-white"
                        >
                            <Avatar className="size-8 border border-[#D4A72C]/50">
                                <AvatarFallback className="bg-[#E8F1EB] text-xs font-semibold text-[#10291F] dark:bg-[#193328] dark:text-white">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <span className="hidden max-w-36 text-left sm:grid">
                                <span className="truncate text-sm font-semibold">{auth.user.name}</span>
                                <span className="truncate text-[11px] capitalize text-sulop-muted dark:text-[#A5B0A8]">{roleLabel}</span>
                            </span>
                            <ChevronDown className="hidden size-4 sm:block" aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <UserMenuContent user={auth.user as never} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
