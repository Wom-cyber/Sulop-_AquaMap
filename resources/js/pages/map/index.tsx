import { Form, Head, Link } from '@inertiajs/react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import {
    CalendarDays,
    ExternalLink,
    MapPin,
    Search,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { show as householdShow } from '@/actions/App/Http/Controllers/HouseholdController';
import { index as paymentMapIndex } from '@/actions/App/Http/Controllers/PaymentMapController';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { paymentStatusIcon, paymentStatusStyles } from '@/lib/payment-map';

type Household = {
    id: number;
    reference_number: string;
    latitude: number;
    longitude: number;
    status: string;
    address: string | null;
    unpaidBalance: number;
    pendingVerificationBalance: number;
    outstandingBalance: number;
    nextDueDate: string | null;
    barangay?: { name: string };
    purok?: { name: string };
    consumer?: {
        account_number: string;
        name: string;
        classification?: { name: string } | null;
    } | null;
};

function MapSearch({
    households,
    onSelect,
}: {
    households: Household[];
    onSelect: (household: Household) => void;
}) {
    const map = useMap();
    const [query, setQuery] = useState('');
    const match = useMemo(
        () =>
            households.find(
                (household) =>
                    household.reference_number
                        .toLowerCase()
                        .includes(query.toLowerCase()) ||
                    household.consumer?.name
                        ?.toLowerCase()
                        .includes(query.toLowerCase()),
            ),
        [households, query],
    );

    return (
        <div className="absolute top-4 left-4 z-[1000] w-[calc(100%-2rem)] max-w-sm">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#19231E] p-2 text-[#F5F7F4] shadow-lg shadow-black/25">
                <Search
                    className="size-5 text-muted-foreground"
                    aria-hidden="true"
                />
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search reference or name"
                    aria-label="Search household"
                    className="min-h-11 w-full bg-transparent outline-none"
                />
                {match && (
                    <button
                        type="button"
                        onClick={() => {
                            map.flyTo([match.latitude, match.longitude], 18);
                            onSelect(match);
                        }}
                        className="min-h-11 rounded-lg bg-[#16834A] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#11683A]"
                    >
                        Go
                    </button>
                )}
            </div>
        </div>
    );
}

