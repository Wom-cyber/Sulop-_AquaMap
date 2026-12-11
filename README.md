# Sulop AquaMap

Sulop AquaMap is a Laravel + React/Inertia water billing and GCash payment verification system for the Municipality of Sulop.

## Phase 1 setup

Requirements:

- PHP 8.3 or newer
- Composer
- Node.js 20 or newer
- MySQL 8

After cloning:

```powershell
composer install
npm install
Copy-Item .env.example .env
php artisan key:generate
```

Configure MySQL values in `.env`, then:

```powershell
php artisan migrate
npm run dev
php artisan serve
```

Open `http://127.0.0.1:8000`.

## Documentation

- [Deployment guide](docs/DEPLOYMENT_GUIDE.md)
- [User manual outline](docs/USER_MANUAL_OUTLINE.md)
- [Developer guide](docs/DEVELOPER_GUIDE.md)
- [Test and evaluation report](docs/TEST_EVALUATION_REPORT.md)
- [Machine learning pipeline](ml/README.md)

## Production deployment

Use the [deployment guide](docs/DEPLOYMENT_GUIDE.md) before deploying. It covers
shared hosting, VPS setup, HTTPS, scheduler/queue processes, database backups,
and Python ML setup.

> The current repository uses Laravel 13. The approved concept specifies
> Laravel 11. If the panel requires Laravel 11, downgrade and retest before
> production.
