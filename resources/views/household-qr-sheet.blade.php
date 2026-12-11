<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Household QR Sheet - {{ $barangay->name }}</title>
    <style>
        body { font-family: Arial, sans-serif; color: #1F2937; }
        .header { border-bottom: 8px solid #D4A017; color: #B3261E; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .card { border: 1px solid #D4A017; padding: 12px; break-inside: avoid; text-align: center; }
        .qr svg { width: 180px; height: 180px; }
        @media print { .no-print { display: none; } }
    </style>
</head>
<body>
    <header class="header">
        <h1>Municipality of Sulop</h1>
        <h2>Sulop AquaMap Household QR Codes - {{ $barangay->name }}</h2>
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
