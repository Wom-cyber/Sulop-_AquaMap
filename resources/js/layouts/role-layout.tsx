import { usePage } from '@inertiajs/react';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { ConsumerLayout } from '@/components/consumer-layout';
import type { BreadcrumbItem } from '@/types';

type RoleLayoutProps = {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
};

export default function RoleLayout({
    breadcrumbs = [],
    children,
}: RoleLayoutProps) {
    const { auth } = usePage().props as { auth: { user: { role?: string } } };

    if (auth.user?.role === 'consumer') {
        return <ConsumerLayout>{children}</ConsumerLayout>;
    }

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
        </AppLayoutTemplate>
    );
}
