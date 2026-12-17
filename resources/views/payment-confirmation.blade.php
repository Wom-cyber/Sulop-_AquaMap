<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Electronic Payment Confirmation</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1F2937; }
        .header { display: flex; align-items: center; gap: 16px; border-bottom: 8px solid #D4A017; color: #B3261E; padding-bottom: 12px; }
        .logos { display: flex; gap: 8px; flex-shrink: 0; }
        .logo { width: 58px; height: 58px; border-radius: 50%; background: #fff; }
        .header-copy h1, .header-copy h2 { margin: 4px 0; }
        .stamp { color: #1E7B3A; border: 4px solid #1E7B3A; display: inline-block; padding: 8px 18px; transform: rotate(-3deg); font-weight: bold; }
        .notice { border: 2px solid #B3261E; color: #B3261E; padding: 12px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        td { border-bottom: 1px solid #D4A017; padding: 10px; }
    </style>
    <style media="print">
        @page { size: A4 portrait; margin: 15mm; }
        body { margin: 0; }
        .header { break-after: avoid; }
        table { break-inside: avoid; }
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
            <h2>Electronic Payment Confirmation</h2>
        </div>
    </header>
    <p class="stamp">CONFIRMED</p>
    <table>
        <tr><td>Confirmation Number</td><td>{{ $confirmation->confirmation_number }}</td></tr>
        <tr><td>Household Reference Number</td><td>{{ $household->reference_number }}</td></tr>
        <tr><td>Amount recorded for water account</td><td>PHP {{ number_format((float) $confirmation->amount, 2) }}</td></tr>
        <tr><td>Imported GCash amount</td><td>PHP {{ number_format((float) $confirmation->imported_amount, 2) }}</td></tr>
        <tr><td>Applied to bills</td><td>PHP {{ number_format((float) $confirmation->applied_amount, 2) }}</td></tr>
        <tr><td>Household credit created</td><td>PHP {{ number_format((float) $confirmation->credit_amount, 2) }}</td></tr>
        <tr><td>GCash service fee excluded</td><td>PHP {{ number_format((float) $confirmation->service_fee_amount, 2) }}</td></tr>
        <tr><td>Remaining balance on matched bill</td><td>PHP {{ number_format((float) $confirmation->remaining_balance, 2) }}</td></tr>
        <tr><td>Payment Date</td><td>{{ ($confirmation->gcashPayment?->payment_date ?? $confirmation->confirmed_at)->format('Y-m-d H:i') }}</td></tr>
        <tr><td>Status</td><td>Confirmed</td></tr>
    </table>
    <p class="notice">This is not an Official Receipt.</p>
</body>
</html>
