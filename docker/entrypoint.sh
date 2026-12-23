#!/usr/bin/env sh
set -e

cd /var/www/backend

# Ensure writable runtime directories
mkdir -p storage/app/private storage/app/public storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Wait for PostgreSQL when DB_CONNECTION=pgsql
if [ "${DB_CONNECTION:-pgsql}" = "pgsql" ]; then
    echo "Waiting for PostgreSQL at ${DB_HOST:-postgres}:${DB_PORT:-5432}..."
    php -r '
        $host = getenv("DB_HOST") ?: "postgres";
        $port = getenv("DB_PORT") ?: "5432";
        $db   = getenv("DB_DATABASE") ?: "embajada_usa";
        $user = getenv("DB_USERNAME") ?: "postgres";
        $pass = getenv("DB_PASSWORD") ?: "";
        $dsn  = "pgsql:host=$host;port=$port;dbname=$db";
        for ($i = 0; $i < 30; $i++) {
            try {
                new PDO($dsn, $user, $pass, [PDO::ATTR_TIMEOUT => 2]);
                echo "PostgreSQL is ready.\n";
                exit(0);
            } catch (Throwable $e) {
                sleep(1);
            }
        }
        fwrite(STDERR, "PostgreSQL did not become ready in time.\n");
        exit(1);
    '
fi

# Run migrations
php artisan migrate --force

# Seed initial catalog/admin only on first boot (idempotent)
USER_COUNT=$(php -r '
    require "vendor/autoload.php";
    $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    echo App\Models\User::count();
' 2>/dev/null || echo "0")

if [ "$USER_COUNT" = "0" ]; then
    echo "Seeding initial database..."
    php artisan db:seed --force
else
    # Sync official Civil Registry procedures/requirements if not yet linked to digital forms
    NEEDS_PROC_SYNC=$(php -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        $p = App\Models\Procedure::where("slug", "acta-consular-nacimiento")->first();
        echo ($p && $p->internal_route === "/tramites-civiles/nacimiento") ? "0" : "1";
    ' 2>/dev/null || echo "0")
    if [ "$NEEDS_PROC_SYNC" = "1" ]; then
        echo "Syncing official Civil Registry procedures and requirements..."
        php artisan db:seed --class=ProcedureSeeder --force
    fi

    # Sync normalized US/VE geographic catalog tables if empty
    GEO_COUNT=$(php -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        echo App\Models\UsState::count();
    ' 2>/dev/null || echo "0")
    if [ "$GEO_COUNT" = "0" ]; then
        echo "Seeding normalized US & Venezuela geographic catalog..."
        php artisan db:seed --class=GeoCatalogSeeder --force
    fi

    # Seed 10,000 realistic diaspora demo records if below 1,000 (for executive demo)
    RCU_COUNT=$(php -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        echo App\Models\ConsularRegistration::count();
    ' 2>/dev/null || echo "0")
    if [ "$RCU_COUNT" -lt 1000 ]; then
        echo "Seeding 10,000 realistic diaspora demo records..."
        php artisan db:seed --class=DemoDiasporaSeeder --force
    fi
fi

# Cache configuration, routes, and views for production speed
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
