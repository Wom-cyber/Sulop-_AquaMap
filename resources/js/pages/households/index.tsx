import { Form, Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
    ArrowRight,
    Building2,
    Check,
    ChevronLeft,
    ChevronRight,
    House,
    MapPin,
    MapPinned,
    Navigation,
    Printer,
    QrCode,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResponsiveTable } from '@/components/responsive-table';
import { StatusBadge } from '@/components/ui/status-badge';

type Purok = { id: number; name: string };
type Barangay = { id: number; name: string; code: string; puroks: Purok[] };
type Household = {
    id: number;
    reference_number: string;
    latitude: number;
    longitude: number;
    status: string;
    barangay?: Barangay;
    purok?: Purok;
};
type PageLink = { url: string | null; label: string; active: boolean };
type HouseholdFilters = {
    barangay?: string;
    classification?: string;
    status?: string;
};

const fieldClassName =
    'h-11 [color-scheme:dark] rounded-lg border-white/10 bg-[#202B25] text-[#F5F7F4] placeholder:text-[#A5B0A8] focus-visible:border-[#D4A72C] focus-visible:ring-[#D4A72C]/30';

const markerIcon = L.divIcon({
    className: 'sulop-map-marker',
    html: '<span style="display:block;width:22px;height:22px;border-radius:50%;background:#16834A;border:3px solid #D4A72C;box-shadow:0 2px 9px rgba(0,0,0,.45)"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
});

function LocationPicker({
    value,
    onChange,
}: {
    value: [number, number] | null;
    onChange: (value: [number, number]) => void;
}) {
    useMapEvents({
        click(event) {
            onChange([event.latlng.lat, event.latlng.lng]);
        },
    });

    return value ? <Marker position={value} icon={markerIcon} /> : null;
}

function pageLinkLabel(label: string) {
    if (label.includes('Previous')) return 'Previous';
    if (label.includes('Next')) return 'Next';
    return label === '...' ? '…' : label;
}

