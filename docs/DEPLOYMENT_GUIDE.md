# Sulop AquaMap Deployment Guide

This guide covers shared hosting and VPS deployment. Use MySQL 8, PHP 8.3 or
newer, Node.js 20 or newer, and Python 3 for the optional ML pipeline.

> Current repository note: the existing starter uses Laravel 13. The approved
> concept specifies Laravel 11. If the capstone panel requires Laravel 11,
> downgrade and retest before production.

## 1. Production prerequisites

- MySQL 8 database and dedicated database user
- PHP 8.3+ with `pdo_mysql`, `mbstring`, `openssl`, `zip`, `fileinfo`, `curl`
- Composer 2
- Node.js 20+ and npm
- HTTPS certificate
- Cron access
- Python 3 and `venv` for ML
- `mysqldump` for database backups
- Offsite backup storage (recommended: S3-compatible storage)

## 2. Shared hosting deployment

1. Upload the repository outside the public document root when possible.
2. Set the domain document root to the application's `public/` directory.
3. Create a MySQL database and user.
4. Copy `.env.example` to `.env` outside version control.
5. Set production values:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.gov.ph
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sulop_aquamap
DB_USERNAME=...
DB_PASSWORD=...
SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
MAIL_MAILER=smtp
BACKUP_DISK=local
ML_PYTHON_BIN=/home/user/venv/bin/python
```

6. Run:

```powershell
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan key:generate --force
php artisan migrate --force
php artisan optimize
php artisan storage:link
```

7. Make `storage/` and `bootstrap/cache/` writable by the web server account.
8. Confirm `public/` is the only web-accessible directory.
9. Enable HTTPS and redirect HTTP to HTTPS.

### Shared-hosting cron

Run every minute:

```text
php /home/user/app/artisan schedule:run >> /dev/null 2>&1
```

For database queue processing, run every minute:

```text
php /home/user/app/artisan queue:work --stop-when-empty --tries=3 --timeout=90
```

This `--stop-when-empty` mode is suitable for shared hosting where a permanent
queue worker process is unavailable.

## 3. VPS deployment

Use Ubuntu/Debian with Nginx, PHP-FPM, MySQL 8, and a dedicated application user.

1. Install PHP 8.3+ extensions, Composer, Node.js 20+, npm, Python 3, `venv`,
   MySQL client tools, and `mysqldump`.
2. Clone the repository to `/var/www/sulop-aquamap`.
3. Point the Nginx root to `/var/www/sulop-aquamap/public`.
4. Configure PHP-FPM and Nginx for Laravel; enable HTTPS with Certbot.
5. Create `.env`, set production values, and run the build/migration commands.
6. Set ownership:

```bash
sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R ug+rwx storage bootstrap/cache
```

7. Create a systemd or Supervisor process for:

```bash
php artisan queue:work --sleep=3 --tries=3 --timeout=90
```

8. Add scheduler cron:

```text
* * * * * cd /var/www/sulop-aquamap && php artisan schedule:run >> /dev/null 2>&1
```

### Nginx security baseline

- Redirect HTTP to HTTPS.
- Disable directory listing.
- Do not expose `.env`, `.git`, `storage/`, or `vendor/`.
- Set secure response headers where supported.
- Limit PHP upload size to at least 5 MB.

## 4. Queue and scheduler verification

```powershell
php artisan schedule:list
php artisan queue:work --once
php artisan queue:failed
```

The scheduler runs the daily household-status job and daily backup cleanup/run.
The queue worker processes notification and mail work.

## 5. Database backups

The repository uses `spatie/laravel-backup`.

Production schedule:

- `backup:clean` at 01:30 Asia/Manila
- `backup:run` at 02:00 Asia/Manila

Manual checks:

```powershell
php artisan backup:list
php artisan backup:run
php artisan backup:clean
```

For local backups, `BACKUP_DISK=local` stores files in the private application
storage. Local storage is not sufficient for disaster recovery; configure an
S3-compatible offsite disk in production and set `BACKUP_DISK=s3`.

Test restoration on a staging database before relying on backups. Never restore
production data directly without a verified backup and rollback plan.

## 6. Python ML setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r ml/requirements.txt
```

Set `ML_PYTHON_BIN=/absolute/path/to/.venv/bin/python` in `.env`.

Run the pipeline:

```powershell
php artisan aquamap:predict-risk
```

The command requires MySQL environment variables and a trained
`ml/output/best_model.joblib`. For development, generate synthetic history and
train the model using `ml/README.md`.

## 7. Release checklist

- [ ] `.env` contains production values and no development secrets
- [ ] `APP_DEBUG=false`
- [ ] HTTPS certificate is valid and HTTP redirects to HTTPS
- [ ] Database migrations complete
- [ ] Frontend assets are built
- [ ] Scheduler runs every minute
- [ ] Queue worker is running
- [ ] Backups run and an offsite copy is verified
- [ ] Restore procedure was tested
- [ ] Python/ML path is valid if ML is enabled
- [ ] Logs and error notifications are monitored
- [ ] Application URL, login, consumer portal, reports, and GCash review are smoke-tested
