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

- Bill status progression: `unpaid -> pending_verification -> paid`
- A screenshot upload only creates pending verification.
- Only staff confirmation of a matched GCash payment marks a bill paid.
- Household status precedence is implemented by `HouseholdStatusService`.
- Water rates are read from database tables, never hardcoded.
- Household QR URLs use random UUID tokens.
- Receipt screenshots remain in private storage.
- Consumers can only access their own records.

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
- Use fresh TOTP for payment confirmation, role changes, and rate changes.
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
