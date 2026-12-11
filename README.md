# Sulop AquaMap

Sulop AquaMap is a Laravel 11 + React/Inertia water billing and GCash payment verification system for the Municipality of Sulop.

## Phase 1 setup

Requirements:

- PHP 8.2 or newer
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

## Project phases

This repository is being implemented in 14 phases. Phase 1 provides the project foundation, Sulop branding, base role shell, and build-ready theme. Database and business modules begin in the next phase.
