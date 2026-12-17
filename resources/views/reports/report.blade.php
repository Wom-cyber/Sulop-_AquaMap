<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1F2937; }
        .header { display: flex; align-items: center; gap: 16px; border-bottom: 8px solid #D4A017; color: #B3261E; padding-bottom: 12px; }
        .logos { display: flex; gap: 8px; flex-shrink: 0; }
        .logo { width: 58px; height: 58px; border-radius: 50%; background: #fff; }
        .header-copy h1, .header-copy h2 { margin: 4px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background: #FFF9E5; color: #1F2937; }
        th, td { border: 1px solid #D4A017; padding: 6px; font-size: 10px; }
        tr:nth-child(even) td { background: #FAF8F3; }
        .filters { font-size: 11px; }
    </style>
    <style media="print">
        @page { size: A4 landscape; margin: 10mm; }
        body { margin: 0; }
        table { font-size: 8px; }
        th, td { padding: 4px; }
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
            <h2>{{ $title }}</h2>
        </div>
    </header>
    <p class="filters">
        Generated {{ now()->format('Y-m-d H:i') }}
        @if (! empty($filters['date_from'])) · From {{ $filters['date_from'] }} @endif
        @if (! empty($filters['date_to'])) · To {{ $filters['date_to'] }} @endif
    </p>
    <table>
        <thead><tr>@foreach ($headings as $heading)<th>{{ $heading }}</th>@endforeach</tr></thead>
        <tbody>
            @foreach ($rows as $row)
                <tr>@foreach ($row as $value)<td>{{ $value }}</td>@endforeach</tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
