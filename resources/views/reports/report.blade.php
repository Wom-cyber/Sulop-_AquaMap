<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1F2937; }
        .header { border-bottom: 8px solid #D4A017; color: #B3261E; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background: #FFF9E5; color: #1F2937; }
        th, td { border: 1px solid #D4A017; padding: 6px; font-size: 10px; }
        tr:nth-child(even) td { background: #FAF8F3; }
        .filters { font-size: 11px; }
    </style>
</head>
<body>
    <header class="header">
        <h1>Municipality of Sulop</h1>
        <h2>{{ $title }}</h2>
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
