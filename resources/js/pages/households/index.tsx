import { Form, Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Purok = { id: number; name: string };
type Barangay = { id: number; name: string; code: string; puroks: Purok[] };
type Household = { id: number; reference_number: string; latitude: number; longitude: number; status: string; barangay?: Barangay; purok?: Purok };

const markerIcon = L.divIcon({
    className: 'sulop-map-marker',
    html: '<span style="display:block;width:18px;height:18px;border-radius:50%;background:#DC2626;border:3px solid white"></span>',
    iconSize: [18, 18],
});

function LocationPicker({ value, onChange }: { value: [number, number]; onChange: (value: [number, number]) => void }) {
    useMapEvents({
        click(event) {
            onChange([event.latlng.lat, event.latlng.lng]);
        },
    });

    return <Marker position={value} icon={markerIcon} />;
}

export default function HouseholdsIndex({ households, consumers, barangays, defaultCenter }: {
    households: { data: Household[] };
    consumers: { id: number; account_number: string; first_name: string; last_name: string }[];
    barangays: Barangay[];
    defaultCenter: { lat: number; lng: number };
}) {
    const [barangayId, setBarangayId] = useState(String(barangays[0]?.id ?? ''));
    const [position, setPosition] = useState<[number, number]>([defaultCenter.lat, defaultCenter.lng]);
    const selectedBarangay = useMemo(() => barangays.find((item) => String(item.id) === barangayId), [barangayId, barangays]);

    return (
        <div className="space-y-6 p-4">
            <Head title="Households" />
            <h1 className="text-2xl font-bold text-sulop-red-500">Households</h1>
            <section className="grid gap-4 rounded-lg border-t-4 border-sulop-gold-400 bg-white p-5 lg:grid-cols-2 dark:bg-gray-900">
                <Form action="/households" method="post" className="grid gap-3">
                    {({ errors, processing }) => <>
                        <div><Label>Consumer</Label><select name="consumer_id" className="h-9 w-full rounded border px-3">{consumers.map((item) => <option key={item.id} value={item.id}>{item.account_number} - {item.first_name} {item.last_name}</option>)}</select></div>
                        <div><Label>Barangay</Label><select name="barangay_id" value={barangayId} onChange={(event) => setBarangayId(event.target.value)} className="h-9 w-full rounded border px-3">{barangays.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                        <div><Label>Purok</Label><select name="purok_id" className="h-9 w-full rounded border px-3">{selectedBarangay?.puroks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                        <div><Label>Address</Label><Input name="address" /></div>
                        <input type="hidden" name="latitude" value={position[0]} />
                        <input type="hidden" name="longitude" value={position[1]} />
                        <p className="text-sm text-gray-500">Selected location: {position[0].toFixed(6)}, {position[1].toFixed(6)}</p>
                        <Button disabled={processing} className="bg-sulop-green-500 text-white">Save household</Button>
                        {Object.values(errors).map((error) => <p key={error} className="text-sm text-red-600">{error}</p>)}
                    </>}
                </Form>
                <MapContainer center={position} zoom={15} scrollWheelZoom className="h-80 w-full rounded-md">
                    <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <LocationPicker value={position} onChange={setPosition} />
                </MapContainer>
            </section>
            <section className="rounded-lg bg-white p-4 text-sm dark:bg-gray-900">
                <strong>Bulk QR print:</strong>{' '}
                {barangays.map((barangay) => (
                    <a key={barangay.id} href={`/households/print/${barangay.id}`} target="_blank" className="mr-3 text-sulop-red-500 underline">
                        {barangay.name}
                    </a>
                ))}
            </section>
            <table className="w-full overflow-hidden rounded-lg bg-white text-sm dark:bg-gray-900"><thead className="bg-sulop-gold-50"><tr><th className="p-3 text-left">Reference</th><th>Barangay</th><th>Purok</th><th>Status</th><th>QR</th></tr></thead><tbody>{households.data.map((household) => <tr key={household.id} className="border-t odd:bg-sulop-gold-50/30"><td className="p-3 font-semibold">{household.reference_number}</td><td>{household.barangay?.name}</td><td>{household.purok?.name}</td><td>{household.status}</td><td><a className="text-sulop-red-500 underline" href={`/households/${household.id}/qr`} target="_blank">Print/QR</a></td></tr>)}</tbody></table>
        </div>
    );
}
