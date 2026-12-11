<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Electronic Payment Confirmation</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1F2937; }
        .header { border-bottom: 8px solid #D4A017; color: #B3261E; }
        .stamp { color: #1E7B3A; border: 4px solid #1E7B3A; display: inline-block; padding: 8px 18px; transform: rotate(-3deg); font-weight: bold; }
        .notice { border: 2px solid #B3261E; color: #B3261E; padding: 12px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        td { border-bottom: 1px solid #D4A017; padding: 10px; }
    </style>
</head>
<body>
    <header class="header">
        <h1>Municipality of Sulop</h1>
        <h2>Electronic Payment Confirmation</h2>
    </header>
    <p class="stamp">CONFIRMED</p>
    <table>
        <tr><td>Confirmation Number</td><td>{{ $confirmation->confirmation_number }}</td></tr>
        <tr><td>Household Reference Number</td><td>{{ $household->reference_number }}</td></tr>
        <tr><td>Amount</td><td>PHP {{ number_format((float) $confirmation->amount, 2) }}</td></tr>
        <tr><td>Payment Date</td><td>{{ $confirmation->confirmed_at->format('Y-m-d H:i') }}</td></tr>
        <tr><td>Status</td><td>Paid</td></tr>
    </table>
    <p class="notice">This is not an Official Receipt.</p>
</body>
</html>
