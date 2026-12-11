import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900">
                        <p className="text-sm text-gray-500">Collections this month</p>
                        <p className="mt-2 text-2xl font-bold text-sulop-green-500">PHP 0.00</p>
                    </article>
                    <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900">
                        <p className="text-sm text-gray-500">Unpaid balance</p>
                        <p className="mt-2 text-2xl font-bold text-sulop-red-500">PHP 0.00</p>
                    </article>
                    <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900">
                        <p className="text-sm text-gray-500">Pending verification</p>
                        <p className="mt-2 text-2xl font-bold">0</p>
                    </article>
                    <article className="rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900">
                        <p className="text-sm text-gray-500">Households at risk</p>
                        <p className="mt-2 text-2xl font-bold">0</p>
                    </article>
                </div>
                <section className="min-h-96 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 shadow-sm dark:bg-gray-900">
                    <h2 className="font-semibold">Payment Status Map</h2>
                    <p className="mt-2 text-sm text-gray-500">Map and live status counts will be available in later phases.</p>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
