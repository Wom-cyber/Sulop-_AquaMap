import { ChevronRight } from 'lucide-react';

import type { BreadcrumbItem } from '@/types';

export function PageHeader({
    title,
    description,
    breadcrumbs = [],
    actions,
    tone = 'default',
}: {
    title: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: React.ReactNode;
    tone?: 'default' | 'dark';
}) {
    const textColors =
        tone === 'dark'
            ? {
                  breadcrumb: 'text-white/60',
                  title: 'text-white',
                  description: 'text-white/70',
              }
            : {
                  breadcrumb: 'text-muted-foreground',
                  title: 'text-foreground',
                  description: 'text-muted-foreground',
              };

    return (
        <header className="mb-6">
            {breadcrumbs.length > 0 && (
                <nav
                    aria-label="Breadcrumb"
                    className={`mb-3 flex items-center gap-1 text-sm ${textColors.breadcrumb}`}
                >
                    {breadcrumbs.map((item, index) => (
                        <span
                            key={`${item.title}-${index}`}
                            className="flex items-center gap-1"
                        >
                            {index > 0 && (
                                <ChevronRight
                                    className="size-3"
                                    aria-hidden="true"
                                />
                            )}
                            <span>{item.title}</span>
                        </span>
                    ))}
                </nav>
            )}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1
                        className={`text-2xl font-bold tracking-tight sm:text-3xl ${textColors.title}`}
                    >
                        {title}
                    </h1>
                    {description && (
                        <p
                            className={`mt-2 max-w-3xl text-sm leading-6 sm:text-base ${textColors.description}`}
                        >
                            {description}
                        </p>
                    )}
                    <span
                        className="mt-3 block h-1 w-16 rounded-full bg-[#D4A72C]"
                        aria-hidden="true"
                    />
                </div>
                {actions && (
                    <div className="flex flex-wrap gap-2">{actions}</div>
                )}
            </div>
        </header>
    );
}
