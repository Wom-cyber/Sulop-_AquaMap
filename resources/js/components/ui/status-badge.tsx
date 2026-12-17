import { CheckCircle2, Clock3, OctagonAlert, TriangleAlert, ZapOff } from 'lucide-react';

import { cn } from '@/lib/utils';

type Status = 'paid' | 'partially_paid' | 'pending_verification' | 'unpaid' | 'warning' | 'disconnection_notice';

const statusConfig: Record<Status, { label: string; className: string; icon: typeof CheckCircle2 }> = {
    paid: { label: 'Paid', className: 'bg-sulop-green-50 text-sulop-green-800 ring-sulop-green-300', icon: CheckCircle2 },
    partially_paid: { label: 'Partially paid', className: 'bg-amber-50 text-amber-900 ring-amber-300', icon: Clock3 },
    pending_verification: { label: 'Pending verification', className: 'bg-amber-50 text-amber-900 ring-amber-300', icon: Clock3 },
    unpaid: { label: 'Unpaid', className: 'bg-red-50 text-red-900 ring-red-300', icon: OctagonAlert },
    warning: { label: 'Warning notice', className: 'bg-orange-50 text-orange-900 ring-orange-300', icon: TriangleAlert },
    disconnection_notice: { label: 'Disconnection notice', className: 'bg-red-950 text-white ring-red-950', icon: ZapOff },
};

export function StatusBadge({ status, className }: { status: Status | string; className?: string }) {
    const config = statusConfig[status as Status] ?? statusConfig.unpaid;
    const Icon = config.icon;

    return (
        <span className={cn('inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset', config.className, className)}>
            <Icon className="size-4" aria-hidden="true" />
            {config.label}
        </span>
    );
}
