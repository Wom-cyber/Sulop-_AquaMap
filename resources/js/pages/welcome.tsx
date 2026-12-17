import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Bell,
    CheckCircle2,
    CreditCard,
    Droplets,
    Gauge,
    House,
    Menu,
    ReceiptText,
    UsersRound,
    Wrench,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import BrandLogos from '@/components/brand-logos';
import { dashboard, home, login } from '@/routes';

type Feature = {
    title: string;
    description: string;
    icon: LucideIcon;
};

const navigation = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Contact', href: '#contact' },
];

const features: Feature[] = [
    {
        title: 'Consumer Management',
        description: 'Maintain organized consumer records and classifications.',
        icon: UsersRound,
    },
    {
        title: 'Water Account Management',
        description: 'Link verified consumer accounts with household references.',
        icon: House,
    },
    {
        title: 'Meter Reading Management',
        description: 'Record household readings by billing period and service area.',
        icon: Gauge,
    },
    {
        title: 'Water Billing Management',
        description: 'Prepare bills using recorded readings and configured water rates.',
        icon: ReceiptText,
    },
    {
        title: 'GCash Payment Confirmation',
        description: 'Submit payment proof and follow staff verification of payments.',
        icon: CreditCard,
    },
    {
        title: 'Consumer Notifications',
        description: 'View account notices and service updates in the portal.',
        icon: Bell,
    },
    {
        title: 'Reports and Analytics',
        description: 'Review and export water service and billing reports.',
        icon: BarChart3,
    },
    {
        title: 'Service Requests',
        description: 'Send a water service concern to the Municipal Water System Office.',
        icon: Wrench,
    },
];

