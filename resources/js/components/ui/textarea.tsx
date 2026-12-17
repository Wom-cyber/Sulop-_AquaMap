import * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                'min-h-24 w-full rounded-lg border border-input bg-input px-3 py-3 text-base text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:ring-4 focus-visible:ring-sulop-gold-300/50 disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}

export { Textarea };