function HouseholdDetails({
    household,
    onClose,
}: {
    household: Household;
    onClose: () => void;
}) {
    const status =
        paymentStatusStyles[
            household.status as keyof typeof paymentStatusStyles
        ] ?? paymentStatusStyles.unpaid;
    const osmUrl = `https://www.openstreetmap.org/?mlat=${household.latitude}&mlon=${household.longitude}#map=17/${household.latitude}/${household.longitude}`;

    return (
        <aside
            aria-label={`Details for ${household.reference_number}`}
            className="rounded-xl border border-[#D4A72C]/30 bg-[#19231E] p-5 text-[#F5F7F4] shadow-lg shadow-black/15"
        >
            <header className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#D4A72C] uppercase">
                        Selected household
                    </p>
                    <h2 className="mt-1 font-mono text-lg font-bold break-all">
                        {household.reference_number}
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close household details"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A72C]"
                >
                    <X className="size-5" aria-hidden="true" />
                </button>
            </header>

            <span
                className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-white"
                style={{ backgroundColor: status.color }}
            >
                <span aria-hidden="true">{status.icon}</span>
                {status.label}
            </span>

            <dl className="mt-5 space-y-3 border-t border-white/10 pt-4">
                <div>
                    <dt className="text-xs text-white/60">Consumer</dt>
                    <dd className="mt-0.5 font-medium">
                        {household.consumer?.name || 'No consumer linked'}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs text-white/60">Account number</dt>
                    <dd className="mt-0.5 font-mono text-sm">
                        {household.consumer?.account_number ?? '—'}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs text-white/60">Service location</dt>
                    <dd className="mt-0.5 text-sm leading-5">
                        {household.address || 'No service address on file'}
                        {household.purok?.name
                            ? ` · ${household.purok.name}`
                            : ''}
                        {household.barangay?.name
                            ? `, ${household.barangay.name}`
                            : ''}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs text-white/60">Classification</dt>
                    <dd className="mt-0.5 text-sm">
                        {household.consumer?.classification?.name ?? '—'}
                    </dd>
                </div>
            </dl>

            <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <p className="text-xs text-white/60">Outstanding balance</p>
                    <p className="mt-1 text-lg font-bold text-[#F6A29B] tabular-nums">
                        PHP{' '}
                        {household.outstandingBalance.toLocaleString('en-PH', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </p>
                    {household.pendingVerificationBalance > 0 && (
                        <p className="mt-1 text-xs leading-4 text-amber-200">
                            PHP{' '}
                            {household.pendingVerificationBalance.toLocaleString(
                                'en-PH',
                                {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                },
                            )}{' '}
                            awaiting payment confirmation
                        </p>
                    )}
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <p className="flex items-center gap-1.5 text-xs text-white/60">
                        <CalendarDays className="size-3.5" aria-hidden="true" />
                        Next due date
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                        {household.nextDueDate
                            ? new Date(
                                  `${household.nextDueDate}T00:00:00`,
                              ).toLocaleDateString('en-PH', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                              })
                            : 'No outstanding bills'}
                    </p>
                </div>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Link
                    href={householdShow.url(household.id)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1E7B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#17632E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C]"
                >
                    View account
                </Link>
                <a
                    href={osmUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A72C]"
                >
                    <MapPin className="size-4" aria-hidden="true" />
                    OpenStreetMap
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
            </div>
        </aside>
    );
}

function FocusSulop({
    center,
    bounds,
}: {
    center: { lat: number; lng: number };
    bounds: [number, number][];
}) {
    const map = useMap();

    useEffect(() => {
        if (bounds.length > 1) {
            map.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
            return;
        }

        map.setView([center.lat, center.lng], 13);
    }, [bounds, center.lat, center.lng, map]);

    return null;
}

export default function PaymentMap({
    households,
    counts,
    barangays,
    classifications,
    billingPeriods,
    filters,
    mapCenter,
    mapBounds,
}: {
    households: Household[];
    counts: Record<string, number>;
    barangays: {
        id: number;
        name: string;
        mapped_households_count: number;
    }[];
    classifications: { id: number; name: string }[];
    billingPeriods: { id: number; name: string; period_start: string }[];
    filters: Record<string, string>;
    mapCenter: { lat: number; lng: number };
    mapBounds: [number, number][];
}) {
    const [filtersOpen, setFiltersOpen] = useState(true);
    const [selectedHouseholdId, setSelectedHouseholdId] = useState<
        number | null
    >(null);
    const selectedHousehold =
        households.find((household) => household.id === selectedHouseholdId) ??
        null;

    return (
        <div className="space-y-4 p-4">
            <Head title="Payment Map" />
            <PageHeader
                title="Payment Map"
                description="Search households, filter statuses, and open account details."
            />
            <section
                className="space-y-3"
                aria-labelledby="map-barangay-overview-heading"
            >
                <div>
                    <h2
                        id="map-barangay-overview-heading"
                        className="text-base font-semibold text-[#F5F7F4]"
                    >
                        Households by barangay
                    </h2>
                    <p className="text-sm text-[#DCE5DE]/70">
                        Select a box to filter the map. Counts include households with mapped locations.
                    </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                    <Link
                        href={paymentMapIndex.url({
                            mergeQuery: { barangay: undefined },
                        })}
                        aria-current={!filters.barangay ? 'true' : undefined}
                        className={`rounded-xl border bg-[#19231E] p-4 text-[#F5F7F4] shadow-sm transition-colors hover:border-[#D4A72C] ${
                            !filters.barangay
                                ? 'border-[#D4A72C] ring-2 ring-[#D4A72C]/25'
                                : 'border-white/10'
                        }`}
                    >
                        <p className="font-semibold">All barangays</p>
                        <p className="mt-4 text-2xl font-bold tabular-nums">
                            {barangays.reduce(
                                (total, barangay) =>
                                    total + barangay.mapped_households_count,
                                0,
                            )}
                        </p>
                        <p className="text-xs text-[#DCE5DE]/70">
                            mapped households
                        </p>
                    </Link>
                    {barangays.map((barangay) => {
                        const selected =
                            Number(filters.barangay) === barangay.id;

                        return (
                            <Link
                                key={barangay.id}
                                href={paymentMapIndex.url({
                                    mergeQuery: {
                                        barangay: String(barangay.id),
                                    },
                                })}
                                aria-current={selected ? 'true' : undefined}
                                className={`rounded-xl border bg-[#19231E] p-4 text-[#F5F7F4] shadow-sm transition-colors hover:border-[#D4A72C] ${
                                    selected
                                        ? 'border-[#D4A72C] ring-2 ring-[#D4A72C]/25'
                                        : 'border-white/10'
                                }`}
                            >
                                <p className="truncate font-semibold">
                                    {barangay.name}
                                </p>
                                <p className="mt-4 text-2xl font-bold tabular-nums">
                                    {barangay.mapped_households_count}
                                </p>
                                <p className="text-xs text-[#DCE5DE]/70">
                                    mapped households
                                </p>
                            </Link>
                        );
                    })}
                </div>
            </section>
            <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#19231E] px-4 font-semibold text-[#DCE5DE] md:hidden"
            >
                <SlidersHorizontal
                    className="size-4 text-[#D4A72C]"
                    aria-hidden="true"
                />
                Filters
            </button>
            <Form
                action="/payment-map"
                method="get"
                className={`${filtersOpen ? 'flex' : 'hidden'} flex-wrap gap-3 rounded-xl border border-white/10 bg-[#19231E] p-4 md:flex`}
            >
                <select
                    name="barangay"
                    defaultValue={filters.barangay}
                    className="h-9 rounded border px-3"
                >
                    <option value="">All barangays</option>
                    {barangays.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                <select
                    name="classification"
                    defaultValue={filters.classification}
                    className="h-9 rounded border px-3"
                >
                    <option value="">All classifications</option>
                    {classifications.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                <select
                    name="status"
                    defaultValue={filters.status}
                    className="h-9 rounded border px-3"
                >
                    <option value="">All statuses</option>
                    {Object.entries(paymentStatusStyles).map(([key, item]) => (
                        <option key={key} value={key}>
                            {item.label}
                        </option>
                    ))}
                </select>
                <select
                    name="billing_month"
                    defaultValue={filters.billing_month}
                    className="h-9 rounded border px-3"
                >
                    <option value="">All billing months</option>
                    {billingPeriods.map((period) => (
                        <option
                            key={period.id}
                            value={period.period_start.slice(0, 7)}
                        >
                            {period.name}
                        </option>
                    ))}
                </select>
                <Button>Filter</Button>
            </Form>
            <section className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-[#19231E] p-3 text-sm text-[#DCE5DE]">
                {Object.entries(paymentStatusStyles).map(([key, item]) => (
                    <span key={key} className="flex items-center gap-2">
                        <span
                            style={{ background: item.color }}
                            className="flex size-6 items-center justify-center rounded-full text-white"
                        >
                            {item.icon}
                        </span>
                        {item.label}: {counts[key] ?? 0}
                    </span>
                ))}
            </section>
            <div
                className={`grid min-w-0 gap-4 ${
                    selectedHousehold
                        ? 'xl:grid-cols-[minmax(0,1fr)_22rem]'
                        : 'grid-cols-1'
                }`}
            >
                <div className="relative min-w-0">
                    <MapContainer
                        center={[mapCenter.lat, mapCenter.lng]}
                        zoom={13}
                        className="h-[70vh] min-h-[520px] w-full rounded-xl"
                    >
                        <TileLayer
                            attribution="&copy; OpenStreetMap contributors"
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <FocusSulop center={mapCenter} bounds={mapBounds} />
                        <MapSearch
                            households={households}
                            onSelect={(household) =>
                                setSelectedHouseholdId(household.id)
                            }
                        />
                        <MarkerClusterGroup>
                            {households.map((household) => {
                                const item =
                                    paymentStatusStyles[
                                        household.status as keyof typeof paymentStatusStyles
                                    ] ?? paymentStatusStyles.unpaid;

                                return (
                                    <Marker
                                        key={household.id}
                                        position={[
                                            household.latitude,
                                            household.longitude,
                                        ]}
                                        icon={paymentStatusIcon(
                                            household.status,
                                        )}
                                        eventHandlers={{
                                            click: () =>
                                                setSelectedHouseholdId(
                                                    household.id,
                                                ),
                                        }}
                                    >
                                        <Popup>
                                            <strong>
                                                {household.reference_number}
                                            </strong>
                                            <br />
                                            Name:{' '}
                                            {household.consumer?.name ??
                                                'No linked consumer'}
                                            <br />
                                            Status: {item.label}
                                            <br />
                                            Barangay:{' '}
                                            {household.barangay?.name ?? '—'}
                                            <br />
                                            <Link
                                                href={householdShow.url(
                                                    household.id,
                                                )}
                                                className="font-semibold text-sulop-green-700"
                                            >
                                                View account
                                            </Link>
                                        </Popup>
                                    </Marker>
                                );
                            })}
                        </MarkerClusterGroup>
                    </MapContainer>
                </div>
                {selectedHousehold && (
                    <HouseholdDetails
                        household={selectedHousehold}
                        onClose={() => setSelectedHouseholdId(null)}
                    />
                )}
            </div>
        </div>
    );
}
