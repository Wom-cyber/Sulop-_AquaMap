<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Household QR Sheet - {{ $barangay->name }}</title>
    <style>
        body { font-family: Arial, sans-serif; color: #1F2937; }
        .header { display: flex; align-items: center; gap: 16px; border-bottom: 8px solid #D4A017; color: #B3261E; padding-bottom: 12px; }
        .logos { display: flex; gap: 8px; flex-shrink: 0; }
        .logo { width: 58px; height: 58px; border-radius: 50%; background: #fff; }
        .header-copy h1, .header-copy h2 { margin: 4px 0; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .card { border: 1px solid #D4A017; padding: 12px; break-inside: avoid; text-align: center; }
        .qr svg { width: 180px; height: 180px; }
        @media print {
            @page { size: A4 portrait; margin: 10mm; }
            body { margin: 0; }
            .no-print { display: none; }
            .grid { grid-template-columns: repeat(2, 1fr); gap: 8mm; }
            .card { border: 1px dashed #1F2937; padding: 6mm; }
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
            <h2>Sulop AquaMap Household QR Codes - {{ $barangay->name }}</h2>
        </div>
    </header>
    <div class="grid">
        @foreach ($households as $household)
            <article class="card">
                <div class="qr">{!! $qrService->svg($household) !!}</div>
                <strong>{{ $household->reference_number }}</strong>
            </article>
        @endforeach
    </div>
</body>
</html>
