<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 32)->default('consumer')->after('email');
            $table->string('account_status', 20)->default('active')->after('role');
            $table->boolean('force_password_change')->default(false)->after('account_status');
            $table->timestamp('temporary_password_expires_at')->nullable()->after('force_password_change');
            $table->index(['role', 'account_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role', 'account_status']);
            $table->dropColumn([
                'role',
                'account_status',
                'force_password_change',
                'temporary_password_expires_at',
            ]);
        });
    }
};
