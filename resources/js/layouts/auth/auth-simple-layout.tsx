import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-sulop-red-500 p-6 md:p-10">
            <div className="mb-6 flex items-center gap-3 text-white">
                <div className="flex size-14 items-center justify-center rounded-full border-2 border-sulop-gold-400 bg-white text-sulop-red-500">
                    <span className="text-xs font-bold">SEAL</span>
                </div>
                <div>
                    <div className="text-lg font-bold">Sulop AquaMap</div>
                    <div className="text-xs text-white/80">Municipal Water System</div>
                </div>
            </div>
            <div className="h-1 w-full max-w-md bg-sulop-gold-400" />
            <div className="w-full max-w-md rounded-b-lg bg-[#FAF8F3] px-6 py-8 shadow-xl">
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
