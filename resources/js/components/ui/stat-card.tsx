import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export function StatCard({
    label,
    value,
    icon: Icon,
    tone = 'red',
    className,
}: {
    label: string;
    value: string | number;
    icon: LucideIcon;
    tone?: 'red' | 'green' | 'gold' | 'gray';
    className?: string;
}) {
    const tones = {
        red: 'text-sulop-red-700 bg-sulop-red-50 dark:text-[#FF8B84] dark:bg-[#B83232]/15',
        green: 'text-sulop-green-800 bg-sulop-green-50 dark:text-[#6AD18B] dark:bg-[#16834A]/20',
        gold: 'text-sulop-gold-800 bg-sulop-gold-50 dark:text-[#E5BD50] dark:bg-[#D4A72C]/15',
        gray: 'text-gray-700 bg-gray-100 dark:text-[#DCE5DE] dark:bg-white/5',
    };

    return (
        <article className={cn('rounded-xl border border-border border-t-2 border-t-sulop-gold-500 bg-card p-5 shadow-sm dark:border-white/10 dark:border-t-sulop-gold-500', className)}>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{label}</p>
                    <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
                </div>
                <span className={cn('flex size-11 items-center justify-center rounded-lg', tones[tone])}>
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            </div>
        </article>
    );
}
