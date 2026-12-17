import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#D4A72C]/50 bg-card px-6 py-10 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#D4A72C]/15 text-[#8C680E] dark:text-[#E5BD50]">
                <Icon className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
