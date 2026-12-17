<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $notice->type === 'disconnection_notice' ? 'Disconnection Notice' : 'Warning Notice' }}</title>
    <style>
        body { font-family: Arial, sans-serif; color: #1F2937; }
        .header { display: flex; align-items: center; gap: 16px; border-bottom: 8px solid #D4A017; color: #B3261E; padding-bottom: 12px; }
        .logos { display: flex; gap: 8px; flex-shrink: 0; }
        .logo { width: 58px; height: 58px; border-radius: 50%; background: #fff; }
        .header-copy h1, .header-copy h2 { margin: 4px 0; }
        .notice { margin-top: 24px; border: 2px solid #D4A017; padding: 20px; }
        .type { color: #B3261E; font-size: 24px; font-weight: bold; }
        .footer { margin-top: 28px; font-size: 12px; }
        @media print {
            body { margin: 12mm; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <header class="header">
        <div class="logos">
            <img class="logo" src="{{ public_path('images/sulop-municipal-seal.jpg') }}" alt="Municipality of Sulop seal">
            <img class="logo" src="{{ public_path('images/davao-del-sur-state-college-seal.jpg') }}" alt="Davao del Sur State College seal">
        </div>
        <div class="header-copy">
            <h1>Municipality of Sulop</h1>
            <h2>Municipal Water System</h2>
        </div>
    </header>
    <section class="notice">
        <p class="type">{{ $notice->type === 'disconnection_notice' ? 'DISCONNECTION NOTICE' : 'WARNING NOTICE' }}</p>
        <p>Household: <strong>{{ $notice->household->reference_number }}</strong></p>
        <p>Barangay: <strong>{{ $notice->household->barangay->name }}</strong></p>
        <p>Overdue months: <strong>{{ $notice->overdue_months }}</strong></p>
        <p>{{ $notice->message }}</p>
        <p>Generated: {{ $notice->generated_at->format('Y-m-d') }}</p>
    </section>
    <p class="footer">The utility performs actual disconnection. This notice does not itself disconnect service.</p>
</body>
</html>
