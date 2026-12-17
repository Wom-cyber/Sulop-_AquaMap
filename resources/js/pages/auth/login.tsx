import { Form, Head } from '@inertiajs/react';
import {
    Droplet,
    LockKeyhole,
    LogIn,
    Mail,
    MapPin,
    ShieldCheck,
    UsersRound,
} from 'lucide-react';
import './login-water.css';
import BrandLogos from '@/components/brand-logos';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const dividerCurve =
    'M 155 0 C 126 82 82 153 83 248 C 84 343 157 389 148 477 C 137 582 63 661 79 741 C 86 777 106 793 126 800';

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in" />

            <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[#E8F1EB] px-3 py-3 font-sans text-[#25352D] sm:px-6 sm:py-7 lg:px-10 lg:py-4">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_8%_14%,rgba(22,131,74,0.10),transparent_36%),radial-gradient(ellipse_at_94%_86%,rgba(212,167,44,0.08),transparent_34%)]" />
                    <svg
                        className="absolute inset-0 hidden h-full w-full opacity-[0.12] sm:block"
                        viewBox="0 0 1440 900"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M980-30c-115 92-85 175 24 211 116 38 111 134-15 177-136 46-140 131-22 184 121 54 128 147 16 226M1070-50c-115 111-75 201 43 244 124 45 119 151-11 203-140 56-134 150-12 205 119 54 130 153 25 245"
                            fill="none"
                            stroke="#16834A"
                            strokeWidth="1.3"
                        />
                        <path
                            d="M-50 260c110-94 208-88 274 5 66 94 163 89 236-15 78-111 172-103 228 15 56 119 158 117 232 3 74-114 179-113 249-4 67 104 157 110 247 17M-40 708c115-93 222-84 292 21 68 101 174 95 250-12 82-116 186-108 248 14 63 123 172 121 252-2 79-121 190-124 271-8"
                            fill="none"
                            stroke="#D4A72C"
                            strokeWidth="1"
                        />
                    </svg>
                    <svg
                        aria-hidden="true"
                        className="absolute -left-20 -top-20 hidden h-64 w-[40rem] opacity-70 sm:block"
                        viewBox="0 0 640 260"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M-20 240C110 82 216 55 353 106c111 41 188 38 315-70"
                            fill="none"
                            stroke="#16834A"
                            strokeOpacity=".55"
                            strokeWidth="22"
                        />
                        <path
                            d="M-20 216C110 58 216 31 353 82c111 41 188 38 315-70"
                            fill="none"
                            stroke="#D4A72C"
                            strokeOpacity=".78"
                            strokeWidth="5"
                        />
                        <path
                            d="M-20 199C110 41 216 14 353 65c111 41 188 38 315-70"
                            fill="none"
                            stroke="#B83232"
                            strokeOpacity=".48"
                            strokeWidth="3"
                        />
                    </svg>
                    <svg
                        aria-hidden="true"
                        className="absolute -bottom-16 -right-20 hidden h-64 w-[36rem] opacity-60 sm:block"
                        viewBox="0 0 600 260"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M-20 220C120 82 250 40 380 91c93 36 157 26 250-75"
                            fill="none"
                            stroke="#16834A"
                            strokeOpacity=".45"
                            strokeWidth="20"
                        />
                        <path
                            d="M-20 196C120 58 250 16 380 67c93 36 157 26 250-75"
                            fill="none"
                            stroke="#D4A72C"
                            strokeOpacity=".75"
                            strokeWidth="4"
                        />
                    </svg>
                    <div className="absolute right-[7%] top-[12%] hidden size-3 rounded-full border border-[#16834A]/30 sm:block" />
                    <div className="absolute right-[11%] top-[17%] hidden size-2 rounded-full bg-[#D4A72C]/35 sm:block" />
                </div>

                <div className="relative mx-auto grid w-full max-w-[1320px] grid-cols-1 overflow-hidden rounded-[1.75rem] bg-[#E8F1EB] shadow-[0_32px_100px_rgba(11,27,20,0.18)] sm:rounded-[2rem] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 lg:min-h-[46rem] lg:grid-cols-[55%_45%]">
                    <section
                        className="relative isolate order-2 hidden min-h-0 flex-col justify-center overflow-hidden bg-[#0B1B14] px-6 py-12 text-white sm:px-10 lg:order-1 lg:flex lg:min-h-0 lg:px-14 lg:py-14"
                        style={{
                            backgroundImage:
                                "linear-gradient(125deg, rgba(11, 27, 20, 0.62) 0%, rgba(11, 27, 20, 0.72) 58%, rgba(11, 27, 20, 0.86) 100%), radial-gradient(ellipse at 50% 45%, rgba(11, 27, 20, 0.02) 28%, rgba(11, 27, 20, 0.36) 100%), url('/images/sulop-municipal-hall.jpg')",
                            backgroundPosition: 'center',
                            backgroundSize: 'cover',
                        }}
                    >
                        <svg
                            aria-hidden="true"
                            className="login-water pointer-events-none absolute inset-x-0 bottom-0 z-0 h-32 w-full sm:h-40 lg:h-52"
                            viewBox="0 0 900 180"
                            preserveAspectRatio="none"
                        >
                            <defs>
                                <linearGradient
                                    id="aquamap-water-depth"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop offset="0" stopColor="#168F83" stopOpacity=".58" />
                                    <stop offset=".48" stopColor="#0B625B" stopOpacity=".72" />
                                    <stop offset="1" stopColor="#062D35" stopOpacity=".9" />
                                </linearGradient>
                                <linearGradient
                                    id="aquamap-water-glint"
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="0"
                                >
                                    <stop offset="0" stopColor="#D8FFF8" stopOpacity="0" />
                                    <stop offset=".42" stopColor="#D8FFF8" stopOpacity=".86" />
                                    <stop offset=".7" stopColor="#53E4D2" stopOpacity=".58" />
                                    <stop offset="1" stopColor="#D8FFF8" stopOpacity="0" />
                                </linearGradient>
                                <linearGradient
                                    id="aquamap-water-drop"
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="1"
                                >
                                    <stop offset="0" stopColor="#F2FFFC" stopOpacity=".9" />
                                    <stop offset="1" stopColor="#53E4D2" stopOpacity=".5" />
                                </linearGradient>
                                <clipPath id="aquamap-water-surface">
                                    <path d="M0 96c112 41 185 29 281 1 104-31 171-15 268 19 103 36 205 24 351-31v95H0Z" />
                                </clipPath>
                                <filter
                                    id="aquamap-water-refraction"
                                    x="-8%"
                                    y="-20%"
                                    width="116%"
                                    height="140%"
                                >
                                    <feTurbulence
                                        type="fractalNoise"
                                        baseFrequency=".012 .075"
                                        numOctaves="2"
                                        seed="8"
                                        result="waterNoise"
                                    />
                                    <feDisplacementMap
                                        in="SourceGraphic"
                                        in2="waterNoise"
                                        scale="6"
                                        xChannelSelector="R"
                                        yChannelSelector="G"
                                    />
                                </filter>
                                <filter
                                    id="aquamap-water-texture"
                                    x="0"
                                    y="0"
                                    width="100%"
                                    height="100%"
                                >
                                    <feTurbulence
                                        type="fractalNoise"
                                        baseFrequency=".026 .12"
                                        numOctaves="2"
                                        seed="13"
                                        result="waterTexture"
                                    />
                                    <feColorMatrix
                                        in="waterTexture"
                                        type="matrix"
                                        values="0 0 0 0 .22 0 0 0 0 .88 0 0 0 0 .78 .2 .2 .2 0 0"
                                        result="tintedTexture"
                                    />
                                    <feGaussianBlur in="tintedTexture" stdDeviation="1.2" />
                                </filter>
                            </defs>

                            <g clipPath="url(#aquamap-water-surface)">
                                <rect
                                    width="900"
                                    height="180"
                                    fill="url(#aquamap-water-depth)"
                                />
                                <rect
                                    className="login-water__motion login-water__texture"
                                    width="900"
                                    height="180"
                                    fill="#FFFFFF"
                                    opacity=".3"
                                    filter="url(#aquamap-water-texture)"
                                />
                                <path
                                    className="login-water__motion login-water__current"
                                    d="M-70 130c122-35 214-34 334-2 117 31 208 20 318-11 110-30 214-21 397 23"
                                    fill="none"
                                    stroke="url(#aquamap-water-glint)"
                                    strokeWidth="27"
                                    opacity=".32"
                                    filter="url(#aquamap-water-refraction)"
                                />
                                <path
                                    className="login-water__motion login-water__current login-water__current--slow"
                                    d="M-90 151c136-27 228-20 354 8 130 29 220 8 328-11 111-20 205-11 366 25"
                                    fill="none"
                                    stroke="#39C9B6"
                                    strokeWidth="13"
                                    opacity=".34"
                                    filter="url(#aquamap-water-refraction)"
                                />
                                <path
                                    className="login-water__motion login-water__glint"
                                    d="M-40 112c112 34 202 30 302 4 104-26 187-12 276 14 115 34 215 27 402-26"
                                    fill="none"
                                    stroke="url(#aquamap-water-glint)"
                                    strokeWidth="3"
                                    opacity=".75"
                                />
                                <path
                                    className="login-water__motion login-water__glint login-water__glint--delayed"
                                    d="M-25 137c126 30 212 17 314-8 112-27 190-4 282 19 111 27 205 11 355-21"
                                    fill="none"
                                    stroke="#D4A72C"
                                    strokeWidth="1.4"
                                    opacity=".58"
                                />
                                <ellipse
                                    className="login-water__motion login-water__ripple"
                                    cx="328"
                                    cy="103"
                                    rx="12"
                                    ry="2.8"
                                    fill="none"
                                    stroke="#D8FFF8"
                                    strokeWidth="1.2"
                                />
                                <ellipse
                                    className="login-water__motion login-water__ripple login-water__ripple--delayed"
                                    cx="682"
                                    cy="91"
                                    rx="10"
                                    ry="2.4"
                                    fill="none"
                                    stroke="#A7F5E9"
                                    strokeWidth="1"
                                />
                            </g>
                            <path
                                className="login-water__motion login-water__droplet"
                                d="M214 87c0-5 5-10 5-15 0 5 5 10 5 15a5 5 0 1 1-10 0Z"
                                fill="url(#aquamap-water-drop)"
                            />
                            <path
                                className="login-water__motion login-water__droplet login-water__droplet--delayed"
                                d="M704 82c0-4 4-8 4-12 0 4 4 8 4 12a4 4 0 1 1-8 0Z"
                                fill="url(#aquamap-water-drop)"
                            />
                        </svg>

                        <div className="relative z-10 mx-auto w-full max-w-[38rem] text-center lg:mx-0 lg:text-left">
                            <div className="mb-8 flex items-center justify-center gap-4 sm:mb-10 lg:justify-start">
                                <img
                                    src="/images/sulop-municipal-seal.jpg"
                                    alt="Official seal of the Municipality of Sulop"
                                    className="size-16 rounded-full border-2 border-[#D4A72C]/80 bg-white object-contain shadow-[0_8px_24px_rgba(0,0,0,0.32)] sm:size-20"
                                />
                                <span
                                    aria-hidden="true"
                                    className="h-12 w-px bg-gradient-to-b from-transparent via-[#D4A72C] to-transparent sm:h-16"
                                />
                                <img
                                    src="/images/davao-del-sur-state-college-seal.jpg"
                                    alt="Davao del Sur State College seal"
                                    className="size-16 rounded-full border-2 border-[#D4A72C]/80 bg-white object-contain shadow-[0_8px_24px_rgba(0,0,0,0.32)] sm:size-20"
                                />
                            </div>

                            <p className="mb-3 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C654] sm:mb-4 sm:text-xs">
                                <span className="h-px w-8 bg-[#D4A72C]" />
                                Municipal Water System
                                <span className="h-px w-8 bg-[#D4A72C]" />
                            </p>
                            <h1 className="text-[2.4rem] font-bold leading-[1.04] tracking-[-0.055em] sm:text-5xl xl:text-6xl">
                                Sulop
                                <span className="text-[#16834A]"> Aqua</span>
                                <span className="text-[#E5BD50]">Map</span>
                            </h1>
                            <p className="mt-4 text-base font-semibold leading-7 text-white sm:mt-5 sm:text-lg">
                                Smart Water Management.
                                <span className="text-[#E5BD50]"> Better Community.</span>
                            </p>
                            <div className="mx-auto my-5 h-px w-28 bg-gradient-to-r from-transparent via-[#D4A72C] to-transparent sm:my-6 lg:mx-0" />
                            <p className="mx-auto max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8 lg:mx-0">
                                Providing a more efficient and reliable approach to municipal
                                water service management.
                            </p>
                            <div className="mt-6 flex flex-col items-center gap-3 text-sm text-white/90 sm:flex-row sm:justify-center sm:gap-4 lg:justify-start">
                                <span className="inline-flex items-center gap-2">
                                    <MapPin
                                        className="size-4 text-[#D4A72C]"
                                        aria-hidden="true"
                                    />
                                    Sulop, Davao del Sur
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="hidden h-5 w-px bg-[#D4A72C]/80 sm:block"
                                />
                                <span className="inline-flex items-center gap-2">
                                    <UsersRound
                                        className="size-4 text-[#D4A72C]"
                                        aria-hidden="true"
                                    />
                                    Serving our community
                                </span>
                            </div>
                        </div>
                    </section>

                    <section className="relative order-1 flex min-h-0 items-center bg-[#E8F1EB] px-5 py-4 sm:px-10 sm:py-10 lg:order-2 lg:min-h-0 lg:py-14 lg:pl-16 lg:pr-10">
                        <div className="relative z-20 mx-auto w-full max-w-[28rem]">
                            <div className="mb-3 flex items-center gap-3 lg:mb-7 lg:hidden">
                                <BrandLogos logoClassName="size-10" />
                                <div>
                                    <p className="text-sm font-bold text-[#10291F]">Sulop AquaMap</p>
                                    <p className="mt-0.5 text-xs text-[#5D6B62]">Municipal Water System</p>
                                </div>
                            </div>
                            <header className="mb-4 lg:mb-7">
                                <div className="mb-2 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[#5D6B62]">
                                    <ShieldCheck
                                        className="size-4 text-[#16834A]"
                                        aria-hidden="true"
                                    />
                                    <span>Hello there!</span>
                                </div>
                                <h2 className="text-3xl font-bold leading-tight tracking-[-0.035em] text-[#25352D] sm:text-4xl">
                                    Welcome <span className="text-[#16834A]">Back</span>
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-[#65756B] sm:text-base">
                                    Sign in to access your Sulop AquaMap dashboard.
                                </p>
                                <div className="mt-5 h-px w-16 bg-[#D4A72C]" />
                            </header>

                            {status && (
                                <div
                                    role="status"
                                    className="mb-5 rounded-xl border border-[#16834A]/25 bg-[#EAF5EF] px-4 py-3 text-sm font-medium text-[#176A3D]"
                                >
                                    {status}
                                </div>
                            )}

                            <div className="mb-3 sm:mb-5">
                                <PasskeyVerify
                                    label="Sign in with a passkey"
                                    loadingLabel="Authenticating..."
                                    separator="Or continue with email"
                                    buttonClassName="h-12 rounded-full border border-[#D4A72C] bg-[#10291F] text-white shadow-[0_8px_20px_rgba(16,41,31,0.16)] transition-all hover:border-[#16834A] hover:bg-[#193328] focus-visible:ring-2 focus-visible:ring-[#D4A72C]/60"
                                    separatorClassName="bg-[#E8F1EB] px-3 text-[10px] tracking-[0.16em] text-[#5D6B62]"
                                />
                            </div>

                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                                className="space-y-4 sm:space-y-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="email"
                                                className="text-sm font-semibold text-[#25352D]"
                                            >
                                                Email Address
                                            </Label>
                                            <div className="relative">
                                                <Mail
                                                    className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#5D6B62]"
                                                    aria-hidden="true"
                                                />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoComplete="email"
                                                    placeholder="Enter your email address"
                                                    aria-invalid={Boolean(errors.email)}
                                                    aria-describedby={
                                                        errors.email ? 'email-error' : undefined
                                                    }
                                                    className="h-12 rounded-xl border border-[#C7D3CA] bg-[#F3F6F3] pl-11 text-[#25352D] placeholder:text-[#5D6B62] transition-all focus-visible:border-[#16834A] focus-visible:ring-2 focus-visible:ring-[#16834A]/20 aria-invalid:border-[#B83232] aria-invalid:focus-visible:ring-[#B83232]/20"
                                                />
                                            </div>
                                            <InputError
                                                id="email-error"
                                                message={errors.email}
                                                className="text-[#B83232]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="password"
                                                className="text-sm font-semibold text-[#25352D]"
                                            >
                                                Password
                                            </Label>
                                            <div className="relative">
                                                <LockKeyhole
                                                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-[18px] -translate-y-1/2 text-[#5D6B62]"
                                                    aria-hidden="true"
                                                />
                                                <div className="[&>div>button]:text-[#5D6B62] [&>div>button:hover]:text-[#16834A] [&>div>button:focus-visible]:ring-[#16834A]">
                                                    <PasswordInput
                                                        id="password"
                                                        name="password"
                                                        required
                                                        autoComplete="current-password"
                                                        placeholder="Enter your password"
                                                        aria-invalid={Boolean(errors.password)}
                                                        aria-describedby={
                                                            errors.password
                                                                ? 'password-error'
                                                                : undefined
                                                        }
                                                        toggleTabIndex={0}
                                                        className="h-12 rounded-xl border border-[#C7D3CA] bg-[#F3F6F3] pl-11 pr-12 text-[#25352D] placeholder:text-[#5D6B62] transition-all focus-visible:border-[#16834A] focus-visible:ring-2 focus-visible:ring-[#16834A]/20 aria-invalid:border-[#B83232] aria-invalid:focus-visible:ring-[#B83232]/20"
                                                    />
                                                </div>
                                            </div>
                                            <InputError
                                                id="password-error"
                                                message={errors.password}
                                                className="text-[#B83232]"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    className="size-5 border-[#B8C6BE] data-[state=checked]:border-[#16834A] data-[state=checked]:bg-[#16834A] focus-visible:ring-[#16834A]"
                                                />
                                                <Label
                                                    htmlFor="remember"
                                                    className="cursor-pointer text-sm text-[#526258]"
                                                >
                                                    Remember me
                                                </Label>
                                            </div>
                                            {canResetPassword && (
                                                <TextLink
                                                    href={request()}
                                                    className="text-sm font-semibold text-[#16834A] decoration-[#D4A72C] underline-offset-4 transition-colors hover:text-[#11683A] hover:underline"
                                                >
                                                    Forgot password?
                                                </TextLink>
                                            )}
                                        </div>

                                        <Button
                                            type="submit"
                                            loading={processing}
                                            disabled={processing}
                                            aria-busy={processing}
                                            className="h-12 w-full rounded-full border border-[#D4A72C]/65 bg-gradient-to-r from-[#16834A] to-[#11683A] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(22,131,74,0.2)] transition-all hover:-translate-y-0.5 hover:from-[#1B9656] hover:to-[#16834A] hover:shadow-[0_14px_30px_rgba(22,131,74,0.28)] active:translate-y-0 focus-visible:ring-4 focus-visible:ring-[#16834A]/25"
                                            data-test="login-button"
                                        >
                                            {!processing && (
                                                <LogIn
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            Log in to your account
                                        </Button>
                                    </>
                                )}
                            </Form>

                            <footer className="mt-7 border-t border-[#D4DDD7] pt-5 text-center">
                                <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#65756B]">
                                    <Droplet
                                        className="size-3.5 text-[#D4A72C]"
                                        aria-hidden="true"
                                    />
                                    Sulop Municipality
                                </p>
                                <p className="mt-1 text-xs italic text-[#5D6B62]">
                                    Water for a healthier community
                                </p>
                            </footer>
                        </div>
                    </section>

                    <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-[47%] z-10 hidden h-full w-[15%] overflow-visible lg:block"
                        viewBox="0 0 220 800"
                        preserveAspectRatio="none"
                    >
                        <path
                            d={dividerCurve}
                            fill="none"
                            stroke="#16834A"
                            strokeWidth="26"
                        />
                        <path
                            d={`${dividerCurve} L 240 800 L 240 0 Z`}
                            fill="#E8F1EB"
                        />
                        <path
                            d={dividerCurve}
                            fill="none"
                            stroke="#D4A72C"
                            strokeWidth="3"
                        />
                    </svg>
                </div>
            </main>
        </>
    );
}

Login.layout = {
    title: 'Welcome Back',
    description: 'Sign in to access your Sulop AquaMap dashboard.',
};
