import { Form, Head } from '@inertiajs/react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { Button } from '@/components/ui/button';

type Household = { id: number; reference_number: string; latitude: number; longitude: number; status: string; barangay?: { name: string }; consumer?: { classification?: { name: string } } };

const palette: Record<string, { color: string; label: string; icon: string }> = {
    paid: { color: '#16A34A', label: 'Paid', icon: '✓' },
    pending_verification: { color: '#F59E0B', label: 'Pending', icon: '◷' },
    unpaid: { color: '#DC2626', label: 'Unpaid', icon: '!' },
    warning: { color: '#EA580C', label: 'Warning', icon: '⚠' },
    disconnection_notice: { color: '#7F1D1D', label: 'Disconnection Notice', icon: '⏻' },
};

function statusIcon(status: string) {
    const item = palette[status] ?? palette.unpaid;
    return L.divIcon({
        className: 'sulop-status-marker',
        html: `<span style="display:flex;width:30px;height:30px;align-items:center;justify-content:center;border-radius:50%;background:${item.color};color:white;border:3px solid white;font-weight:bold">${item.icon}</span>`,
        iconSize: [30, 30],
    });
}

export default function PaymentMap({ households, counts, barangays, classifications, filters }: {
    households: Household[];
    counts: Record<string, number>;
    barangays: { id: number; name: string }[];
    classifications: { id: number; name: string }[];
    filters: Record<string, string>;
}) {
    return (
        <div className="space-y-4 p-4">
            <Head title="Payment Map" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Color-Coded Payment Map</h1>
            <Form action="/payment-map" method="get" className="flex flex-wrap gap-3 rounded-lg bg-white p-4 dark:bg-gray-900">
                <select name="barangay" defaultValue={filters.barangay} className="h-9 rounded border px-3"><option value="">All barangays</option>{barangays.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                <select name="classification" defaultValue={filters.classification} className="h-9 rounded border px-3"><option value="">All classifications</option>{classifications.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                <select name="status" defaultValue={filters.status} className="h-9 rounded border px-3"><option value="">All statuses</option>{Object.entries(palette).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select>
                <Button className="bg-sulop-red-500 text-white">Filter</Button>
            </Form>
            <section className="flex flex-wrap gap-3 rounded-lg bg-white p-3 text-sm dark:bg-gray-900">
                {Object.entries(palette).map(([key, item]) => <span key={key} className="flex items-center gap-2"><span style={{ background: item.color }} className="flex size-6 items-center justify-center rounded-full text-white">{item.icon}</span>{item.label}: {counts[key] ?? 0}</span>)}
            </section>
            <MapContainer center={[6.3039, 125.3278]} zoom={14} className="h-[520px] w-full rounded-lg">
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {households.map((household) => {
                    const item = palette[household.status] ?? palette.unpaid;
                    return <Marker key={household.id} position={[household.latitude, household.longitude]} icon={statusIcon(household.status)}><Popup><strong>{household.reference_number}</strong><br />Status: {item.label}<br />Barangay: {household.barangay?.name}</Popup></Marker>;
                })}
            </MapContainer>
        </div>
    );
}
