import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Users, Tags, Droplets, CalendarDays, MapPin, Settings, ScrollText, House, Gauge, ReceiptText, Ruler, ChartNoAxesColumnIncreasing, Import, Map, TriangleAlert, Wrench, Megaphone, Bell, ShieldAlert, FileChartColumn, BadgeCheck } from 'lucide-react';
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
import { index as waterAccountVerifications } from '@/routes/admin/water-account-verifications';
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
    const consumerItems: NavItem[] = auth.user?.role === 'consumer'
        ? [
            { title: 'My Dashboard', href: '/consumer/dashboard', icon: LayoutGrid },
            { title: 'My Bills', href: '/consumer/bills', icon: ReceiptText },
            { title: 'Consumption', href: '/consumer/consumption', icon: ChartNoAxesColumnIncreasing },
            { title: 'Confirmations', href: '/consumer/confirmations', icon: ScrollText },
            { title: 'Service Requests', href: '/consumer/service-requests', icon: Wrench },
            { title: 'Announcements', href: '/consumer/announcements', icon: Megaphone },
            { title: 'Notifications', href: '/consumer/notifications', icon: Bell },
        ]
        : [];
    const recordsItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Consumers', href: '/consumers', icon: Users },
            { title: 'Households', href: '/households', icon: House },
            { title: 'Bulk Import', href: '/imports/households', icon: Gauge },
        ] : [];
    const billingItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Meter Readings', href: '/meter-readings', icon: Ruler },
            { title: 'Billing', href: '/billing', icon: ReceiptText },
        ] : [];
    const paymentItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'GCash Import', href: '/gcash-import', icon: Import },
        ] : [];
    const monitoringItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Payment Map', href: '/payment-map', icon: Map },
            { title: 'Overdue Notices', href: '/overdue-notices', icon: TriangleAlert },
            { title: 'Households at Risk', href: '/households-at-risk', icon: ShieldAlert },
        ] : [];
    const operationsItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Service Requests', href: '/service-requests', icon: Wrench },
            { title: 'Announcements', href: '/announcements/manage', icon: Megaphone },
        ] : [];
    const reportItems: NavItem[] = ['super_admin', 'staff'].includes(auth.user?.role ?? '')
        ? [
            { title: 'Reports', href: '/reports?type=consumers', icon: FileChartColumn },
        ]
        : [];
    const superAdminItems: NavItem[] = auth.user?.role === 'super_admin'
        ? [
            { title: 'Users & Roles', href: '/admin/users', icon: Users },
            { title: 'Water Account Verification', href: waterAccountVerifications(), icon: BadgeCheck },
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
            className="border-r border-[#D4A72C]/30 bg-sulop-forest text-white [--sidebar:#10291F] [--sidebar-foreground:#FFFFFF] [--sidebar-primary:#16834A] [--sidebar-primary-foreground:#FFFFFF] [--sidebar-accent:#193328] [--sidebar-accent-foreground:#FFFFFF] [--sidebar-border:rgb(212_167_44_/_30%)] [--sidebar-ring:#D4A72C]"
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
                {auth.user?.role === 'consumer' ? (
                    <NavMain label="Consumer" items={consumerItems} />
                ) : (
                    <>
                        <NavMain label="Dashboard" items={mainNavItems} />
                        <NavMain label="Records" items={recordsItems} />
                        <NavMain label="Billing" items={billingItems} />
                        <NavMain label="Payments" items={paymentItems} />
                        <NavMain label="Monitoring" items={monitoringItems} />
                        <NavMain label="Operations" items={operationsItems} />
                        <NavMain label="Reports" items={reportItems} />
                        <NavMain label="Settings" items={superAdminItems} />
                    </>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
