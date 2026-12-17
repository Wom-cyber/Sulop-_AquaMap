import L from 'leaflet';

export const paymentStatusStyles = {
    paid: { color: '#16A34A', label: 'Paid', icon: '✓' },
    pending_verification: { color: '#F59E0B', label: 'Pending', icon: '◷' },
    unpaid: { color: '#DC2626', label: 'Unpaid', icon: '!' },
    warning: { color: '#EA580C', label: 'Warning', icon: '⚠' },
    disconnection_notice: {
        color: '#7F1D1D',
        label: 'Disconnection Notice',
        icon: '⏻',
    },
} as const;

export function paymentStatusIcon(status: string) {
    const item =
        paymentStatusStyles[status as keyof typeof paymentStatusStyles] ??
        paymentStatusStyles.unpaid;

    return L.divIcon({
        className: 'sulop-status-marker',
        html: `<span style="display:flex;width:30px;height:30px;align-items:center;justify-content:center;border-radius:50%;background:${item.color};color:white;border:3px solid white;font-weight:bold">${item.icon}</span>`,
        iconSize: [30, 30],
    });
}
