# Sulop AquaMap Developer Guide

## Current stack

- Laravel 13 in the current repository
- React 19 + Inertia.js 3
- Vite + Tailwind CSS 4
- MySQL 8
- Spatie permissions/activitylog/backup
- Laravel Fortify TOTP
- Leaflet/react-leaflet
- Maatwebsite Excel
- Dompdf
- Recharts
- Python 3 + pandas + scikit-learn + joblib

> The approved concept specifies Laravel 11. The current starter was already
> Laravel 13. Preserve the current framework unless the project explicitly
> downgrades and retests.

## Local setup

```powershell
composer install
npm ci
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
npm run dev
php artisan serve
```

Use MySQL 8 for production-like behavior. PHPUnit uses SQLite in memory.

## Architecture

| Concern | Location |
|---|---|
| HTTP controllers | `app/Http/Controllers` |
| Form Requests | `app/Http/Requests` |
| Policies | `app/Policies` |
| Domain services | `app/Services` |
| Eloquent models | `app/Models` |
| React pages | `resources/js/pages` |
| Routes | `routes/web.php`, `routes/console.php` |
| Database schema | `database/migrations` |
| Seeders/factories | `database/seeders`, `database/factories` |
| ML pipeline | `ml/` |
| Evaluation docs | `docs/` |

## Core business rules

- Bills retain their original amount. Confirmed payment allocations determine the remaining balance.
- Bill statuses include `unpaid`, `pending_verification`, `partially_paid`, and `paid`.
- A screenshot upload only creates pending verification.
- Only staff confirmation of a matched, partial, or excess GCash payment creates allocations; TOTP is required.
- Imported GCash amounts include the consumer's total charge. The configured service fee is deducted before matching and allocation, including for partial payments.
- Confirmed water-payment amounts apply to the oldest outstanding bills first. Amounts above all bill balances become household credit for future bills.
- Household credit is an append-only ledger and is applied automatically when a new bill is generated.
- The service fee is excluded from bill allocations and account credit, and is recorded separately on the electronic confirmation.
- Household status precedence is implemented by `HouseholdStatusService`.
- Water rates are read from database tables, never hardcoded.
- Household QR URLs use random UUID tokens.
- Receipt screenshots remain in private storage.
- Consumers can only access their own records.
- Consumer portal access requires `consumers.account_verified_at`; submissions
  are checked against existing consumer, classification, and service-address
  records by `WaterAccountVerificationService`. Mismatches remain locked and
  are recorded for Super Admin review.
- Verification history is stored in `consumer_account_verifications`.
  Super Admins can approve/reject review requests and unlink accounts from the
  Water Account Verification page; decisions require a reason and are audited.
- Super Admins can deactivate users without deleting their history, or move
  users to the user Trash. Restored users remain inactive until explicitly
  activated. Staff and Super Admins confirm TOTP during setup or at their first
  challenge; later logins use the password only.
- The Users Management page can filter and sort users server-side. Consumer
  password resets from that page return a one-time temporary password that must
  be shared securely with the consumer.

## Adding a feature

1. Add a migration/model relationship when required.
2. Add a Form Request for validation and authorization.
3. Add or update a Policy.
4. Extract substantial business logic into a service.
5. Add a controller action and route.
6. Add the React page and Wayfinder-compatible route usage.
7. Add focused unit/feature tests.
8. Run Pint, PHPUnit, TypeScript checks, and the frontend build.

## Test commands

```powershell
php artisan test
php artisan test --filter=FeatureName
vendor\bin\pint --dirty
npm run build
npm run types:check
```

## Database and seed

```powershell
php artisan migrate:fresh --seed
php artisan migrate
```

Do not use `migrate:fresh` on production.

## Scheduled tasks

`routes/console.php` schedules:

- Household status recomputation at 01:00 Asia/Manila
- Backup cleanup at 01:30 in production
- Backup run at 02:00 in production

Run `php artisan schedule:list` to verify.

## Queue worker

The application uses the database queue. Run:

```powershell
php artisan queue:work --sleep=3 --tries=3 --timeout=90
```

Use a process manager on VPS or `--stop-when-empty` on shared hosting.

## Backups

Configuration is in `config/backup.php`. The default disk is `local`; production
should use an S3-compatible offsite disk.

```powershell
php artisan backup:list
php artisan backup:run
php artisan backup:clean
```

## ML pipeline

See [ml/README.md](../ml/README.md). The Laravel command executes:

```powershell
php artisan aquamap:predict-risk
```

The command requires Python and `ml/output/best_model.joblib`.

## Security checklist

- Never commit `.env`, keys, credentials, or backup files.
- Keep private receipt storage outside public directories.
- Preserve policy and role checks on every controller action.
- Protect payment confirmation, role changes, and rate changes with role
  authorization and audit logging. These actions do not request a fresh TOTP.
- One-time TOTP verification means later staff sign-ins use password only. This
  is a deliberate reduction from repeated two-factor protection and should be
  reviewed before production deployment.
- Keep CSRF protection enabled.
- Use HTTPS and secure session cookies in production.
- Review audit logs and failed queue jobs.

## Release checklist

1. Run tests and build.
2. Run Pint.
3. Regenerate Wayfinder routes.
4. Verify migrations against a staging database.
5. Run smoke tests for login, consumer portal, GCash, reports, and ML command.
6. Verify scheduler, queue, backups, HTTPS, and logs.
