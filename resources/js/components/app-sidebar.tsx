import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Users, Tags, Droplets, CalendarDays, MapPin, Settings, ScrollText, House, Gauge, ReceiptText, Ruler } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props as { auth: { user: { role?: string } } };
    const waterOperationsItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Consumers', href: '/consumers', icon: Users },
            { title: 'Households', href: '/households', icon: House },
            { title: 'Bulk Import', href: '/imports/households', icon: Gauge },
            { title: 'Meter Readings', href: '/meter-readings', icon: Ruler },
            { title: 'Billing', href: '/billing', icon: ReceiptText },
        ]
        : [];
    const superAdminItems: NavItem[] = auth.user?.role === 'super_admin'
        ? [
            { title: 'Users & Roles', href: '/admin/users', icon: Users },
            { title: 'Classifications', href: '/admin/classifications', icon: Tags },
            { title: 'Water Rates', href: '/admin/water-rates', icon: Droplets },
            { title: 'Billing Periods', href: '/admin/billing-periods', icon: CalendarDays },
            { title: 'Reference Data', href: '/admin/reference-data', icon: MapPin },
            { title: 'Security & Status', href: '/admin/settings', icon: Settings },
            { title: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
        ]
        : [];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-sulop-gold-400/30 bg-sulop-red-500 text-white"
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={[...mainNavItems, ...waterOperationsItems, ...superAdminItems]} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
