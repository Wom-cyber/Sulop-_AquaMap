import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { MapPinOff } from 'lucide-react';
import { paymentStatusIcon, paymentStatusStyles } from '@/lib/payment-map';

type MapHousehold = {
    id: number;
    latitude: number;
    longitude: number;
    status: string;
};

type MapPreviewProps = {
    households: MapHousehold[];
    locationCount: number;
    center: { lat: number; lng: number };
    counts: Record<string, number>;
};

export function PaymentStatusMapPreview({
    households,
    locationCount,
    center,
    counts,
}: MapPreviewProps) {
    return (
        <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted dark:border-white/10">
                <MapContainer
                    center={[center.lat, center.lng]}
                    zoom={13}
                    className="h-[280px] w-full sm:h-[340px]"
                    scrollWheelZoom={false}
                    dragging={false}
                    doubleClickZoom={false}
                    touchZoom={false}
                    keyboard={false}
                    zoomControl={false}
                    attributionControl={false}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution="&copy; OpenStreetMap contributors"
                    />
                    <MarkerClusterGroup>
                        {households.map((household) => (
                            <Marker
                                key={household.id}
                                position={[
                                    household.latitude,
                                    household.longitude,
                                ]}
                                icon={paymentStatusIcon(household.status)}
                                interactive={false}
                            />
                        ))}
                    </MarkerClusterGroup>
                </MapContainer>
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 bg-gradient-to-b from-[#0B1B14]/80 to-transparent p-3">
                    <span className="rounded-full border border-white/15 bg-[#10291F]/90 px-3 py-1.5 text-xs font-medium text-white shadow-sm">
                        {Math.min(
                            households.length,
                            locationCount,
                        ).toLocaleString()}{' '}
                        of {locationCount.toLocaleString()} mapped
                    </span>
                    <span className="rounded-md bg-[#10291F]/80 px-2 py-1 text-[10px] text-white/85">
                        © OpenStreetMap contributors
                    </span>
                </div>
                {locationCount === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#10291F]/70 px-4 text-center text-white">
                        <MapPinOff
                            className="size-8 text-[#D4A72C]"
                            aria-hidden="true"
                        />
                        <p className="font-semibold">
                            No mapped households yet
                        </p>
                        <p className="max-w-sm text-sm text-white/75">
                            Households will appear here after staff add their
                            map locations.
                        </p>
                    </div>
                )}
            </div>
            <div
                className="flex flex-wrap gap-x-5 gap-y-3"
                aria-label="Map status legend"
            >
                {Object.entries(paymentStatusStyles).map(([key, item]) => (
                    <div
                        key={key}
                        className="flex items-center gap-2 text-xs text-foreground"
                    >
                        <span
                            className="flex size-6 items-center justify-center rounded-full border-2 border-white/80 text-[11px] font-bold text-white"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                        >
                            {item.icon}
                        </span>
                        <span>{item.label}</span>
                        <span className="font-semibold text-foreground tabular-nums">
                            {(counts[key] ?? 0).toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