export default function HouseholdsIndex({
    households,
    consumers,
    barangays,
    defaultCenter,
    filters = {},
}: {
    households: {
        data: Household[];
        current_page?: number;
        last_page?: number;
        from?: number | null;
        to?: number | null;
        total?: number;
        links?: PageLink[];
    };
    consumers: {
        id: number;
        account_number: string;
        first_name: string;
        last_name: string;
    }[];
    barangays: Barangay[];
    defaultCenter: { lat: number; lng: number };
    filters?: HouseholdFilters;
}) {
    const [formBarangayId, setFormBarangayId] = useState(String(barangays[0]?.id ?? ''));
    const [purokId, setPurokId] = useState('');
    const [filterBarangay, setFilterBarangay] = useState(filters.barangay ?? '');
    const [filterStatus, setFilterStatus] = useState(filters.status ?? '');
    const [position, setPosition] = useState<[number, number] | null>(null);
    const selectedBarangay = useMemo(
        () => barangays.find((item) => String(item.id) === formBarangayId),
        [formBarangayId, barangays],
    );

    const updateFilters = (next: { barangay?: string; status?: string }) => {
        router.get(
            '/households',
            {
                ...filters,
                barangay: next.barangay ?? filterBarangay,
                status: next.status ?? filterStatus,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <main className="min-h-full space-y-6 bg-[#111714] p-4 text-[#F5F7F4] sm:p-6">
            <Head title="Households Management" />

            <header className="flex flex-col gap-4 border-b border-[#D4A72C]/25 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-[#D4A72C]/50 bg-[#16834A]/20 text-[#E5BD50] shadow-lg shadow-black/20">
                        <House className="size-7" aria-hidden="true" />
                    </div>
                    <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#D4A72C]">
                            Records / Households
                        </p>
                        <h1 className="text-2xl font-bold tracking-tight text-[#F5F7F4] sm:text-3xl">
                            Households <span className="text-[#D4A72C]">Management</span>
                        </h1>
                        <p className="mt-1 max-w-3xl text-sm leading-6 text-[#A5B0A8] sm:text-base">
                            Register, manage, locate, and monitor household accounts across different barangays.
                        </p>
                        <span className="mt-3 block h-1 w-20 rounded-full bg-[#D4A72C]" />
                    </div>
                </div>
                <div className="flex items-center gap-2 self-start rounded-xl border border-white/10 bg-[#19231E] px-3 py-2 text-sm text-[#D4DED6] sm:self-center">
                    <Users className="size-4 text-[#D4A72C]" aria-hidden="true" />
                    <span>{households.total ?? households.data.length} registered households</span>
                </div>
            </header>

            <section className="overflow-hidden rounded-2xl border border-[#D4A72C]/25 bg-[#19231E] shadow-xl shadow-black/20">
                <div className="grid xl:grid-cols-[minmax(350px,0.82fr)_minmax(0,1.18fr)]">
                    <div className="p-5 sm:p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#16834A]/20 text-[#D4A72C]">
                                <Building2 className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="font-semibold text-[#F5F7F4]">Household Registration</h2>
                                <p className="text-sm text-[#A5B0A8]">Add a consumer household account</p>
                            </div>
                        </div>

                        <Form action="/households" method="post" className="space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="consumer_id" className="text-[#DDE5DE]">
                                            Consumer <span className="text-[#D4A72C]">*</span>
                                        </Label>
                                        <select
                                            id="consumer_id"
                                            name="consumer_id"
                                            required
                                            defaultValue=""
                                            className={`w-full ${fieldClassName} rounded-lg px-3 text-sm`}
                                        >
                                            <option value="" disabled>
                                                Select a consumer
                                            </option>
                                            {consumers.map((consumer) => (
                                                <option key={consumer.id} value={consumer.id}>
                                                    {consumer.account_number} - {consumer.first_name} {consumer.last_name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.consumer_id && (
                                            <p className="text-sm text-[#FF9994]" role="alert">
                                                {errors.consumer_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="barangay_id" className="text-[#DDE5DE]">
                                                Barangay <span className="text-[#D4A72C]">*</span>
                                            </Label>
                                            <select
                                                id="barangay_id"
                                                name="barangay_id"
                                                required
                                                value={formBarangayId}
                                                onChange={(event) => {
                                                    setFormBarangayId(event.target.value);
                                                    setPurokId('');
                                                }}
                                                className={`w-full ${fieldClassName} rounded-lg px-3 text-sm`}
                                            >
                                                <option value="" disabled>
                                                    Select barangay
                                                </option>
                                                {barangays.map((barangay) => (
                                                    <option key={barangay.id} value={barangay.id}>
                                                        {barangay.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.barangay_id && (
                                                <p className="text-sm text-[#FF9994]" role="alert">
                                                    {errors.barangay_id}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="purok_id" className="text-[#DDE5DE]">
                                                Purok <span className="text-[#D4A72C]">*</span>
                                            </Label>
                                            <select
                                                id="purok_id"
                                                name="purok_id"
                                                required
                                                value={purokId}
                                                onChange={(event) => setPurokId(event.target.value)}
                                                disabled={!selectedBarangay?.puroks.length}
                                                className={`w-full ${fieldClassName} rounded-lg px-3 text-sm`}
                                            >
                                                <option value="" disabled>
                                                    Select purok
                                                </option>
                                                {selectedBarangay?.puroks.map((purok) => (
                                                    <option key={purok.id} value={purok.id}>
                                                        {purok.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.purok_id && (
                                                <p className="text-sm text-[#FF9994]" role="alert">
                                                    {errors.purok_id}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address" className="text-[#DDE5DE]">
                                            Complete address <span className="text-[#D4A72C]">*</span>
                                        </Label>
                                        <Input
                                            id="address"
                                            name="address"
                                            required
                                            placeholder="House number, street, or landmark"
                                            className={fieldClassName}
                                        />
                                        {errors.address && (
                                            <p className="text-sm text-[#FF9994]" role="alert">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>

                                    {position && (
                                        <>
                                            <input type="hidden" name="latitude" value={position[0]} />
                                            <input type="hidden" name="longitude" value={position[1]} />
                                        </>
                                    )}

                                    <div className="flex items-start gap-3 rounded-xl border border-[#D4A72C]/25 bg-[#202B25] p-3">
                                        <Navigation className="mt-0.5 size-4 shrink-0 text-[#D4A72C]" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-[#D4A72C]">
                                                Map location
                                            </p>
                                            <p className="mt-1 break-all font-mono text-sm text-[#F5F7F4]" aria-live="polite">
                                                {position
                                                    ? `${position[0].toFixed(6)}, ${position[1].toFixed(6)}`
                                                    : 'Click the map to select the service location.'}
                                            </p>
                                            {(errors.latitude || errors.longitude) && (
                                                <p className="mt-1 text-sm text-[#FF9994]" role="alert">
                                                    {errors.latitude ?? errors.longitude}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="secondary"
                                        loading={processing}
                                        disabled={processing || consumers.length === 0 || !formBarangayId || !position}
                                        className="w-full bg-[#16834A] text-white hover:bg-[#11683A]"
                                    >
                                        <Check className="size-4" aria-hidden="true" />
                                        {processing ? 'Saving household...' : 'Save Household'}
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Button>

                                    {consumers.length === 0 && (
                                        <p className="text-sm text-[#E5BD50]">
                                            No consumers without an active household account are available. Add a consumer only for a separate registered water account.
                                        </p>
                                    )}
                                    {!position && (
                                        <p className="text-sm text-[#E5BD50]">
                                            Select the household’s exact location on the map before saving.
                                        </p>
                                    )}
                                </>
                            )}
                        </Form>
                    </div>

                    <div className="border-t border-white/10 bg-[#16211B] p-5 sm:p-6 xl:border-l xl:border-t-0">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#D4A72C]/15 text-[#E5BD50]">
                                    <MapPinned className="size-5" aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="font-semibold text-[#F5F7F4]">Map Location</h2>
                                    <p className="text-sm text-[#A5B0A8]">Click the map to place the household marker</p>
                                </div>
                            </div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4A72C]/30 bg-[#202B25] px-3 py-1.5 text-xs font-medium text-[#E5BD50]">
                                <MapPin className="size-3.5" aria-hidden="true" />
                                Click to select
                            </span>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-[#D4A72C]/25 bg-[#202B25] shadow-inner [&_.leaflet-control-zoom_a]:!border-white/10 [&_.leaflet-control-zoom_a]:!bg-[#19231E] [&_.leaflet-control-zoom_a]:!text-white [&_.leaflet-control-zoom_a:hover]:!bg-[#16834A]">
                            <MapContainer
                                center={[defaultCenter.lat, defaultCenter.lng]}
                                zoom={13}
                                scrollWheelZoom
                                className="h-[340px] w-full sm:h-[390px]"
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <LocationPicker value={position} onChange={setPosition} />
                            </MapContainer>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-xs leading-5 text-[#A5B0A8]">
                            <MapPin className="size-3.5 shrink-0 text-[#D4A72C]" aria-hidden="true" />
                            Use the map controls to zoom in, then click the exact household location.
                        </p>
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-[#D4A72C]/35 bg-[#19231E] p-5 shadow-lg shadow-black/15 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                    <div className="flex min-w-[230px] items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-[#16834A]/20 text-[#D4A72C]">
                            <QrCode className="size-6" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="font-semibold text-[#F5F7F4]">Bulk QR Print</h2>
                            <p className="text-sm text-[#A5B0A8]">Choose a barangay to prepare its QR sheet</p>
                        </div>
                    </div>
                    <div className="flex flex-1 flex-wrap gap-2">
                        {barangays.map((barangay) => (
                            <a
                                key={barangay.id}
                                href={`/households/print/${barangay.id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#16834A]/60 bg-[#202B25] px-4 py-2 text-sm font-medium text-[#E6EEE8] transition-colors hover:border-[#D4A72C]/70 hover:bg-[#16834A]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A72C]"
                            >
                                <MapPin className="size-4 text-[#D4A72C]" aria-hidden="true" />
                                {barangay.name}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-white/10 bg-[#19231E] p-4 shadow-lg shadow-black/15 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-[#F5F7F4]">Registered Households</h2>
                        <p className="mt-1 text-sm text-[#A5B0A8]">
                            Search references, filter the list, and print an individual household QR.
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[420px]">
                        <div className="space-y-1.5">
                            <Label htmlFor="filter-barangay" className="text-xs text-[#A5B0A8]">
                                Barangay
                            </Label>
                            <select
                                id="filter-barangay"
                                value={filterBarangay}
                                onChange={(event) => {
                                    setFilterBarangay(event.target.value);
                                    updateFilters({ barangay: event.target.value });
                                }}
                                className={`w-full ${fieldClassName} rounded-lg px-3 text-sm`}
                            >
                                <option value="">All barangays</option>
                                {barangays.map((barangay) => (
                                    <option key={barangay.id} value={barangay.id}>
                                        {barangay.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="filter-status" className="text-xs text-[#A5B0A8]">
                                Payment status
                            </Label>
                            <select
                                id="filter-status"
                                value={filterStatus}
                                onChange={(event) => {
                                    setFilterStatus(event.target.value);
                                    updateFilters({ status: event.target.value });
                                }}
                                className={`w-full ${fieldClassName} rounded-lg px-3 text-sm`}
                            >
                                <option value="">All statuses</option>
                                <option value="paid">Paid</option>
                                <option value="pending_verification">Pending verification</option>
                                <option value="unpaid">Unpaid</option>
                                <option value="warning">Warning</option>
                                <option value="disconnection_notice">Disconnection notice</option>
                            </select>
                        </div>
                    </div>
                </div>

                <ResponsiveTable
                    variant="dark"
                    rows={households.data}
                    searchableKeys={['reference_number']}
                    searchPlaceholder="Search household reference..."
                    columns={[
                        {
                            key: 'reference_number',
                            label: 'Household Reference',
                            sortable: true,
                            render: (row) => (
                                <span className="font-mono font-semibold tracking-wide text-[#F5F7F4]">
                                    {row.reference_number}
                                </span>
                            ),
                        },
                        { key: 'barangay', label: 'Barangay', render: (row) => row.barangay?.name ?? '-' },
                        { key: 'purok', label: 'Purok', render: (row) => row.purok?.name ?? '-' },
                        {
                            key: 'status',
                            label: 'Payment Status',
                            render: (row) => (
                                <StatusBadge
                                    status={row.status}
                                    className="min-h-7 px-2.5 py-1 text-xs"
                                />
                            ),
                        },
                        {
                            key: 'qr',
                            label: 'QR Code / Actions',
                            render: (row) => (
                                <Button asChild size="sm" variant="outline" className="border-[#16834A]/60 bg-[#16834A]/10 text-[#DCEFE2] hover:bg-[#16834A]/25 hover:text-white">
                                    <a
                                        href={`/households/${row.id}/qr`}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Print QR code for ${row.reference_number}`}
                                    >
                                        <Printer className="size-4" aria-hidden="true" />
                                        Print QR
                                    </a>
                                </Button>
                            ),
                        },
                    ]}
                />

                <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#A5B0A8]" aria-live="polite">
                        Showing {households.from ?? 0}–{households.to ?? 0} of {households.total ?? households.data.length} households
                    </p>
                    <nav aria-label="Household pages" className="flex flex-wrap items-center justify-end gap-1">
                        {(households.links ?? []).map((link) => {
                            const label = pageLinkLabel(link.label);
                            const isPrevious = label === 'Previous';
                            const isNext = label === 'Next';
                            const isEllipsis = label === '…';
                            const content = isPrevious ? (
                                <><ChevronLeft className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Previous</span></>
                            ) : isNext ? (
                                <><span className="hidden sm:inline">Next</span><ChevronRight className="size-4" aria-hidden="true" /></>
                            ) : label;
                            const className = `inline-flex min-h-10 min-w-10 items-center justify-center gap-1 rounded-lg border px-3 text-sm transition-colors ${
                                link.active
                                    ? 'border-[#16834A] bg-[#16834A] font-semibold text-white'
                                    : link.url
                                      ? 'border-white/10 bg-[#202B25] text-[#DCE5DE] hover:border-[#D4A72C]/50 hover:text-white'
                                      : 'border-transparent text-[#7D8981]'
                            }`;

                            return link.url && !isEllipsis ? (
                                <Link
                                    key={`${link.label}-${link.url}`}
                                    href={link.url}
                                    preserveState
                                    preserveScroll
                                    aria-label={isPrevious || isNext ? label : `Page ${label}`}
                                    aria-current={link.active ? 'page' : undefined}
                                    className={className}
                                >
                                    {content}
                                </Link>
                            ) : (
                                <span
                                    key={`${link.label}-${link.url ?? 'disabled'}`}
                                    aria-current={link.active ? 'page' : undefined}
                                    className={className}
                                >
                                    {isEllipsis ? label : content}
                                </span>
                            );
                        })}
                    </nav>
                </div>
            </section>
        </main>
    );
}
