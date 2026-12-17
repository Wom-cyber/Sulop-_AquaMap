import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import BrandLogos from '@/components/brand-logos';
import { Button } from '@/components/ui/button';

export default function PublicLoginQr({
    loginUrl,
    qrCodeDataUri,
    isLocalUrl,
}: {
    loginUrl: string;
    qrCodeDataUri: string;
    isLocalUrl: boolean;
}) {
    return (
        <main className="min-h-svh bg-[#F7F6F0] px-4 py-10 text-[#1F2937] print:bg-white print:p-0">
            <Head title="Sulop AquaMap Access QR" />
            <article className="mx-auto max-w-xl rounded-2xl border border-[#D4A017]/60 bg-white p-6 text-center shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
                <div className="flex justify-center">
                    <BrandLogos logoClassName="size-14" />
                </div>
                <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-[#1E7B3A]">
                    MUNICIPAL WATER SYSTEM | MUNICIPALITY OF SULOP
                </p>
                <h1 className="mt-3 text-3xl font-bold text-[#174D30]">
                    Access Sulop AquaMap
                </h1>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
                    Scan this code to open the AquaMap sign-in page. Enter your own email and password there.
                </p>
                <img
                    src={qrCodeDataUri}
                    alt="QR code linking to the Sulop AquaMap sign-in page"
                    className="mx-auto my-7 size-64 sm:size-72"
                />
                <p className="text-sm font-semibold text-[#1F2937]">
                    This QR code contains only the sign-in link. Never share your password.
                </p>
                {isLocalUrl && (
                    <p role="status" className="mx-auto mt-5 max-w-lg rounded-lg border border-amber-300 bg-amber-50 p-3 text-left text-sm leading-6 text-amber-950">
                        Local testing address: this QR works only on the same network as the app. Before distributing it to consumers, set APP_URL to the deployed HTTPS website and print a new copy.
                    </p>
                )}
                <p className="mt-5 break-all text-xs text-gray-500">{loginUrl}</p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
                    <Button type="button" onClick={() => window.print()}>
                        <Printer aria-hidden="true" />
                        Print QR code
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className="border-[#1E7B3A] bg-white text-[#1F2937] hover:bg-[#F7F6F0]"
                    >
                        <a href={loginUrl}>Open sign-in page</a>
                    </Button>
                </div>
            </article>
        </main>
    );
}
