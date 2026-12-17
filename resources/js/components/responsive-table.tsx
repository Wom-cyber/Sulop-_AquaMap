import { ArrowDownAZ, ArrowUpAZ, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Column<T> = {
    key: keyof T | string;
    label: string;
    render?: (row: T) => React.ReactNode;
    sortable?: boolean;
};

export function ResponsiveTable<T extends object>({
    columns,
    rows,
    searchPlaceholder = 'Search...',
    searchableKeys = [],
    className,
    variant = 'default',
}: {
    columns: Column<T>[];
    rows: T[];
    searchPlaceholder?: string;
    searchableKeys?: (keyof T | string)[];
    className?: string;
    variant?: 'default' | 'dark';
}) {
    const [query, setQuery] = useState('');
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [direction, setDirection] = useState<'asc' | 'desc'>('asc');

    const filtered = useMemo(() => {
        let result = rows.filter((row) => {
            if (!query) return true;
            return searchableKeys.some((key) => String(row[key as keyof T] ?? '').toLowerCase().includes(query.toLowerCase()));
        });

        if (sortKey) {
            result = [...result].sort((a, b) => {
                const first = String(a[sortKey as keyof T] ?? '');
                const second = String(b[sortKey as keyof T] ?? '');
                return direction === 'asc' ? first.localeCompare(second) : second.localeCompare(first);
            });
        }

        return result;
    }, [direction, query, rows, searchableKeys, sortKey]);

    const toggleSort = (key: string) => {
        if (sortKey === key) {
            setDirection((current) => current === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setDirection('asc');
        }
    };

    const dark = variant === 'dark';

    return (
        <div className={cn('space-y-3', className)}>
            {searchableKeys.length > 0 && (
                <div className="relative max-w-md">
                    <Search className={cn('absolute left-3 top-1/2 size-4 -translate-y-1/2', dark ? 'text-[#D4A72C]' : 'text-muted-foreground')} aria-hidden="true" />
                    <Input
                        className={cn(
                            'pl-9',
                            dark && 'border-white/10 bg-[#202B25] text-[#F5F7F4] placeholder:text-[#A5B0A8] focus-visible:border-[#D4A72C] focus-visible:ring-[#D4A72C]/30',
                        )}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={searchPlaceholder}
                        aria-label={searchPlaceholder}
                    />
                </div>
            )}
            <div className={cn(
                'hidden overflow-x-auto rounded-xl border shadow-sm md:block',
                dark
                    ? 'border-white/10 bg-[#19231E] text-[#F5F7F4]'
                    : 'border-border bg-card text-card-foreground',
            )}>
                <table className="w-full text-sm">
                    <thead className={cn('sticky top-0', dark ? 'bg-[#193328] text-[#E5BD50]' : 'bg-sulop-gold-50 text-sulop-ink')}>
                        <tr>
                            {columns.map((column) => (
                                <th key={String(column.key)} className="p-3 text-left font-semibold">
                                    {column.sortable ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A72C]"
                                            onClick={() => toggleSort(String(column.key))}
                                        >
                                            {column.label}
                                            {sortKey === column.key ? (direction === 'asc' ? <ArrowUpAZ className="size-4" /> : <ArrowDownAZ className="size-4" />) : null}
                                        </button>
                                    ) : column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((row, index) => (
                            <tr
                                key={index}
                                className={cn(
                                    'border-t transition-colors duration-150',
                                    dark
                                        ? 'border-white/5 odd:bg-white/[0.025] hover:bg-[#16834A]/10'
                                        : 'border-border odd:bg-white even:bg-[#F8FAF8] hover:bg-sulop-light-green dark:border-white/5 dark:odd:bg-[#19231E] dark:even:bg-[#202B25] dark:hover:bg-[#16834A]/10',
                                )}
                            >
                                {columns.map((column) => (
                                    <td key={String(column.key)} className="p-3">
                                        {column.render ? column.render(row) : String(row[column.key as keyof T] ?? '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="grid gap-3 md:hidden">
                {filtered.map((row, index) => (
                    <article
                        key={index}
                        className={cn(
                            'rounded-xl border p-4 shadow-sm',
                            dark
                                ? 'border-white/10 bg-[#202B25] text-[#F5F7F4]'
                                : 'border-border bg-card text-card-foreground',
                        )}
                    >
                        {columns.map((column) => (
                            <div
                                key={String(column.key)}
                                className={cn(
                                    'flex items-start justify-between gap-4 border-b py-2 last:border-0',
                                    dark ? 'border-white/10' : 'border-border',
                                )}
                            >
                                <span className={cn('text-sm', dark ? 'text-[#A5B0A8]' : 'text-muted-foreground')}>{column.label}</span>
                                <span className="text-right text-sm font-medium">
                                    {column.render ? column.render(row) : String(row[column.key as keyof T] ?? '')}
                                </span>
                            </div>
                        ))}
                    </article>
                ))}
            </div>
            {filtered.length === 0 && (
                <p className={cn(
                    'rounded-lg border border-dashed p-6 text-center text-sm',
                    dark ? 'border-white/15 text-[#A5B0A8]' : 'border-border text-muted-foreground',
                )}>
                    No matching records.
                </p>
            )}
        </div>
    );
}
