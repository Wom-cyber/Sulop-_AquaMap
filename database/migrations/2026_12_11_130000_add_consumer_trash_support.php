<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('consumers', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('households', function (Blueprint $table) {
            $table->timestamp('trashed_with_consumer_at')->nullable()->after('deleted_at');
        });
    }

    public function down(): void
    {
        Schema::table('households', function (Blueprint $table) {
            $table->dropColumn('trashed_with_consumer_at');
        });

        Schema::table('consumers', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }
};
