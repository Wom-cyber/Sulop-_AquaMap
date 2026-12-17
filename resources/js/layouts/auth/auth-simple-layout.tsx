import { Link, usePage } from '@inertiajs/react';
import BrandLogos from '@/components/brand-logos';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { component } = usePage();

    if (component === 'auth/login') {
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-background p-6 text-foreground md:p-10">
            <div className="mb-6 flex items-center gap-3 text-foreground">
                <BrandLogos logoClassName="size-12" />
                <div>
                    <div className="text-lg font-bold">Sulop AquaMap</div>
                    <div className="text-xs text-muted-foreground">Municipal Water System</div>
                </div>
            </div>
            <div className="h-1 w-full max-w-md bg-[#D4A72C]" />
            <div className="w-full max-w-md rounded-b-2xl border border-border border-t-0 bg-card px-6 py-8 shadow-2xl shadow-black/20">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-medium">{title}</h1>
                            <p className="text-center text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