const steps = [
    {
        number: '01',
        title: 'Access your account',
        description: 'Use the login credentials issued by the Municipal Water System Office.',
    },
    {
        number: '02',
        title: 'Verify your water account',
        description: 'Confirm your existing water account information to activate portal services.',
    },
    {
        number: '03',
        title: 'Review bills and use',
        description: 'View your bills, recorded consumption, due dates, and payment status.',
    },
    {
        number: '04',
        title: 'Pay through GCash',
        description: 'Pay the Municipality of Sulop Water Works biller in GCash, then upload your receipt.',
    },
    {
        number: '05',
        title: 'Check confirmation',
        description: 'Follow the payment status while staff verify the official payment record.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props as {
        auth: { user: { id: number } | null };
    };
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const portalHref = auth.user ? dashboard() : login();
    const portalLabel = auth.user ? 'Open Dashboard' : 'Access Consumer Portal';

    return (
        <>
            <Head title="Sulop AquaMap | Municipal Water Management" />
            <div className="min-h-svh bg-[#FAF8F3] text-[#1B3025]">
                <header className="sticky top-0 z-50 border-b border-[#1E7B3A]/10 bg-[#FAF8F3]/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <Link
                            href={home()}
                            className="flex min-w-0 items-center gap-3"
                            aria-label="Sulop AquaMap home"
                        >
                            <BrandLogos logoClassName="size-10 sm:size-11" />
                            <span className="min-w-0">
                                <span className="block truncate text-base font-bold tracking-tight text-[#10291F] sm:text-lg">
                                    Sulop AquaMap
                                </span>
                                <span className="hidden text-xs font-medium text-[#5D6B62] sm:block">
                                    Municipal Water Management System
                                </span>
                            </span>
                        </Link>

                        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
                            {navigation.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="text-sm font-medium text-[#405247] transition-colors hover:text-[#16834A]"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <Link
                                href={portalHref}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#16834A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#116B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C]"
                            >
                                {auth.user ? 'Dashboard' : 'Login'}
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Link>
                        </nav>

                        <button
                            type="button"
                            className="inline-flex size-11 items-center justify-center rounded-lg border border-[#1E7B3A]/15 text-[#174D30] transition-colors hover:bg-[#E8F1EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C] lg:hidden"
                            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-navigation"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                        >
                            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>

                    {mobileMenuOpen && (
                        <nav
                            id="mobile-navigation"
                            aria-label="Mobile navigation"
                            className="border-t border-[#1E7B3A]/10 bg-[#FAF8F3] px-4 py-4 shadow-lg lg:hidden"
                        >
                            <div className="mx-auto flex max-w-7xl flex-col gap-1">
                                {navigation.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-lg px-3 py-3 text-sm font-medium text-[#405247] transition-colors hover:bg-[#E8F1EB] hover:text-[#116B3A]"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <Link
                                    href={portalHref}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#16834A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#116B3A]"
                                >
                                    {portalLabel}
                                    <ArrowRight className="size-4" aria-hidden="true" />
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main>
                    <section
                        id="home"
                        className="relative isolate scroll-mt-20 overflow-hidden bg-[#0B1B14] text-white"
                    >
                        <img
                            src="/images/sulop-municipal-hall.jpg"
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 -z-20 size-full object-cover object-center"
                        />
                        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#0B1B14]/95 via-[#0B1B14]/85 to-[#0B1B14]/55" />
                        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-[#0B1B14]/45 to-transparent" />

                        <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:py-24">
                            <div className="max-w-2xl">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-[#F4F7F4]">
                                    <Droplets className="size-4 text-[#E0B83C]" aria-hidden="true" />
                                    Water services for the Sulop community
                                </div>
                                <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
                                    Smarter Water Management{' '}
                                    <span className="text-[#E0B83C]">for a Better Community.</span>
                                </h1>
                                <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
                                    Sulop AquaMap provides a convenient and organized way to manage water accounts,
                                    monitor consumption, view billing information, and access water services online.
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href={portalHref}
                                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#D4A72C] px-6 text-sm font-bold text-[#1B3025] shadow-sm transition-colors hover:bg-[#E0B83C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    >
                                        {portalLabel}
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Link>
                                    <a
                                        href="#about"
                                        className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C]"
                                    >
                                        Learn More
                                    </a>
                                </div>
                                <div className="mt-8 flex items-start gap-3 text-sm leading-6 text-white/75">
                                    <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#E0B83C]" aria-hidden="true" />
                                    <p>Consumer accounts are issued by the Municipal Water System Office.</p>
                                </div>
                            </div>

                            <div className="mx-auto w-full max-w-lg">
                                <div className="rounded-2xl border border-white/20 bg-[#10291F]/90 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-8">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-[#D4A72C]/15 text-[#E0B83C]">
                                            <Droplets className="size-6" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-white">Your water account, organized</p>
                                            <p className="mt-1 text-xs text-white/60">Consumer services in one portal</p>
                                        </div>
                                    </div>
                                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                        {[
                                            { icon: ReceiptText, label: 'Bills and due dates' },
                                            { icon: Gauge, label: 'Water consumption' },
                                            { icon: CreditCard, label: 'Payment verification' },
                                            { icon: Wrench, label: 'Service requests' },
                                        ].map(({ icon: Icon, label }) => (
                                            <div
                                                key={label}
                                                className="flex min-h-16 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                                            >
                                                <Icon className="size-5 shrink-0 text-[#E0B83C]" aria-hidden="true" />
                                                <span className="text-sm font-medium text-white/90">{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-5 text-white/60">
                                        GCash payments are completed in the official GCash app. AquaMap records submitted
                                        proof and staff-confirmed payments.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="services" className="scroll-mt-20 bg-[#FAF8F3] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
                        <div className="mx-auto max-w-7xl">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-sm font-bold tracking-[0.16em] text-[#16834A] uppercase">
                                    Water services
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#10291F] sm:text-4xl">
                                    Clearer tools for water service management
                                </h2>
                                <p className="mt-4 text-base leading-7 text-[#5D6B62]">
                                    AquaMap brings the daily account, billing, and service workflows together for consumers
                                    and municipal water staff.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {features.map(({ title, description, icon: Icon }) => (
                                    <article
                                        key={title}
                                        className="rounded-xl border border-[#1E7B3A]/10 border-t-4 border-t-[#D4A72C] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                                    >
                                        <span className="flex size-11 items-center justify-center rounded-lg bg-[#E8F1EB] text-[#116B3A]">
                                            <Icon className="size-5" aria-hidden="true" />
                                        </span>
                                        <h3 className="mt-4 text-base font-semibold text-[#10291F]">{title}</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#5D6B62]">{description}</p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section id="about" className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
                        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
                            <div>
                                <p className="text-sm font-bold tracking-[0.16em] text-[#16834A] uppercase">
                                    About Sulop AquaMap
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#10291F] sm:text-4xl">
                                    A more organized way to manage municipal water services
                                </h2>
                                <p className="mt-5 text-base leading-7 text-[#5D6B62]">
                                    Sulop AquaMap is designed to support the Municipal Water System Office with organized
                                    consumer records, household water accounts, meter readings, billing, and online payment
                                    confirmation.
                                </p>
                                <div className="mt-7 space-y-4">
                                    {[
                                        'Consumer accounts are linked to existing water utility records.',
                                        'Bills are based on recorded meter readings and configured water rates.',
                                        'GCash payment proofs are reviewed before a bill is marked paid.',
                                    ].map((item) => (
                                        <div key={item} className="flex items-start gap-3">
                                            <CheckCircle2 className="mt-1 size-5 shrink-0 text-[#16834A]" aria-hidden="true" />
                                            <p className="text-sm leading-6 text-[#405247]">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="relative">
                                <img
                                    src="/images/sulop-municipal-hall.jpg"
                                    alt="Municipal Hall of Sulop, Davao del Sur"
                                    className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg"
                                    loading="lazy"
                                />
                                <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-white/20 bg-[#10291F]/95 p-4 text-white shadow-lg sm:right-6 sm:bottom-6 sm:left-6">
                                    <p className="text-xs font-semibold tracking-[0.14em] text-[#E0B83C] uppercase">
                                        Serving the community
                                    </p>
                                    <p className="mt-1 font-semibold">Municipality of Sulop, Davao del Sur</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="how-it-works" className="scroll-mt-20 bg-[#E8F1EB] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
                        <div className="mx-auto max-w-7xl">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-sm font-bold tracking-[0.16em] text-[#16834A] uppercase">
                                    Consumer portal
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#10291F] sm:text-4xl">
                                    How it works
                                </h2>
                                <p className="mt-4 text-base leading-7 text-[#5D6B62]">
                                    Follow these steps to access your verified water account and online services.
                                </p>
                            </div>
                            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                {steps.map((step) => (
                                    <li key={step.number} className="rounded-xl border border-[#1E7B3A]/10 bg-white p-5">
                                        <span className="text-sm font-bold tracking-wide text-[#AB8524]">{step.number}</span>
                                        <h3 className="mt-3 text-base font-semibold text-[#10291F]">{step.title}</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#5D6B62]">{step.description}</p>
                                    </li>
                                ))}
                            </ol>
                            <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-6 text-[#405247]">
                                AquaMap does not receive or hold GCash payments. Never share your GCash MPIN with anyone.
                            </p>
                        </div>
                    </section>

                    <section id="contact" className="scroll-mt-20 bg-[#10291F] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
                        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
                            <div className="max-w-2xl">
                                <p className="text-sm font-bold tracking-[0.16em] text-[#E0B83C] uppercase">
                                    Contact and assistance
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                    Need help with your water account?
                                </h2>
                                <p className="mt-4 text-base leading-7 text-white/75">
                                    For account verification or portal assistance, contact the Municipal Water System Office.
                                    Your account is created by the utility; self-registration is not available.
                                </p>
                            </div>
                            <Link
                                href={portalHref}
                                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D4A72C] px-6 text-sm font-bold text-[#1B3025] transition-colors hover:bg-[#E0B83C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                {portalLabel}
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </section>
                </main>

                <footer className="bg-[#0B1B14] px-4 py-8 text-white sm:px-6 lg:px-8">
                    <div className="mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <BrandLogos logoClassName="size-10" />
                            <div>
                                <p className="font-bold">Sulop AquaMap</p>
                                <p className="mt-1 max-w-xs text-xs leading-5 text-white/60">
                                    Municipal water account and service management for Sulop.
                                </p>
                            </div>
                        </div>
                        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
                            {navigation.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="transition-colors hover:text-[#E0B83C]"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <Link href={portalHref} className="transition-colors hover:text-[#E0B83C]">
                                {auth.user ? 'Dashboard' : 'Login'}
                            </Link>
                        </nav>
                    </div>
                    <div className="mx-auto mt-7 max-w-7xl border-t border-white/10 pt-5 text-xs text-white/50">
                        © {new Date().getFullYear()} Municipality of Sulop. Sulop AquaMap Municipal Water Management System.
                    </div>
                </footer>
            </div>
        </>
    );
}
