import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items, label = 'Platform' }: { items: NavItem[]; label?: string }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-2">
            <SidebarGroupLabel className="h-7 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B4C4B8]">
                {label}
            </SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            size="lg"
                            className="mx-1 min-h-10 w-[calc(100%-0.5rem)] rounded-lg text-[#E3ECE5] transition-[background-color,color,border-color] duration-150 hover:bg-white/10 hover:text-white data-[active=true]:border-l-2 data-[active=true]:border-l-[#D4A72C] data-[active=true]:bg-[#193328] data-[active=true]:font-semibold data-[active=true]:text-white"
                            tooltip={{ children: item.title }}
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
